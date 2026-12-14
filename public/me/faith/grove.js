// /me/faith/restoration: the Sacred Grove, from dark woods before dawn to the pillar of light.
// The panorama runs from the canopy against the night sky at its top to the lit clearing at its bottom and travels
// with the scroll. A canvas fades the last stars and lets soft light breathe out of the pillar as it comes into view.
(function () {
  var box = document.querySelector('.skybg');
  if (!box) return;
  var img = box.querySelector('img'), cv = box.querySelector('canvas'), cx = cv.getContext('2d');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SUN = { x: .504, y: .685 }; // the pillar of light in the clearing
  var W, H, dpr, stars = [], rays = [], progress = 0, imgY = 0;

  function place() {
    // end the scroll with the sun just below the middle of the screen
    var travel = Math.max(0, SUN.y * img.offsetHeight - innerHeight * .62);
    var max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    progress = Math.min(1, scrollY / max);
    imgY = -travel * progress;
    img.style.transform = 'translate3d(-50%,' + imgY.toFixed(1) + 'px,0)';
  }
  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = [];
    for (var i = 0, n = Math.round(W * H / 9000); i < n; i++)
      stars.push({ x: Math.random() * W, y: Math.random() * H * .7, r: .3 + Math.random() * .8, p: Math.random() * 6.3, s: .5 + Math.random() * 1.2 });
    rays = [];
    for (var j = 0; j < 9; j++) rays.push({ a: -Math.PI / 2 + (j - 4) * .2 + (Math.random() - .5) * .08, w: .05 + Math.random() * .06, p: Math.random() * 6.3, s: .15 + Math.random() * .25 });
    place();
  }
  function draw(t) {
    cx.clearRect(0, 0, W, H);
    // the last stars, gone by about a third of the way down
    var sa = Math.max(0, 1 - progress * 3);
    if (sa > 0) for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      cx.globalAlpha = sa * (still ? .6 : .35 + .3 * Math.sin(t * .001 * s.s + s.p));
      cx.fillStyle = '#eef3ff'; cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 6.2832); cx.fill();
    }
    // the pillar's light on screen, and how strongly its rays show
    var sx = W / 2 + (SUN.x - .5) * img.offsetWidth, sy = imgY + SUN.y * img.offsetHeight;
    var near = Math.max(0, Math.min(1, 1.6 - (sy - H) / H)) * Math.max(0, Math.min(1, (progress - .35) / .4));
    if (near > 0) {
      var len = Math.max(W, H) * 1.3;
      cx.globalCompositeOperation = 'lighter';
      cx.filter = 'blur(' + Math.round(Math.min(W, H) * .025) + 'px)'; // soft, hazy beams
      for (var j = 0; j < rays.length; j++) {
        var r = rays[j], a = r.a + (still ? 0 : Math.sin(t * .00012 * r.s + r.p) * .05);
        var w = r.w * (still ? 1 : .8 + .2 * Math.sin(t * .0004 * r.s + r.p));
        var g = cx.createRadialGradient(sx, sy, 0, sx, sy, len);
        g.addColorStop(0, 'rgba(255,214,150,' + (.11 * near) + ')'); g.addColorStop(.5, 'rgba(255,190,130,' + (.035 * near) + ')'); g.addColorStop(1, 'rgba(255,180,120,0)');
        cx.globalAlpha = 1; cx.fillStyle = g;
        cx.beginPath(); cx.moveTo(sx, sy);
        cx.lineTo(sx + Math.cos(a - w) * len, sy + Math.sin(a - w) * len);
        cx.lineTo(sx + Math.cos(a + w) * len, sy + Math.sin(a + w) * len);
        cx.closePath(); cx.fill();
      }
      cx.filter = 'none';
      var glow = cx.createRadialGradient(sx, sy, 0, sx, sy, Math.min(W, H) * .55);
      glow.addColorStop(0, 'rgba(255,220,160,' + (.22 * near) + ')'); glow.addColorStop(1, 'rgba(255,200,140,0)');
      cx.fillStyle = glow; cx.fillRect(0, 0, W, H);
      cx.globalCompositeOperation = 'source-over';
    }
    cx.globalAlpha = 1;
  }
  function loop(t) { if (!document.hidden) draw(t); requestAnimationFrame(loop); }

  size();
  addEventListener('resize', size);
  addEventListener('scroll', function () { place(); if (still) draw(0); }, { passive: true });
  if (img.complete) place(); else img.addEventListener('load', function () { place(); if (still) draw(0); });
  if (still) draw(0); else requestAnimationFrame(loop);
})();
