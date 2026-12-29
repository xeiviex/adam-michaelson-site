/* Milestone celebrations (spec 12, Group F). Owner: Claude.
   Tier comes from the verified EVENT, never from the model. No celebration during distress. No loops, no audio.
   small = inline card, medium = inline card with rays, big = full overlay on the summit art that finishes before any follow-on transition. */
const TK = (e, p) => { try { window.DexAnalytics && window.DexAnalytics.track(e, p); } catch (_) {} };
import * as L from './layer.js';
const TIER = { deposit: 'small', enrolled: 'medium', settlement: 'medium', peak: 'big', debt_free: 'summit' };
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
  TK('celebration_trigger', { tier: String(tier), goal_type: String(event) });
  const C = copy || {}; const label = (C.celebrate && C.celebrate[tier === 'summit' ? 'big' : tier] && C.celebrate[tier === 'summit' ? 'big' : tier].label) || '';
  const card = mk('section', { 'data-vo': 'celebrate', 'data-tier': tier, role: 'status', 'aria-label': label });
  card.append(mk('h2', { tabindex: '-1' }, String(headline || label)));
  if (message) card.append(mk('p', {}, String(message)));
  const cont = (C.celebrate && C.celebrate.continue) || 'Continue';
  if (tier !== 'big' && tier !== 'summit') {
    const stream = document.getElementById('stream'); const tail = document.getElementById('tail');
    if (stream) { stream.insertBefore(card, tail || null); card.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
    return Promise.resolve({ ok: true, tier });
  }
  if (tier === 'summit') return summit({ headline1: C.summit && C.summit.headline_1, headline2: C.summit && C.summit.headline_2, message, C, label: (C.celebrate && C.celebrate.big && C.celebrate.big.label) || '' });
  const dlg = mk('dialog', { class: 'vo-big', 'aria-label': label });
  dlg.style.cssText = 'border:0;padding:0;max-width:min(920px,100vw);width:100%;max-height:100svh;background:#0c1a41 url(' + new URL('../summit.webp', import.meta.url).href + ') center/cover no-repeat;border-radius:24px;overflow:hidden';
  const go = mk('button', { type: 'button' }, cont);
  card.append(go); dlg.append(card); document.body.append(dlg);
  busy = dlg;
  return new Promise((resolve) => {
    finish = resolve;
    const fin = () => { if (!busy) return; TK('celebration_action', { tier: String(tier), action: 'continue' }); dlg.close(); dlg.remove(); busy = null; finish = null; resolve({ ok: true, tier, continued: true }); };
    go.onclick = fin; dlg.addEventListener('cancel', (e) => { e.preventDefault(); fin(); });
    dlg.showModal(); card.querySelector('h2').focus({ preventScroll: true });
  });
}

/* The Summit (R-022): verified debt_free only. Static markup mounted once; CSS runs the staged reveal from mount with absolute delays.
   The host only sets data-stage at the approved times, owns focus, Skip, Escape and the dialog lifecycle. Only Continue advances; nothing switches brands here. */
const SVGNS = 'http://www.w3.org/2000/svg';
const sv = (tag, attrs = {}) => { const n = document.createElementNS(SVGNS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); return n; };
const STAGES = [['reveal', 0], ['trace', 180], ['flag', 3120], ['headline', 4000], ['burst', 4480], ['note', 5100], ['action', 7250]];
function summit({ headline1, headline2, message, C, label }) {
  const S = C.summit || {};
  const ROUTE = 'M514 811 C720 726 908 725 832 676 S533 649 573 578 S816 537 766 489 S654 476 715 393';
  const dlg = mk('dialog', { class: 'vo-summit', 'aria-label': label });
  const sec = mk('section', { 'data-vo': 'celebrate', 'data-tier': 'summit', 'data-stage': 'reveal' });
  const art = mk('div', { 'data-vo': 'summit-art', 'aria-hidden': 'true' });
  const svg = sv('svg', { 'data-vo': 'summit-trail', viewBox: '0 0 1440 960', preserveAspectRatio: 'xMidYMid slice' });
  const defs = sv('defs'); const lg = sv('linearGradient', { id: 'skyfade', x2: '0', y2: '1' });
  [['0', '0'], ['.18', '1'], ['.81', '1'], ['1', '0']].forEach(([o, op]) => lg.append(sv('stop', { offset: o, 'stop-color': 'white', 'stop-opacity': op })));
  const mask = sv('mask', { id: 'ridge' }); mask.append(sv('rect', { x: '-180', y: '282', width: '1875', height: '625', fill: 'url(#skyfade)' })); defs.append(lg, mask);
  const img = sv('image', { x: '-180', y: '282', width: '1875', height: '625', mask: 'url(#ridge)' }); img.setAttribute('href', new URL('./assets/summit-range.jpg', import.meta.url).href);
  svg.append(defs, img, sv('path', { 'data-vo': 'summit-route', d: ROUTE }), sv('path', { 'data-vo': 'summit-route-fill', pathLength: '1', d: ROUTE }));
  [[832, 676], [573, 578], [766, 489]].forEach(([x, y]) => svg.append(sv('circle', { 'data-vo': 'summit-checkpoint', cx: x, cy: y, r: '8' })));
  const flag = sv('g', { 'data-vo': 'summit-flag' });
  flag.append(sv('path', { d: 'M715 393V311', stroke: 'white', 'stroke-width': '5' }), sv('path', { d: 'M715 312Q734 298 769 316L769 352Q741 337 715 350Z', fill: '#008463', stroke: 'white', 'stroke-width': '2' }), sv('path', { d: 'm730 326 7 7 13-14', fill: 'none', stroke: 'white', 'stroke-width': '4' }));
  svg.append(flag); art.append(svg);
  const h2 = mk('h2'); h2.append(mk('span', { 'data-vo': 'summit-line' }, headline1 || 'You’re'), document.createTextNode(' '), mk('span', { 'data-vo': 'summit-line' }, headline2 || 'debt-free!'));
  sec.append(art, h2);
  if (message) sec.append(mk('p', { 'data-vo': 'summit-note' }, String(message)));
  for (let i = 0; i < 3; i++) sec.append(mk('div', { 'data-vo': 'summit-burst', 'aria-hidden': 'true' }));
  const cont = mk('button', { type: 'button', 'data-vo': 'summit-continue' }, S.continue || 'See what’s next');
  const skip = mk('button', { type: 'button', 'data-vo': 'summit-skip' }, S.skip || 'Skip animation');
  sec.append(cont, skip); dlg.append(sec); document.body.append(dlg);
  busy = dlg;
  return new Promise((resolve) => {
    const timers = []; let atAction = false;
    finish = resolve;
    const toAction = () => { if (atAction) return; atAction = true; timers.forEach(clearTimeout); sec.dataset.stage = 'action'; if (document.activeElement === skip || !dlg.contains(document.activeElement)) cont.focus({ preventScroll: true }); };
    const end = () => { if (!busy) return; timers.forEach(clearTimeout); try { dlg.close(); } catch (_) {} dlg.remove(); busy = null; finish = null; resolve({ ok: true, tier: 'summit', continued: true }); };
    cont.onclick = end;
    skip.onclick = toAction;
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); if (!atAction) toAction(); }); // Escape skips motion; on the final state it does nothing
    dlg.showModal();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { toAction(); return; }
    skip.focus({ preventScroll: true });
    STAGES.slice(1, -1).forEach(([st, ms]) => timers.push(setTimeout(() => { if (!atAction) sec.dataset.stage = st; }, ms)));
    timers.push(setTimeout(toAction, 7250));
  });
}
