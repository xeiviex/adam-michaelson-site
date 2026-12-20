/* TEMPORARY key health check for the Liv voice build. Remove after the keys are verified.
   Returns pass/fail booleans and short error codes only. It never echoes keys, key fragments,
   provider error messages, tokens, or response bodies, and it logs nothing. */

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow'
};

// Only short, safe machine codes (letters, digits, underscore) are ever surfaced.
const safeCode = (v) => (typeof v === 'string' && /^[A-Za-z0-9_]{1,60}$/.test(v) ? v : 'unknown');

async function timed(fn) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 10000);
  try { return await fn(ctl.signal); } catch (e) { return { pass: false, code: 'network_or_timeout' }; } finally { clearTimeout(t); }
}

async function checkOpenAIModels(key) {
  return timed(async (signal) => {
    const r = await fetch('https://api.openai.com/v1/models', { headers: { Authorization: 'Bearer ' + key }, signal });
    if (r.ok) return { pass: true, status: r.status };
    let code = 'http_' + r.status;
    try { const j = await r.json(); if (j && j.error) code = safeCode(j.error.code || j.error.type); } catch (e) { /* ignore */ }
    return { pass: false, status: r.status, code };
  });
}

async function checkOpenAIRealtime(key) {
  return timed(async (signal) => {
    const r = await fetch('https://api.openai.com/v1/realtime/client_secrets', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ session: { type: 'realtime', model: 'gpt-realtime' } }),
      signal
    });
    if (r.ok) {
      // Confirm a secret was minted without ever reading or returning it.
      let minted = false;
      try { const j = await r.json(); minted = !!(j && (j.value || (j.client_secret && j.client_secret.value))); } catch (e) { /* ignore */ }
      return { pass: minted, status: r.status, code: minted ? undefined : 'no_secret_in_response' };
    }
    let code = 'http_' + r.status;
    try { const j = await r.json(); if (j && j.error) code = safeCode(j.error.code || j.error.type); } catch (e) { /* ignore */ }
    return { pass: false, status: r.status, code };
  });
}

async function checkPlaidSandbox(clientId, secret) {
  return timed(async (signal) => {
    const r = await fetch('https://sandbox.plaid.com/sandbox/public_token/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: clientId, secret, institution_id: 'ins_109508', initial_products: ['transactions'] }),
      signal
    });
    let j = null;
    try { j = await r.json(); } catch (e) { /* ignore */ }
    if (r.ok && j && typeof j.public_token === 'string') return { pass: true, status: r.status };
    return { pass: false, status: r.status, code: safeCode(j && j.error_code) };
  });
}

export async function onRequestGet({ env }) {
  const present = {
    OPENAI_API_KEY: !!env.OPENAI_API_KEY,
    PLAID_CLIENT_ID: !!env.PLAID_CLIENT_ID,
    PLAID_SECRET: !!env.PLAID_SECRET,
    PLAID_ENV_is_sandbox: env.PLAID_ENV === 'sandbox'
  };
  const [models, realtime, plaid] = await Promise.all([
    present.OPENAI_API_KEY ? checkOpenAIModels(env.OPENAI_API_KEY) : { pass: false, code: 'missing_secret' },
    present.OPENAI_API_KEY ? checkOpenAIRealtime(env.OPENAI_API_KEY) : { pass: false, code: 'missing_secret' },
    present.PLAID_CLIENT_ID && present.PLAID_SECRET ? checkPlaidSandbox(env.PLAID_CLIENT_ID, env.PLAID_SECRET) : { pass: false, code: 'missing_secret' }
  ]);
  const checks = { present, openai_models: models, openai_realtime: realtime, plaid_sandbox: plaid };
  const ok = models.pass && realtime.pass && plaid.pass && present.PLAID_ENV_is_sandbox;
  return new Response(JSON.stringify({ ok, checks }), { status: 200, headers: JSON_HEADERS });
}

export async function onRequest() {
  return new Response('Not Found', { status: 404, headers: { 'Content-Type': 'text/plain' } });
}
