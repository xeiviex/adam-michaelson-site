// /me/faith/core: the night sky behind the page.
// The Milky Way panorama travels from its top to its bottom as the page scrolls top to bottom,
// and a canvas draws crisp stars over it that twinkle, drift a little with the scroll, and now and then a shooting star.
(function () {
  var box = document.querySelector('.skybg');
  if (!box) return;
  var img = box.querySelector('img'), cv = box.querySelector('canvas'), cx = cv.getContext('2d');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W, H, dpr, stars = [], shoot = null, nextShoot = 0;

  function place() {
    var travel = Math.max(0, img.offsetHeight - innerHeight);
    var max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    img.style.transform = 'translate3d(-50%,' + (-travel * Math.min(1, scrollY / max)).toFixed(1) + 'px,0)';
  }
  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(W * H / 3600);
    stars = [];
    for (var i = 0; i < n; i++) {
      var big = Math.random() < .06;
      stars.push({ x: Math.random() * W, y: Math.random() * H, r: big ? .9 + Math.random() * .9 : .25 + Math.random() * .6,
        a: big ? .7 : .25 + Math.random() * .45, s: .4 + Math.random() * 1.6, p: Math.random() * 6.3,
        d: .02 + Math.random() * .08, warm: Math.random() < .25 });
    }
    place();
  }
  function draw(t) {
    cx.clearRect(0, 0, W, H);
    var off = scrollY;
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var y = ((s.y - off * s.d) % H + H) % H;
      var a = still ? s.a : s.a * (.55 + .45 * Math.sin(t * .001 * s.s + s.p));
      cx.globalAlpha = a;
      cx.fillStyle = s.warm ? '#ffe9b0' : '#e8f0ff';
      cx.beginPath(); cx.arc(s.x, y, s.r, 0, 6.2832); cx.fill();
      if (s.r > 1.1) { cx.globalAlpha = a * .25; cx.beginPath(); cx.arc(s.x, y, s.r * 3, 0, 6.2832); cx.fill(); }
    }
    if (!still) {
      if (!shoot && t > nextShoot) shoot = { x: Math.random() * W * .8 + W * .1, y: Math.random() * H * .4, vx: -(3 + Math.random() * 3), vy: 1.4 + Math.random() * 1.2, life: 0 };
      if (shoot) {
        shoot.life++; shoot.x += shoot.vx; shoot.y += shoot.vy;
        var g = cx.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * 14, shoot.y - shoot.vy * 14);
        var fade = Math.max(0, 1 - shoot.life / 60);
        g.addColorStop(0, 'rgba(255,245,210,' + fade + ')'); g.addColorStop(1, 'rgba(255,245,210,0)');
        cx.globalAlpha = 1; cx.strokeStyle = g; cx.lineWidth = 1.4;
        cx.beginPath(); cx.moveTo(shoot.x, shoot.y); cx.lineTo(shoot.x - shoot.vx * 14, shoot.y - shoot.vy * 14); cx.stroke();
        if (shoot.life > 60) { shoot = null; nextShoot = t + 7000 + Math.random() * 9000; }
      }
    }
    cx.globalAlpha = 1;
  }
  function loop(t) { if (!document.hidden) draw(t); requestAnimationFrame(loop); }

  size();
  addEventListener('resize', size);
  addEventListener('scroll', function () { place(); if (still) draw(0); }, { passive: true });
  if (img.complete) place(); else img.addEventListener('load', place);
  nextShoot = 4000;
  if (still) draw(0); else requestAnimationFrame(loop);
})();
