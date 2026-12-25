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
/* Glide to the middle of el, then show one ring. Resolves when the ring starts (the click follows). */
export async function cursorTo(el, live = () => true) {
  if (!desktop() || reduced() || !el || !el.isConnected || document.hidden) return;
  wire(); const c = make(), r = el.getBoundingClientRect();
  const tx = Math.round(r.left + Math.min(r.width * 0.5, r.width - 6)), ty = Math.round(r.top + r.height * 0.5);
  const dist = Math.hypot(tx - x, ty - y), ms = Math.round(Math.min(620, Math.max(350, 350 + dist * 0.3)));
  c.classList.add('on');
  const a = c.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${tx}px,${ty}px)` }], { duration: ms, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
  await a.finished.catch(() => {}); x = tx; y = ty; c.style.transform = `translate(${x}px,${y}px)`; a.cancel();
  if (!live()) { hideCursor(); return; }
  const ring = document.createElement('i'); ring.className = 'dex-ring'; ring.style.left = tx + 'px'; ring.style.top = ty + 'px'; document.body.append(ring); setTimeout(() => ring.remove(), 600);
}
