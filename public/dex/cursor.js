/* Desktop auto-play cursor (ChatGPT motion spec, 2026-12-24). Desktop only; hidden on pause, on any real input and with reduced motion. Glides 350-620 ms after scroll settles, then one click ring. Never intercepts input. */
const desktop = () => matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)').matches;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
addEventListener('dex-pause', () => hideCursor());
let node = null, x = innerWidth / 2, y = innerHeight / 2, wired = false;
function make() {
  if (node) return node;
  node = document.createElement('div'); node.className = 'dex-cursor'; node.setAttribute('aria-hidden', 'true');
  node.innerHTML = '<svg width="22" height="22" viewBox="0 0 22 22"><path d="M3 2l14 7-6 2-2 6z" fill="#fff" stroke="#14243c" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  document.body.append(node); node.style.transform = `translate(${x}px,${y}px)`; return node;
}
export function hideCursor() { if (node) node.classList.remove('on'); }
function wire() {
  if (wired) return; wired = true;
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((e) => addEventListener(e, (ev) => { if (ev.isTrusted) hideCursor(); }, { passive: true, capture: true }));
}
const HOLD = 1000;
/* Land clear of the label: right of centre on wide targets, centre on small ones. */
function aim(el) {
  const r = el.getBoundingClientRect();
  const tx = r.width > 140 ? r.right - Math.min(26, r.width * 0.12) : r.left + r.width / 2;
  return [Math.round(tx), Math.round(r.top + r.height / 2)];
}
const travel = (tx, ty) => Math.round(Math.min(620, Math.max(350, 350 + Math.hypot(tx - x, ty - y) * 0.3)));
/* Milliseconds the cursor will use before activation (travel plus the 1 s hold); 0 when there is no cursor. */
export function cursorPlan(el) {
  if (!desktop() || reduced() || !el || !el.isConnected) return 0;
  const [tx, ty] = aim(el); return travel(tx, ty) + HOLD;
}
/* Glide to the target, then hold 1 s on it. The caller shows the ring at activation with cursorRing(). */
export async function cursorTo(el, live = () => true) {
  if (!desktop() || reduced() || !el || !el.isConnected || document.hidden) return;
  wire(); const c = make(), [tx, ty] = aim(el), ms = travel(tx, ty);
  c.classList.add('on');
  const a = c.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${tx}px,${ty}px)` }], { duration: ms, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
  await a.finished.catch(() => {}); x = tx; y = ty; c.style.transform = `translate(${x}px,${y}px)`; a.cancel();
  await new Promise((r) => setTimeout(r, HOLD));
  if (!live()) hideCursor();
}
/* One subtle ring where the cursor sits, at the moment of activation. */
export function cursorRing() {
  if (!node || !node.classList.contains('on')) return;
  const ring = document.createElement('i'); ring.className = 'dex-ring'; ring.style.left = x + 'px'; ring.style.top = y + 'px';
  document.body.append(ring); setTimeout(() => ring.remove(), 600);
}
/* Typing steps: glide to the active field before its first character and rest at the field's right end, clear of the text and caret. No hold, no ring. */
export async function cursorMove(el, live = () => true) {
  if (!desktop() || reduced() || !el || !el.isConnected || document.hidden) return;
  const f = el.matches('input,textarea,select') ? el : (el.querySelector('input,textarea,select') || el);
  const r = f.getBoundingClientRect(); if (!r.width) return;
  const tx = Math.round(r.right - Math.min(18, r.width * 0.1)), ty = Math.round(r.top + Math.min(r.height / 2, 24));
  if (Math.hypot(tx - x, ty - y) < 6) { if (node) node.classList.add('on'); return; }
  wire(); const c = make(), ms = travel(tx, ty);
  c.classList.add('on');
  const a = c.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${tx}px,${ty}px)` }], { duration: ms, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
  await a.finished.catch(() => {}); x = tx; y = ty; c.style.transform = `translate(${x}px,${y}px)`; a.cancel();
  if (!live()) hideCursor();
}
