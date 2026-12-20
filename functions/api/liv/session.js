/* POST /api/liv/session
   Mints a short-lived OpenAI Realtime client secret configured as Liv. The real API key never reaches the browser.
   Body (JSON): { brand: 'fdr'|'achieve1', lang: 'en'|'es', context?: string, notes?: string }
   Returns: { value, expiresAt, maxSeconds }. Never returns or logs the API key. */
import { TOOLS, buildInstructions } from '../../_lib/liv-prompt.js';

const MODEL = 'gpt-realtime';
const MAX_SECONDS = 15 * 60;
const JSON_HEADERS = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: JSON_HEADERS });

// Best-effort per-IP limit (per isolate). The OpenAI monthly cap is the real backstop.
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  arr.push(now); hits.set(ip, arr);
  if (hits.size > 2000) hits.clear();
  return arr.length > 12;
}

function originAllowed(request, env) {
  const origin = request.headers.get('Origin');
  if (!origin) return false;
  let host;
  try { host = new URL(origin).host; } catch (e) { return false; }
  const extra = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim().replace(/^https?:\/\//, '')).filter(Boolean);
  return host === new URL(request.url).host || host === 'adam-michaelson.com' || host === 'www.adam-michaelson.com' || /\.adam-michaelson-site\.pages\.dev$/.test(host) || host === 'adam-michaelson-site.pages.dev' || extra.includes(host);
}

export async function onRequestPost({ request, env }) {
  if (!originAllowed(request, env)) return json({ error: 'forbidden' }, 403);
  if (!env.OPENAI_API_KEY) return json({ error: 'not_configured' }, 503);
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (limited(ip)) return json({ error: 'rate_limited' }, 429);

  let body = {};
  try { body = await request.json(); } catch (e) { /* defaults */ }
  const brand = body.brand === 'achieve1' ? 'achieve1' : 'fdr';
  const lang = body.lang === 'es' ? 'es' : 'en';

  const session = {
    type: 'realtime',
    model: MODEL,
    instructions: buildInstructions({ mode: body.mode === 'account' ? 'account' : 'enroll', brand, lang, context: typeof body.context === 'string' ? body.context : '', notes: typeof body.notes === 'string' ? body.notes : '' }),
    output_modalities: ['audio'],
    audio: {
      input: {
        transcription: { model: 'gpt-4o-mini-transcribe', language: lang },
        turn_detection: { type: 'semantic_vad', create_response: true, interrupt_response: true },
        noise_reduction: { type: 'near_field' }
      },
      output: { voice: 'marin' }
    },
    tools: TOOLS,
    tool_choice: 'auto'
  };

  try {
    const r = await fetch('https://api.openai.com/v1/realtime/client_secrets', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + env.OPENAI_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ expires_after: { anchor: 'created_at', seconds: 120 }, session })
    });
    if (!r.ok) {
      // Surface only short machine codes (never messages, which could echo key fragments).
      let code = null, param = null;
      try { const e = (await r.json()).error || {}; code = /^[A-Za-z0-9_]{1,60}$/.test(e.code || '') ? e.code : null; param = /^[A-Za-z0-9_.\[\]]{1,80}$/.test(e.param || '') ? e.param : null; } catch (x) { /* ignore */ }
      return json({ error: 'upstream', status: r.status, code, param }, 502);
    }
    const j = await r.json();
    const value = j.value || (j.client_secret && j.client_secret.value);
    if (!value) return json({ error: 'upstream_empty' }, 502);
    return json({ value, expiresAt: j.expires_at || null, maxSeconds: MAX_SECONDS });
  } catch (e) {
    return json({ error: 'upstream_network' }, 502);
  }
}

export async function onRequest() {
  return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
}
