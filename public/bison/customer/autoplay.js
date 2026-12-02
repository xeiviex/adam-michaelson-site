/* Auto-play for the Bison customer portal, following the LendingTree and Achieve prototypes: the journey plays itself
   with a visible touch point, a real tap inside the product hands control to the viewer, and it stands still while the
   viewer is away. The app supplies next(): given where the journey is now, the one thing a person would do next.

   A step is one of
     { tap: selector }                  press a control
     { type: selector, text }           type into a field, a character at a time
     { slide: selector, to: number }    drag a slider to a value
     { wait: ms }                       nothing to do yet (something is loading)
     { end: true }                      the walkthrough is over: auto-play switches itself off and opts.onEnd() runs
   with optional read (ms to let the viewer read first, default 1500) and after() (called once the step is done). */
import { watchAttention, attentionReset, away } from '/lendingtree/visiontypes/shared/attention.js';

const Q = new URLSearchParams(location.search);
const SPEED = Math.max(0.25, Math.min(40, Number(Q.get('speed')) || 1)); // test aid: ?speed=8
const KEY = 'bison-speed';
export const SPEEDS = { fast: { label: 'Fast', k: 1 }, slow: { label: 'Slower', k: 2.2 } };
export const getSpeed = function () { try { const v = sessionStorage.getItem(KEY); return SPEEDS[v] ? v : 'fast'; } catch (e) { return 'fast'; } };
export const setSpeed = function (v) { try { sessionStorage.setItem(KEY, SPEEDS[v] ? v : 'fast'); } catch (e) { /* private mode */ } };
const reduced = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches; };

class Cancel extends Error {}
let on = false, gen = 0, next = null, changed = function () {}, ended = function () {};
const cue = document.createElement('div');
cue.className = 'cue'; cue.setAttribute('aria-hidden', 'true'); cue.innerHTML = '<i></i><b></b>';

/* Time that stands still while the viewer is away. `paced` time also stretches with the Slower setting. */
async function tick(ms, live, paced) {
  let left = ms * (paced ? SPEEDS[getSpeed()].k : 1) / SPEED;
  while (left > 0) {
    const step = Math.min(left, 60);
    await new Promise(function (r) { setTimeout(r, step); });
    if (!live()) throw new Cancel();
    if (!away()) left -= step;
  }
}
const find = function (sel) { return Array.from(document.querySelectorAll(sel)).filter(function (e) { return !e.disabled && e.getClientRects().length; })[0] || null; };

