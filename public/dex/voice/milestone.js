/* Milestone celebrations (spec 12, Group F). Owner: Claude.
   Tier comes from the verified EVENT, never from the model. No celebration during distress. No loops, no audio.
   small = inline card, medium = inline card with rays, big = full overlay on the summit art that finishes before any follow-on transition. */
import * as L from './layer.js';
const TIER = { deposit: 'small', enrolled: 'medium', settlement: 'medium', peak: 'big', debt_free: 'big' };
const mk = (tag, attrs = {}, text) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (text) n.textContent = text; return n; };
let busy = null, finish = null;
/* Distress interrupts any celebration: close it without a continued result so no follow-on transition runs. */
export function interrupt() { if (busy) { const d = busy; busy = null; try { d.close(); } catch (_) {} d.remove(); if (finish) finish({ ok: false, interrupted: true }); finish = null; } document.querySelectorAll('[data-vo="celebrate"]').forEach((n) => { if (!n.closest('dialog')) n.remove(); }); }
export function tierFor(event) { return TIER[event] || null; }
/* Returns a promise that resolves when the person continues (big) or immediately (small, medium). */
export function celebrate({ event, headline, message, copy }) {
  const tier = TIER[event];
  const B = document.body;
  if (!tier) return Promise.resolve({ ok: false, error: 'unknown_event' });
  if (B.dataset.distress === 'on' || document.querySelector('[data-vo="helpline"]')) return Promise.resolve({ ok: false, error: 'not_during_distress' });
  if (busy) return Promise.resolve({ ok: false, error: 'already_celebrating' });
  const C = copy || {}; const label = (C.celebrate && C.celebrate[tier] && C.celebrate[tier].label) || '';
  const card = mk('section', { 'data-vo': 'celebrate', 'data-tier': tier, role: 'status', 'aria-label': label });
  card.append(mk('h2', { tabindex: '-1' }, String(headline || label)));
  if (message) card.append(mk('p', {}, String(message)));
  const cont = (C.celebrate && C.celebrate.continue) || 'Continue';
  if (tier !== 'big') {
    const stream = document.getElementById('stream'); const tail = document.getElementById('tail');
    if (stream) { stream.insertBefore(card, tail || null); card.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
    return Promise.resolve({ ok: true, tier });
  }
  const dlg = mk('dialog', { class: 'vo-big', 'aria-label': label });
  dlg.style.cssText = 'border:0;padding:0;max-width:min(920px,100vw);width:100%;max-height:100svh;background:#0c1a41 url(' + new URL('../summit.webp', import.meta.url).href + ') center/cover no-repeat;border-radius:24px;overflow:hidden';
  const go = mk('button', { type: 'button' }, cont);
  card.append(go); dlg.append(card); document.body.append(dlg);
  busy = dlg;
  return new Promise((resolve) => {
    finish = resolve;
    const fin = () => { if (!busy) return; dlg.close(); dlg.remove(); busy = null; finish = null; resolve({ ok: true, tier, continued: true }); };
    go.onclick = fin; dlg.addEventListener('cancel', (e) => { e.preventDefault(); fin(); });
    dlg.showModal(); card.querySelector('h2').focus({ preventScroll: true });
  });
}
