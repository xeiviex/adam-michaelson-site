/* Celebration for the Bison prototypes: confetti from both lower corners and a few fireworks, in Bison's colours,
   on one full-screen canvas that removes itself when everything has landed. No dependencies.
   celebrate() returns at once; with reduced motion on it does nothing. */
const COLORS = ['#099067', '#0aa375', '#5fe0b4', '#00402c', '#f09c00', '#ffd166', '#1971c2', '#5bc0ce'];
const rnd = function (a, b) { return a + Math.random() * (b - a); };
const pick = function (a) { return a[(Math.random() * a.length) | 0]; };
let cv = null, cx = null, bits = [], rockets = [], sparks = [], last = 0, running = false;

function frame(t) {
  const dt = Math.min(40, t - last) / 16.7; last = t;
  const W = cv.width, H = cv.height;
  cx.clearRect(0, 0, W, H);
  bits = bits.filter(function (b) {
    b.vy += 0.16 * dt; b.vx *= 0.992; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; b.life -= dt;
    if (b.y > H + 30 || b.life <= 0) return false;
    cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); cx.globalAlpha = Math.min(1, b.life / 30); cx.fillStyle = b.c;
    cx.fillRect(-b.w / 2, -b.h / 2 * Math.cos(b.r * 1.7), b.w, b.h * Math.cos(b.r * 1.7)); cx.restore();
    return true;
  });
  rockets = rockets.filter(function (r) {
    r.wait -= dt; if (r.wait > 0) return true;
    r.y += r.vy * dt; r.vy += 0.1 * dt;
    cx.globalAlpha = 0.9; cx.fillStyle = r.c; cx.beginPath(); cx.arc(r.x, r.y, 2.5, 0, 7); cx.fill();
    if (r.vy < -1.2) return true;
    for (let i = 0; i < 56; i++) { const a = i / 56 * Math.PI * 2, v = rnd(2.2, 6.4); sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: i % 3 ? r.c : pick(COLORS), life: rnd(48, 76) }); }
    return false;
  });
  sparks = sparks.filter(function (s) {
    s.vx *= 0.965; s.vy = s.vy * 0.965 + 0.05 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    if (s.life <= 0) return false;
    cx.globalAlpha = Math.min(1, s.life / 34); cx.fillStyle = s.c; cx.beginPath(); cx.arc(s.x, s.y, 2.2, 0, 7); cx.fill();
    return true;
  });
  cx.globalAlpha = 1;
  if (bits.length || rockets.length || sparks.length) return requestAnimationFrame(frame);
  running = false; cv.remove(); cv = null;
}

export function celebrate() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!cv) {
    cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:85;pointer-events:none';
    document.body.append(cv); cx = cv.getContext('2d');
  }
  cv.width = innerWidth; cv.height = innerHeight;
  const W = cv.width, H = cv.height, n = W < 760 ? 70 : 130;
  [0, 1].forEach(function (side) {
    for (let i = 0; i < n; i++) {
      const a = side ? rnd(Math.PI * 1.08, Math.PI * 1.42) : rnd(Math.PI * 1.58, Math.PI * 1.92), v = rnd(9, 22) * Math.min(1.25, H / 760);
      bits.push({ x: side ? W + 10 : -10, y: H * 0.92, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(0, 6), vr: rnd(-0.25, 0.25), w: rnd(7, 12), h: rnd(10, 18), c: pick(COLORS), life: rnd(170, 260) });
    }
  });
  for (let i = 0; i < 6; i++) rockets.push({ x: W * rnd(0.14, 0.86), y: H + 10, vy: -rnd(11.5, 15.5) * Math.min(1.2, H / 820), c: pick(COLORS), wait: 14 + i * 26 });
  if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
}
