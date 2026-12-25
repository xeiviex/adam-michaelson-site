/* POST /api/liv/chat
   Text replies from Liv for the message-thread prototype (/achieve/mobile). Same persona and knowledge as the voice session.
   Body: { brand: 'fdr'|'achieve1', lang?: 'en'|'es', context?: string, messages: [{role:'user'|'assistant', content}] }
   Returns: { reply }. The API key never reaches the browser. */
import { buildInstructions } from '../../_lib/liv-prompt.js';

const MODEL_DEFAULT = 'gpt-4.1-mini';
const JSON_HEADERS = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: JSON_HEADERS });

const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  arr.push(now); hits.set(ip, arr);
  if (hits.size > 2000) hits.clear();
  return arr.length > 40;
}

function originAllowed(request, env) {
  const origin = request.headers.get('Origin');
  if (!origin) return false;
  let host;
  try { host = new URL(origin).host; } catch (e) { return false; }
  const extra = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim().replace(/^https?:\/\//, '')).filter(Boolean);
  return host === new URL(request.url).host || host === 'adam-michaelson.com' || host === 'www.adam-michaelson.com' || /\.adam-michaelson-site\.pages\.dev$/.test(host) || host === 'adam-michaelson-site.pages.dev' || extra.includes(host);
}

const THREAD_RULES = `

TEXT THREAD MODE (overrides anything above about voice, tools or screens)
You are replying inside an iMessage or RCS business thread. You have no tools. Reply in plain text only: no markdown, no lists, no emoji. Keep it to one to three short sentences, warm and direct. Answer the question from your knowledge; if you do not know or it needs a person, say so and offer to connect them with a specialist. Never ask for or accept SSN, full account numbers, passwords or codes in the thread. Do not promise outcomes or savings. You cannot approve or sign anything here: approvals and signatures happen on a secure web page. Match the language the person writes in (English or Spanish). After answering, you do not need to repeat the current step's question; the app will show it again.`;

export async function onRequestPost({ request, env }) {
  if (!originAllowed(request, env)) return json({ error: 'forbidden' }, 403);
  if (!env.OPENAI_API_KEY) return json({ error: 'not_configured' }, 503);
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (limited(ip)) return json({ error: 'rate_limited' }, 429);

  let body = {};
  try { body = await request.json(); } catch (e) { return json({ error: 'bad_request' }, 400); }
  const brand = body.brand === 'achieve1' ? 'achieve1' : 'fdr';
  const lang = body.lang === 'es' ? 'es' : 'en';
  const msgs = (Array.isArray(body.messages) ? body.messages : []).slice(-8)
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({ role: m.role, content: m.content.slice(0, 600) }));
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return json({ error: 'bad_request' }, 400);

  const system = buildInstructions({ mode: 'enroll', brand, lang, context: typeof body.context === 'string' ? body.context.slice(0, 800) : '', notes: '' }) + THREAD_RULES;
  try {
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + env.OPENAI_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: env.LIV_TEXT_MODEL || MODEL_DEFAULT, max_tokens: 220, temperature: 0.5, messages: [{ role: 'system', content: system }, ...msgs] })
    });
    if (!r.ok) return json({ error: 'upstream', status: r.status }, 502);
    const j = await r.json();
    const reply = String(j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content || '').trim().slice(0, 900);
    if (!reply) return json({ error: 'upstream_empty' }, 502);
    return json({ reply });
  } catch (e) {
    return json({ error: 'upstream_network' }, 502);
  }
}

export async function onRequest() {
  return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
}
