/* Plaid sandbox helpers (server side only). Pages Functions; no SDK, plain REST.
   Rules: sandbox only; the access token never leaves the server (the browser gets an opaque item_ref); nothing secret is logged. */
export const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

const BASE = 'https://sandbox.plaid.com';
const TTL_MS = 24 * 60 * 60 * 1000;

/* Refuse to run anywhere but the sandbox. Returns an error Response, or null when fine. */
export function guard(request, env) {
  if (String(env.PLAID_ENV || '').toLowerCase() !== 'sandbox') return json({ error: 'sandbox_only' }, 503);
  if (!env.PLAID_CLIENT_ID || !env.PLAID_SECRET) return json({ error: 'not_configured' }, 503);
  const origin = request.headers.get('Origin');
  if (!origin) return json({ error: 'forbidden' }, 403);
  let host; try { host = new URL(origin).host; } catch (e) { return json({ error: 'forbidden' }, 403); }
  const ok = host === new URL(request.url).host || host === 'adam-michaelson.com' || host === 'www.adam-michaelson.com' || /\.adam-michaelson-site\.pages\.dev$/.test(host) || host === 'adam-michaelson-site.pages.dev';
  return ok ? null : json({ error: 'forbidden' }, 403);
}

/* One call to Plaid. Throws a short, safe error (the Plaid error code only; never the request, never a token). */
export async function plaid(env, path, body) {
  let res;
  try {
    res = await fetch(BASE + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ client_id: env.PLAID_CLIENT_ID, secret: env.PLAID_SECRET, ...body }) });
  } catch (e) { const err = new Error('plaid_unreachable'); err.code = 'plaid_unreachable'; throw err; }
  let data = null; try { data = await res.json(); } catch (e) { /* not json */ }
  if (!res.ok) { const err = new Error((data && data.error_code) || 'plaid_error'); err.code = (data && data.error_code) || 'plaid_error'; throw err; }
  return data;
}

const db = (env) => env.PLAID_DB || env.SMS_OPTIN_DB || null;
async function ready(d) {
  await d.prepare('CREATE TABLE IF NOT EXISTS plaid_items (item_ref TEXT PRIMARY KEY, access_token TEXT NOT NULL, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL)').run();
}
const ref = () => Array.from(crypto.getRandomValues(new Uint8Array(18)), (b) => b.toString(16).padStart(2, '0')).join('');

/* Keep the access token server side. Returns the opaque handle the browser may hold. */
export async function saveItem(env, accessToken) {
  const d = db(env); if (!d) { const err = new Error('no_storage'); err.code = 'no_storage'; throw err; }
  await ready(d);
  const item_ref = ref(), now = Date.now();
  await d.prepare('DELETE FROM plaid_items WHERE expires_at < ?').bind(now).run();
  await d.prepare('INSERT INTO plaid_items (item_ref, access_token, created_at, expires_at) VALUES (?, ?, ?, ?)').bind(item_ref, accessToken, now, now + TTL_MS).run();
  return item_ref;
}
export async function loadItem(env, item_ref) {
  const d = db(env); if (!d || !/^[0-9a-f]{36}$/.test(String(item_ref || ''))) return null;
  await ready(d);
  const row = await d.prepare('SELECT access_token FROM plaid_items WHERE item_ref = ? AND expires_at > ?').bind(item_ref, Date.now()).first();
  return row ? row.access_token : null;
}
