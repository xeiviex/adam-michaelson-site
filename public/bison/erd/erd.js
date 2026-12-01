/* Draws /bison/erd/ from model.js: one card per table, grouped by domain, with relationship lines in two SVG layers
   (all links faint underneath the cards; the chosen table's links on top). */
import { DOMAINS, ENTITIES, DECISIONS, links } from './model.js?v=4';

const NS = 'http://www.w3.org/2000/svg';
const LINKS = links();
const byId = new Map(ENTITIES.map(function (e) { return [e.id, e]; }));
const canvas = document.getElementById('canvas');
const under = document.getElementById('under');
const over = document.getElementById('over');
let pinned = null;
let active = null;
let showAll = window.matchMedia('(min-width: 900px)').matches;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function typeCell(f) {
  const type = f[1];
  const targets = f[2] ? [].concat(f[2]) : [];
  const td = el('span', 'ft');
  if (type === 'pk') { td.append(el('b', 'tag pk', 'PK')); return td; }
  const label = { fk: 'FK', 'fk?': 'FK, optional', poly: 'one of', operand: 'operand', value: 'value' }[type];
  if (!label) { td.textContent = type; return td; }
  td.append(el('b', 'tag ' + (type === 'fk' || type === 'fk?' ? 'fk' : 'rf'), label));
  targets.forEach(function (t, i) {
    if (i) td.append(' ');
    const a = el('a', 'to', byId.get(t).name);
    a.href = '#e-' + t;
    td.append(a);
  });
  return td;
}

function card(e) {
  const c = el('article', 'card');
  c.id = 'e-' + e.id;
  c.dataset.id = e.id;
  c.tabIndex = 0;
  const h = el('header', 'ch');
  h.append(el('h3', '', e.name), el('code', '', e.id));
  c.append(h, el('p', 'cn', e.note));
  const ul = el('ul', 'fl');
  e.fields.forEach(function (f, i) {
    const li = el('li');
    li.dataset.i = i;
    li.append(el('span', 'fn', f[0]), typeCell(f));
    ul.append(li);
  });
  c.append(ul);
  return c;
}

function build() {
  for (const d of DOMAINS) {
    const list = ENTITIES.filter(function (e) { return e.domain === d.id; });
    const s = el('section', 'dom');
    s.dataset.dom = d.id;
    const h = el('div', 'dh');
    h.append(el('h2', '', d.name), el('span', 'dc', list.length + ' tables'), el('p', '', d.note));
    const g = el('div', 'grid');
    list.forEach(function (e) { g.append(card(e)); });
    s.append(h, g);
    canvas.append(s);
  }
  const ol = document.getElementById('decisions');
  DECISIONS.forEach(function (d) {
    const li = el('li');
    li.append(el('b', '', d[0]), el('span', '', d[1]));
    ol.append(li);
  });
  document.getElementById('count').textContent = ENTITIES.length + ' tables, ' + LINKS.length + ' relationships';
}

/* geometry, relative to the canvas */
function box(node, base) {
  const r = node.getBoundingClientRect();
  return { l: r.left - base.left, r: r.right - base.left, t: r.top - base.top, b: r.bottom - base.top, cx: (r.left + r.right) / 2 - base.left };
}

function path(d, cls) {
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', d);
  p.setAttribute('class', cls);
  return p;
}