/* The touch point sits on the centre of its target and follows it while it shows. */
let cueLoop = 0;
function cueAt(node) {
  const my = ++cueLoop, until = performance.now() + 1600;
  const place = function () { const r = node.getBoundingClientRect(); cue.style.left = (r.left + Math.min(r.width / 2, Math.max(28, r.width - 34))) + 'px'; cue.style.top = (r.top + r.height / 2) + 'px'; };
  place();
  const follow = function () { if (my !== cueLoop || performance.now() > until || !node.isConnected) return; place(); requestAnimationFrame(follow); };
  requestAnimationFrame(follow);
}
async function bringIn(node, live) {
  const r = node.getBoundingClientRect();
  if (r.top < 130 || r.bottom > innerHeight - 110) node.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
  let last = null, still = 0;
  for (let i = 0; i < 24 && still < 2; i++) { await tick(70 * SPEED, live); const y = node.getBoundingClientRect().top; still = last != null && Math.abs(y - last) < 0.5 ? still + 1 : 0; last = y; }
}
async function press(node, live) {
  await bringIn(node, live);
  if (!node.isConnected) return false;
  cueAt(node); cue.className = 'cue show'; await tick(240 * SPEED, live);
  node.classList.add('pressing'); cue.classList.add('down'); await tick(300 * SPEED, live);
  node.classList.remove('pressing'); cue.className = 'cue show ring';
  setTimeout(function () { cue.className = 'cue'; }, 600);
  await tick(reduced() ? 0 : 420, live); // the tap plays out before it takes effect, so nothing moves under it
  if (!node.isConnected) return false;
  node.click();
  return true;
}
async function typeInto(node, text, live) {
  if (node.value === text) return;
  await bringIn(node, live);
  cueAt(node); cue.className = 'cue show'; await tick(240 * SPEED, live); cue.className = 'cue show ring'; setTimeout(function () { cue.className = 'cue'; }, 560);
  node.value = ''; node.focus({ preventScroll: true });
  for (const ch of text) { await tick(60, live, true); node.value += ch; node.dispatchEvent(new Event('input', { bubbles: true })); }
  await tick(300, live);
}
async function slideTo(node, to, live) {
  await bringIn(node, live);
  const from = +node.value, step = +node.step || 1, n = Math.max(1, Math.round(Math.abs(to - from) / step));
  const thumb = function () { const r = node.getBoundingClientRect(), f = (+node.value - +node.min) / (+node.max - +node.min); cue.style.left = (r.left + 10 + f * (r.width - 20)) + 'px'; cue.style.top = (r.top + r.height / 2) + 'px'; };
  cueLoop++; thumb(); cue.className = 'cue show'; await tick(240 * SPEED, live); cue.classList.add('down');
  for (let i = 1; i <= n; i++) {
    node.value = from + Math.sign(to - from) * step * i; thumb();
    node.dispatchEvent(new Event('input', { bubbles: true }));
    await tick(Math.min(90, 1100 / n), live, true);
  }
  cue.className = 'cue show ring'; setTimeout(function () { cue.className = 'cue'; }, 600);
  await tick(300, live);
  if (node.isConnected) node.dispatchEvent(new Event('change', { bubbles: true }));
}

function run() {
  const my = ++gen;
  const live = function () { return my === gen && on; };
  (async function () {
    try {
      while (live()) {
        let st = next();
        if (!st) { await tick(500, live); continue; }
        if (st.end) { await tick(st.read == null ? 3000 : st.read, live, true); if (next().end) { setAuto(false); ended(); } return; }
        if (st.wait) { await tick(st.wait, live); continue; }
        const sel = st.tap || st.type || st.slide;
        if (!find(sel)) { await tick(150 * SPEED, live); continue; }
        await tick(st.read == null ? 1500 : st.read, live, true);
        st = next(); // the screen may have moved on while the viewer was reading
        if (!st || (st.tap || st.type || st.slide) !== sel) continue;
        const node = find(sel);
        if (!node) continue;
        if (st.type) await typeInto(node, st.text, live);
        else if (st.slide) await slideTo(node, st.to, live);
        else if (!(await press(node, live))) continue;
        if (st.after) st.after();
        await tick(350, live);
      }
    } catch (e) { if (!(e instanceof Cancel)) throw e; }
  })();
}

export const autoOn = function () { return on; };
export function setAuto(v) {
  attentionReset();
  on = !!v; gen++;
  cue.className = 'cue';
  document.querySelectorAll('.pressing').forEach(function (n) { n.classList.remove('pressing'); });
  changed(on);
  if (on) run();
}
/* opts.next  returns the next step; opts.onChange(on) repaints the controls;
   opts.product(node) is true for anything inside the product (a real touch there pauses auto-play);
   opts.onInterrupt() runs when such a touch pauses it. */
export function initAuto(opts) {
  next = opts.next; changed = opts.onChange || changed; ended = opts.onEnd || ended;
  document.body.append(cue);
  const interrupt = function (e) {
    if (!e.isTrusted || !on || !opts.product(e.target)) return;
    if (e.type === 'keydown' && !(e.key === 'Enter' || e.key === ' ' || e.key.length === 1)) return;
    setAuto(false);
    if (opts.onInterrupt) opts.onInterrupt();
  };
  document.addEventListener('pointerdown', interrupt, true);
  document.addEventListener('keydown', interrupt, true);
  watchAttention({ active: autoOn });
  setAuto(Q.get('auto') !== '0');
}
