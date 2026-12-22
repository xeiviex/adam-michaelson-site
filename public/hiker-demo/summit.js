/* Summit sequence (demo): layered 2.5D scene on a canvas.
   Phase A: camera behind the hiker, flag planted. Phase B: rise and fly over the hiker. Phase C: ~270 degree pan.
   Scenery is procedural placeholder art; real per-mountain panoramas would replace the layers. */
const TAU = Math.PI * 2;
const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
const lerp = (a, b, t) => a + (b - a) * t;

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

/* periodic height profile so the 360 view has no seam */
function profile(seed, harmonics, amp) {
  const r = rng(seed), hs = [];
  for (let i = 1; i <= harmonics; i++) hs.push([i * (1 + Math.floor(r() * 2)), r() * TAU, amp / Math.pow(i, 0.85)]);
  return (a) => hs.reduce((s, [f, p, A]) => s + A * Math.sin(f * a + p), 0);
}

function layer(W, H, seed, base, amp, color, haze, jag) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); const f = profile(seed, 9, amp), r = rng(seed + 9);
  const noise = Array.from({ length: W }, () => (r() - 0.5) * jag);
  const g = x.createLinearGradient(0, base - amp * 1.6, 0, H);
  g.addColorStop(0, color); g.addColorStop(1, haze);
  x.fillStyle = g; x.beginPath(); x.moveTo(0, H);
  for (let i = 0; i <= W; i += 3) x.lineTo(i, base - Math.abs(f((i / W) * TAU)) * 1.0 - amp * 0.2 + (noise[i % W] || 0) * 0.5);
  x.lineTo(W, H); x.fill();
  /* light-side ridges for depth */
  x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 2; x.beginPath();
  for (let i = 0; i <= W; i += 3) { const y = base - Math.abs(f((i / W) * TAU)) - amp * 0.2 + (noise[i % W] || 0) * 0.5; i ? x.lineTo(i, y) : x.moveTo(i, y); }
  x.stroke();
  return c;
}

