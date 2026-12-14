// /me/faith — the concentric circles.
// Plays the rings in one at a time from the core outward. While it plays, only the current circle's label shows,
// beside the rings (its title types out, then its sentence and link), and it fades out as the next one comes in.
// "Show all", a click on a ring, or tabbing to a link stops it and shows the full list. Hover links ring and title.
(function () {
  var root = document.getElementById('circles');
  if (!root) return;
  var ringSvg = root.querySelector('.rings svg');
  var rings = [].slice.call(ringSvg.querySelectorAll('.ring')).sort(function (a, b) { return a.dataset.i - b.dataset.i; });
  var items = [].slice.call(root.querySelectorAll('.beliefs li'));
  var leaders = root.querySelector('.leaders');
  var skip = root.querySelector('.skip');
  var NS = 'http://www.w3.org/2000/svg';
  var groups = [];
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // scroll reveal for the page head (me.js is not loaded on this page)
  [].forEach.call(document.querySelectorAll('.rv'), function (el) { el.classList.add('in'); });

  // ---- leader lines: from a point on each ring out to the middle of its title
  items.forEach(function () {
    var g = document.createElementNS(NS, 'g');
    var p = document.createElementNS(NS, 'path'); p.setAttribute('pathLength', '1');
    var d = document.createElementNS(NS, 'circle'); d.setAttribute('r', '3');
    g.appendChild(p); g.appendChild(d); leaders.appendChild(g); groups.push(g);
  });
  function layout() {
    var box = root.getBoundingClientRect(), s = ringSvg.getBoundingClientRect();
    if (!s.width) return;
    var k = s.width / 600, cx = s.left - box.left + s.width / 2, cy = s.top - box.top + s.height / 2;
    items.forEach(function (li, i) {
      var h = li.querySelector('h2').getBoundingClientRect();
      var ty = h.top - box.top + h.height / 2;
      var left = h.left + h.width / 2 < s.left + s.width / 2; // title sits to the left of the rings
      var tx = left ? h.right - box.left + 14 : h.left - box.left - 14;
      var r = +rings[i].getAttribute('r') * k;
      // leave the ring on the side facing the title, so the lines fan out
      var a = Math.atan2(ty - cy, tx - cx);
      var ax = cx + r * Math.cos(a), ay = cy + r * Math.sin(a);
      var ex = left ? Math.min(ax - 8, tx + 40) : Math.max(ax + 8, tx - 40);
      groups[i].firstChild.setAttribute('d', 'M' + ax.toFixed(1) + ' ' + ay.toFixed(1) + ' L' + ex.toFixed(1) + ' ' + ty.toFixed(1) + ' L' + tx.toFixed(1) + ' ' + ty.toFixed(1));
      groups[i].lastChild.setAttribute('cx', ax.toFixed(1)); groups[i].lastChild.setAttribute('cy', ay.toFixed(1));
    });
  }
  layout();
  window.addEventListener('resize', layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);

  // ---- hover and focus: a title lights its ring, and a ring lights its title
  function hot(i) {
    items.forEach(function (li, n) { li.classList.toggle('hot', n === i); });
    rings.forEach(function (r, n) { r.classList.toggle('hot', n === i); });
    groups.forEach(function (g, n) { g.classList.toggle('hot', n === i); });
    // each circle's picture shows with it. Behind the circles it fades out again; the banner keeps the last one.
    [].forEach.call(document.querySelectorAll('.pics'), function (box) {
      if (i < 0 && box.hasAttribute('data-keep')) return;
      [].forEach.call(box.querySelectorAll('img'), function (im) { im.classList.toggle('on', +im.dataset.i === i); });
    });
  }
  items.forEach(function (li, i) {
    li.addEventListener('mouseenter', function () { if (!playing) hot(i); });
    li.addEventListener('mouseleave', function () { if (!playing) hot(-1); });
    li.addEventListener('focusin', function () { if (!playing) hot(i); });
    li.addEventListener('focusout', function () { if (!playing) hot(-1); });
  });
  rings.forEach(function (r, i) {
    r.addEventListener('mouseenter', function () { if (!playing) hot(i); });
    r.addEventListener('mouseleave', function () { if (!playing) hot(-1); });
    r.addEventListener('click', function () {
      if (!stopped) return showAll();
      hot(i);
      if (window.matchMedia('(max-width: 820px)').matches) items[i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      else items[i].querySelector('.more').focus();
    });
  });

  // ---- the sequence
  var playing = false, timers = [];
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function type(i, done) {
    var t = items[i].querySelector('.t'), full = t.textContent, n = 0;
    t.innerHTML = '<span class="done"></span><span class="rest"></span>';
    var a = t.firstChild, b = t.lastChild; b.textContent = full; t.classList.add('typing');
    (function step() {
      n++; a.textContent = full.slice(0, n); b.textContent = full.slice(n);
      if (n < full.length) later(step, 42); else { t.classList.remove('typing'); done(); }
    })();
  }
  function settle() { items.forEach(function (li) { var t = li.querySelector('.t'); t.textContent = t.textContent; t.classList.remove('typing'); }); }
  // All five are showing. Unless the reader has stopped it, hold, fade out, and play again.
  var stopped = false;
  function finish() {
    timers.forEach(clearTimeout); timers = []; playing = false;
    settle();
    items.forEach(function (li) { li.classList.add('on', 'read'); });
    rings.forEach(function (r) { r.classList.add('on'); });
    groups.forEach(function (g) { g.classList.add('on'); });
    hot(-1);
    if (stopped) { skip.hidden = true; current(-1); root.classList.remove('seq'); layout(); hot(-1); }
    else later(again, 7000);
  }
  function showAll() { stopped = true; finish(); }
  function again() {
    // someone is reading or about to click: wait
    if (root.querySelector('.beliefs li:hover, .ring:hover') || root.contains(document.activeElement)) return later(again, 3000);
    root.classList.add('fade');
    later(function () {
      current(-1);
      items.forEach(function (li) { li.classList.remove('on', 'read'); });
      rings.forEach(function (r) { r.classList.remove('on'); });
      groups.forEach(function (g) { g.classList.remove('on'); });
      playing = true;
      later(function () { root.classList.remove('fade'); play(0); }, 700);
    }, 1000);
  }
  function current(i) {
    items.forEach(function (li, n) { li.classList.toggle('cur', n === i); });
    groups.forEach(function (g, n) { g.classList.toggle('cur', n === i); });
  }
  function play(i) {
    if (i >= items.length) return finish();
    hot(i); current(i); layout();
    rings[i].classList.add('on');
    later(function () { groups[i].classList.add('on'); }, 500);
    later(function () {
      items[i].classList.add('on');
      type(i, function () {
        items[i].classList.add('read');
        var words = items[i].querySelector('p').textContent.split(/\s+/).length;
        later(function () { play(i + 1); }, 1400 + words * 130); // time to read the sentence
      });
    }, 950);
  }
  if (reduce) return;
  root.classList.add('seq'); layout();
  playing = true; skip.hidden = false;
  skip.addEventListener('click', showAll);
  root.querySelector('.beliefs').addEventListener('focusin', function () { if (!stopped) showAll(); });
  later(function () { play(0); }, 1500); // the page title fades in first
})();
