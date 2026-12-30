/* Client for the live agent behind the Freedom Debt Relief assistant prototype (functions/api/fdr-assistant.js).
   ask({ surface, stage, step, held, facts, messages }) resolves to { text, action, live }.
   It never rejects. If the agent cannot be reached (no network, no key, running from a plain file server), it answers
   from a small offline fallback so the prototype still responds, and live is false.
   action is one of: continue, pause, person, home, restart. See the endpoint for what each means. */

const ENDPOINT = '/api/fdr-assistant';

/* Offline: recognise an explicit wish to leave the flow, otherwise give a short, honest holding answer. */
export function offline(q) {
  const t = String(q || '').toLowerCase();
  if (/\b(start over|restart|begin again|from the (top|start))\b/.test(t)) return { text: 'No problem. Let’s start again from the top.', action: 'restart' };
  if (/\b(talk to|speak (to|with)|call|real|actual)\b.*\b(person|human|someone|consultant|specialist|agent)\b|\b(person|human)\b/.test(t)) return { text: 'Of course. Here is how to reach a person at Freedom Debt Relief.', action: 'person' };
  if (/\b(stop|not now|not right now|later|think about it|think it over|never ?mind|cancel|no thanks|i’m done|im done|i'm done)\b/.test(t)) return { text: 'Of course. Nothing is submitted, and I’ll keep what we have so you can pick it up whenever you like.', action: 'pause' };
  if (/\b(my (debts|accounts|balances|cards)|what (do )?i (have|owe)|show me (my|what))\b/.test(t)) return { text: 'Here are your debts, in one place.', action: 'home' };
  return { text: 'Good question. I can’t reach the Freedom agent right now to answer it properly, so I’d rather not guess. Let’s keep going with the step in front of you, and you can ask again in a moment.', action: 'continue' };
}

export async function ask(req) {
  const last = [...(req.messages || [])].reverse().find((m) => m.role === 'user');
  const fallback = (why) => { try { console.warn('[fdr-assistant] offline fallback:', why); (window.__agentErrors = window.__agentErrors || []).push({ at: new Date().toISOString(), why: String(why) }); } catch { /* ignore */ } return { ...offline(last && last.content), live: false }; };
  /* one more try on a timeout, a network error or a busy upstream (429, 5xx), then the offline answer */
  for (let attempt = 0; attempt < 2; attempt++) {
    let why = '', retry = false;
    try {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 30000);
      const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(req), signal: ctl.signal });
      clearTimeout(timer);
      if (res.ok) {
        const out = await res.json();
        if (out && out.text) return { text: out.text, action: out.action || 'continue', live: true };
        why = 'empty reply'; retry = true;
      } else {
        let d = {}; try { d = await res.json(); } catch { /* ignore */ }
        why = 'http ' + res.status + (d.error ? ' ' + d.error : '') + (d.upstream_status ? ' upstream ' + d.upstream_status : '');
        retry = res.status === 429 || res.status >= 500;
      }
    } catch (e) { why = (e && e.name === 'AbortError' ? 'timeout' : 'network') + ' ' + ((e && e.message) || ''); retry = true; }
    if (!retry || attempt === 1) return fallback(why);
    await new Promise((r) => setTimeout(r, 900));
  }
  return fallback('unknown');
}