export function runSummit({ root, hikerImg, onDone, onSkip, playMusic, label }) {
  const cv = document.createElement('canvas');
  cv.className = 'summit-cv';
  root.appendChild(cv);
  const ctx = cv.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const resize = () => { cv.width = root.clientWidth * dpr; cv.height = root.clientHeight * dpr; };
  resize(); addEventListener('resize', resize);
  const PW = 3200, PH = 600;
  const far = layer(PW, PH, 11, 300, 150, '#9fb5d9', '#dfe8f6', 28);
  const mid = layer(PW, PH, 23, 380, 130, '#6f88b8', '#b9c8e3', 24);
  const near = layer(PW, PH, 37, 470, 90, '#47608f', '#8da2c8', 18);
  const clouds = Array.from({ length: 16 }, (_, i) => { const r = rng(i * 7 + 3); return { a: r() * TAU, y: 0.15 + r() * 0.32, s: 0.5 + r() * 1.1, sp: 0.01 + r() * 0.02 }; });
  const hiker = new Image(); hiker.src = hikerImg;
  const T = { A: 4.6, B: 9, C: 36 };
  let t0 = performance.now(), raf, done = false, music = false;

  function draw(now) {
    const t = (now - t0) / 1000;
    const W = cv.width, H = cv.height, unit = H / 700;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const rise = ease((t - T.A) / (T.B - T.A));
    const pan = ease((t - T.B) / (T.C - T.B)) * 0.75; /* fraction of a full turn: 270 degrees */
    const horizon = H * lerp(0.82, 0.58, rise);
    /* sky */
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#3f6fb8'); sky.addColorStop(0.55, '#9cc3ea'); sky.addColorStop(1, '#f2e6cf');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    const sunA = 0.15 - pan; const sx = ((((sunA % 1) + 1) % 1) * 1.6 - 0.3) * W;
    const sg = ctx.createRadialGradient(sx, H * 0.3, 0, sx, H * 0.3, H * 0.5);
    sg.addColorStop(0, 'rgba(255,240,200,.85)'); sg.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
    /* parallax layers: each repeats around the full turn */
    const lay = (img, par, sc, dy) => {
      const w = img.width * sc * unit, h = img.height * sc * unit;
      const off = ((pan * par * w) % w + w) % w;
      const y = horizon - h * 0.62 + dy * unit;
      for (let x = -off; x < W; x += w - 1) ctx.drawImage(img, x, y, w, h);
    };
    const fl = ctx.createLinearGradient(0, horizon, 0, H); fl.addColorStop(0, '#6f88b8'); fl.addColorStop(1, '#47608f');
    ctx.fillStyle = fl; ctx.fillRect(0, horizon + 60 * unit, W, H);
    lay(far, 1.0, 0.7, 0); lay(mid, 1.5, 0.7, 20); lay(near, 2.1, 0.75, 30);
    /* clouds */
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (const c of clouds) {
      const a = (((c.a - pan * 1.2 + t * c.sp) % 1) + 1) % 1;
      const x = a * W * 1.4 - W * 0.2, y = H * c.y;
      for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(x + k * 40 * unit * c.s, y + (k % 2) * 6 * unit, 70 * unit * c.s, 20 * unit * c.s, 0, 0, TAU); ctx.fill(); }
    }
    /* summit ground in foreground; sinks away as the camera rises, with the hiker on it */
    const sink = ease((t - T.A) / (T.B - T.A + 2));
    const gy = H * lerp(0.74, 1.15, sink);
    const gx = -pan * W * 3.2;
    ctx.save(); ctx.translate(gx, 0);
    ctx.fillStyle = '#7d7468';
    ctx.beginPath(); ctx.moveTo(W * 0.1, H * 1.4); ctx.lineTo(W * 0.1, gy + 40 * unit); ctx.quadraticCurveTo(W * 0.5, gy - 70 * unit, W * 0.9, gy + 40 * unit); ctx.lineTo(W * 0.9, H * 1.4); ctx.fill();
    ctx.fillStyle = '#9a9184';
    ctx.beginPath(); ctx.moveTo(W * 0.3, gy + 6 * unit); ctx.quadraticCurveTo(W * 0.5, gy - 60 * unit, W * 0.7, gy + 6 * unit); ctx.fill();
    /* hiker, back to camera, planting the flag */
    const hh = 330 * unit * lerp(1, 0.5, ease((t - T.A) / (T.B - T.A))), hw = hh * (140 / 220);
    const hx = W * 0.5 - hw / 2, hy = gy - hh * 0.9 - 28 * unit * ease((t - T.A) / (T.B - T.A));
    /* flag pole rises while planted (1.2s to 3.6s), flag unfurls */
    const pl = ease((t - 1.2) / 2.4), pxx = W * 0.5 + hw * 0.34, pb = hy + hh * 0.72;
    const poleH = hh * 0.95 * pl;
    ctx.strokeStyle = '#d9d9de'; ctx.lineWidth = 4 * unit; ctx.beginPath(); ctx.moveTo(pxx, pb); ctx.lineTo(pxx, pb - poleH); ctx.stroke();
    if (pl > 0.6) {
      const u = ease((pl - 0.6) / 0.4); ctx.fillStyle = '#d9542b'; ctx.beginPath();
      const fw = 80 * unit * u, fy = pb - poleH;
      const w = Math.sin(t * 6) * 4 * unit;
      ctx.moveTo(pxx, fy); ctx.bezierCurveTo(pxx + fw * 0.4, fy + w, pxx + fw * 0.7, fy - w, pxx + fw, fy + 6 * unit); ctx.lineTo(pxx + fw, fy + 34 * unit); ctx.bezierCurveTo(pxx + fw * 0.7, fy + 30 * unit - w, pxx + fw * 0.4, fy + 38 * unit + w, pxx, fy + 32 * unit); ctx.fill();
    }
    if (hiker.complete) ctx.drawImage(hiker, hx, hy, hw, hh);
    ctx.restore();
    /* ending card + vignette */
    const end = ease((t - (T.C - 3)) / 2.5);
    ctx.fillStyle = `rgba(10,14,30,${0.25 * end})`; ctx.fillRect(0, 0, W, H);
    if (t > T.C - 3 && !music) { /* nothing */ }
    if (!music && t > 0.4) { music = true; playMusic && playMusic(); }
    if (t >= T.C && !done) { done = true; onDone && onDone(); }
    if (!done || t < T.C + 60) raf = requestAnimationFrame(draw);
  }
  raf = requestAnimationFrame(draw);
  return {
    stop() { cancelAnimationFrame(raf); removeEventListener('resize', resize); cv.remove(); },
    seek(sec) { t0 = performance.now() - sec * 1000; },
    T,
  };
}