function drawLink(svg, k, base, slot) {
  const fromCard = document.getElementById('e-' + k.from);
  const toCard = document.getElementById('e-' + k.to);
  const row = box(fromCard.querySelector('li[data-i="' + k.field + '"]'), base);
  const a = box(fromCard, base);
  const b = box(toCard.querySelector('.ch'), base);
  const tb = box(toCard, base);
  const sy = (row.t + row.b) / 2;
  const ty = b.t + 10 + (slot % 4) * 6;
  let sx, tx, sd, td; // sd/td: direction the line leaves each end (+1 right, -1 left)
  if (Math.abs(a.cx - tb.cx) < 40) { sx = a.r; tx = tb.r; sd = 1; td = 1; }
  else if (a.cx < tb.cx) { sx = a.r; tx = tb.l; sd = 1; td = -1; }
  else { sx = a.l; tx = tb.r; sd = -1; td = 1; }
  const k1 = sd === td ? 34 : Math.max(26, Math.abs(tx - sx) * 0.45);
  const cls = 'ln ' + k.kind + ' d-' + byId.get(k.from).domain;
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('class', cls);
  g.append(
    path('M' + sx + ' ' + sy + 'C' + (sx + sd * k1) + ' ' + sy + ',' + (tx + td * k1) + ' ' + ty + ',' + tx + ' ' + ty, 'w'),
    // crow's foot at the "many" end, a bar at the "one" end
    path('M' + (sx + sd * 9) + ' ' + sy + 'L' + sx + ' ' + (sy - 4.5) + 'M' + (sx + sd * 9) + ' ' + sy + 'L' + sx + ' ' + (sy + 4.5), 'm'),
    path('M' + (tx + td * 6) + ' ' + (ty - 4.5) + 'V' + (ty + 4.5), 'm')
  );
  svg.append(g);
}

function related(id) {
  const set = new Set([id]);
  LINKS.forEach(function (k) { if (k.from === id) set.add(k.to); if (k.to === id) set.add(k.from); });
  return set;
}

function draw() {
  const base = canvas.getBoundingClientRect();
  [under, over].forEach(function (s) {
    s.setAttribute('width', base.width);
    s.setAttribute('height', base.height);
    s.replaceChildren();
  });
  const slots = new Map();
  const next = function (to) { const n = slots.get(to) || 0; slots.set(to, n + 1); return n; };
  const seen = new Set();
  const focus = pinned || active;
  LINKS.forEach(function (k) {
    if (k.from === k.to) return;
    const key = k.from + '>' + k.to; // one line per pair of tables
    if (seen.has(key)) return;
    seen.add(key);
    const slot = next(k.to);
    const mine = focus && (k.from === focus || k.to === focus);
    if (mine) drawLink(over, k, base, slot);
    else if (showAll && !focus) drawLink(under, k, base, slot);
  });
  const rel = focus ? related(focus) : null;
  canvas.classList.toggle('focus', Boolean(focus));
  canvas.querySelectorAll('.card').forEach(function (c) {
    c.classList.toggle('on', Boolean(rel && rel.has(c.dataset.id)));
    c.classList.toggle('me', c.dataset.id === focus);
  });
}

function wire() {
  canvas.addEventListener('pointerover', function (ev) {
    if (ev.pointerType !== 'mouse') return;
    const c = ev.target.closest('.card');
    const id = c ? c.dataset.id : null;
    if (id !== active) { active = id; if (!pinned) draw(); }
  });
  canvas.addEventListener('pointerleave', function () { active = null; if (!pinned) draw(); });
  canvas.addEventListener('click', function (ev) {
    if (ev.target.closest('a')) return;
    const c = ev.target.closest('.card');
    pinned = c && pinned !== c.dataset.id ? c.dataset.id : null;
    draw();
  });
  canvas.addEventListener('keydown', function (ev) {
    const c = ev.target.closest('.card');
    if (c && ev.target === c && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); c.click(); }
    if (ev.key === 'Escape') { pinned = null; draw(); }
  });
  window.addEventListener('hashchange', function () {
    const id = location.hash.replace('#e-', '');
    if (byId.has(id)) { pinned = id; draw(); }
  });
  const all = document.getElementById('all');
  all.setAttribute('aria-pressed', String(showAll));
  all.addEventListener('click', function () {
    showAll = !showAll;
    all.setAttribute('aria-pressed', String(showAll));
    draw();
  });
  new ResizeObserver(draw).observe(canvas);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
}

build();
wire();
const start = location.hash.replace('#e-', '');
if (byId.has(start)) pinned = start;
draw();
