/* Shared bits of the Prototype menu (enrollment, account and the two public home pages). */
<<<<<<< HEAD
import { speed, setSpeed } from './dom.js?v=rel1230f';
=======
import { speed, setSpeed } from './dom.js?v=rel1230b';
>>>>>>> 8a79b846472bbeb7a6ef9b1d370e46da2e7c17aa

/* Speed: a single-choice group with a visible check, just below Auto-play. Fast = today's pacing. */
export function speedGroup(rebuild) {
  const cur = speed();
  const el = (tag, attrs, ...kids) => { const n = document.createElement(tag); Object.entries(attrs || {}).forEach(([k, v]) => v != null && n.setAttribute(k, v)); n.append(...kids); return n; };
  const btn = (v, label) => { const b = el('button', { type: 'button', class: cur === v ? 'on' : '', 'aria-pressed': String(cur === v) }, label); b.onclick = () => { setSpeed(v); rebuild(); }; return b; };
  return [el('p', { style: 'margin-top:6px' }, 'Speed'), el('div', { class: 'spd', role: 'group', 'aria-label': 'Speed' }, btn('normal', 'Normal'), btn('fast', 'Fast')),
    el('p', { class: 'spd-note' }, cur === 'fast' ? 'Fast plays at the original speed.' : 'Normal gives more time to read.')];
}

/* On phones the menu hangs under the controls row (CSS); closing runs the reveal in reverse for about 200 ms, skipped for reduced motion.
   Every place that closes the menu sets .hidden, so that is where the exit runs. */
export function menuMotion(m) {
  Object.defineProperty(m, 'hidden', { configurable: true, get() { return this.hasAttribute('hidden') && !this.classList.contains('closing'); },
    set(v) {
      const motion = matchMedia('(max-width: 899px)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (v && !this.hasAttribute('hidden') && motion) {
        if (this.classList.contains('closing')) return; this.classList.add('closing');
        setTimeout(() => { this.classList.remove('closing'); this.setAttribute('hidden', ''); }, 200);
      } else { this.classList.remove('closing'); if (v) this.setAttribute('hidden', ''); else this.removeAttribute('hidden'); }
    } });
}
