/* Immediate support card (spec 13, Group F). Owner: Claude. No animation, no auto-dial or auto-send.
   Interrupts at once, pauses auto-play, keeps the conversation, moves focus to the heading, and keeps a consultant link separate from Liv. */
const BASE = new URL('./', import.meta.url).href;
let cache = {};
async function copyFor(lang) {
  if (cache[lang]) return cache[lang];
  try { const r = await fetch(BASE + 'copy.' + lang + '.json?v=voice17'); if (r.ok) cache[lang] = await r.json(); } catch (_) {}
  return cache[lang] || null;
}
const mk = (tag, attrs = {}, text) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (text) n.textContent = text; return n; };
export async function showHelpline(C) {
  const B = document.body;
  if (document.querySelector('[data-vo="helpline"]')) return;
  const lang = B.dataset.lang || ((navigator.language || 'en').slice(0, 2) === 'es' ? 'es' : 'en');
  C = C && C.helpline ? C : await copyFor(lang);
  const H = (C && C.helpline) || { title: '988 Suicide & Crisis Lifeline', body: 'In the U.S., call or text 988 for free, confidential support at any time. If you’re in immediate danger, call 911.', call: 'Call 988', text: 'Text 988', consultant: 'Talk to a consultant', paused: 'Your application is paused.' };
  B.dataset.distress = 'on'; // blocks celebrations
  const M = await import('./milestone.js?v=voice17'); M.interrupt();
  const K = await import('./confirm.js'); K.abortFaceId(); // a pending Face ID never continues once someone may be in danger
  const play = document.getElementById('devPlay'); if (play && /Pause/i.test(play.getAttribute('aria-label') || '')) play.click();
  const card = mk('section', { 'data-vo': 'helpline', role: 'alert', 'aria-labelledby': 'vo-hl-title' });
  const h = mk('h2', { id: 'vo-hl-title', tabindex: '-1' }, H.title);
  const p = mk('p', {}, H.body);
  card.append(h, p);
  if (document.querySelector('#stream .card')) card.append(mk('p', {}, H.paused));
  card.append(mk('a', { href: 'tel:988' }, H.call), mk('a', { href: 'sms:988' }, H.text));
  const cons = mk('button', { type: 'button' }, H.consultant);
  cons.addEventListener('click', () => { const l = document.getElementById('humanLink'); if (l) l.click(); });
  card.append(cons);
  const open = document.querySelector('dialog[data-vo="layer"][open]'); // the card must sit in the top layer if a layer is open
  if (open) { const bd = open.querySelector('[data-vo="layer-body"]') || open; bd.prepend(card); }
  else if (document.querySelector('.hb')) { // the account hub is an opaque fixed layer above the dock, so the card gets its own modal in the top layer
    const dlg = mk('dialog', { 'data-vo': 'helpline-dialog', 'aria-label': H.title });
    const x = mk('button', { type: 'button', 'data-vo': 'helpline-close' }, H.close || (lang === 'es' ? 'Cerrar' : 'Close'));
    x.addEventListener('click', () => { dlg.close(); });
    dlg.addEventListener('close', () => { dlg.remove(); });
    dlg.append(card, x); document.body.append(dlg); dlg.showModal();
  }
  else { const d = document.querySelector('.dock-in'); (d || document.body).prepend(card); }
  const lnk = document.getElementById('humanLink'); if (lnk) { document.body.dataset.liv = 'open'; }
  h.focus({ preventScroll: false });
}
/* Typed or spoken distress detection for the text chat (voice uses the show_helpline tool). */
export const DISTRESS_RE = /\b(kill myself|suicid\w*|end my life|want to die|don'?t want to (live|be here)|hurt myself|self[- ]harm|me quiero morir|quitarme la vida|suicidio)\b/i;
