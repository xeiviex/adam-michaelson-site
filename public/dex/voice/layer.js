/* Contextual layer host (spec 5.4 / Group C). One native <dialog data-vo="layer">.
   Opening keeps the underlying task untouched: values, scroll and focused field are preserved and restored.
   The Liv dock is moved inside as the last row and moved back on close. Chart numbers always come from the caller (tool results), never from here. */
const TK = (e, p) => { try { window.DexAnalytics && window.DexAnalytics.track(e, p); } catch (_) {} };
let dlg = null, saved = null, dockHome = null, dockMarker = null;
const NS = 'http://www.w3.org/2000/svg';
const $ = (s, r = document) => r.querySelector(s);
const mk = (tag, attrs = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'text') n.textContent = v; else n.setAttribute(k, v); } kids.forEach((k) => k && n.append(k)); return n; };
const svg = (tag, attrs = {}) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); return n; };

export function isOpen() { return !!(dlg && dlg.open); }

/* rows: [{label, value (string, shown as is), n (number or null)}], kind: 'bars' draws a bar chart from n; null n shows "No data", never zero. */
export function openLayer({ title, summary, rows = [], kind = 'list', note, backLabel = 'Back', content = 'info', extra = null, total = null, noData = 'No data' }) {
  closeLayer(true);
  TK('layer_open', { layer_id: String(kind || 'list') });
  const stream = $('#stream'), dock = $('.dock');
  saved = { scroll: stream ? stream.scrollTop : 0, focus: document.activeElement, dock };
  dlg = mk('dialog', { 'data-vo': 'layer', 'aria-labelledby': 'vo-layer-title' });
  const h = mk('h2', { 'data-vo': 'layer-title', id: 'vo-layer-title', text: title });
  const x = mk('button', { type: 'button', 'data-vo': 'layer-close', 'aria-label': backLabel });
  const body = mk('div', { 'data-vo': 'layer-body', tabindex: '0' });
  if (total) body.append(mk('p', { class: 'vo-total' }, mk('span', { class: 'vo-label', text: total.label }), document.createTextNode(' '), mk('strong', { class: 'vo-value', text: total.value })));
  if (summary) body.append(mk('p', { text: summary }));
  if (extra) body.append(extra);
  const real = rows.filter((r) => typeof r.n === 'number');
  if (kind === 'bars' && real.length) body.append(barChart(rows, summary || title, noData));
  if (rows.length) {
    const ul = mk('ul', { class: 'vo-rows' });
    rows.forEach((r) => ul.append(mk('li', {}, mk('span', { class: 'vo-label', text: r.label }), document.createTextNode(' '), mk('b', { class: 'vo-value', text: r.value != null && r.value !== '' ? String(r.value) : noData }))));
    body.append(ul);
  }
  if (note) body.append(mk('p', { class: 'vo-delta', text: note }));
  dlg.append(h, x, body);
  if (dock) { dockHome = dock.parentNode; dockMarker = document.createComment('vo-dock-home'); dockHome.insertBefore(dockMarker, dock); dlg.append(dock); }
  document.body.append(dlg);
  x.addEventListener('click', () => closeLayer());
  const mine = dlg;
  dlg.addEventListener('close', () => { if (dlg === mine) restore(); else mine.remove(); }); // an old layer's async close must never remove its replacement
  dlg.showModal();
  x.focus({ preventScroll: true });
  document.body.dataset.layer = content;
  return { ok: true };
}

function barChart(rows, label, noData) {
  const vals = rows.map((r) => (typeof r.n === 'number' ? r.n : null));
  const max = Math.max(1, ...vals.filter((v) => v != null));
  const W = 320, H = 140, gap = 10, bw = (W - gap * (rows.length + 1)) / rows.length;
  const s = svg('svg', { class: 'vo-chart', viewBox: `0 0 ${W} ${H + 34}`, role: 'img', 'aria-label': label + '. ' + rows.map((r) => r.label + ': ' + (typeof r.n === 'number' ? r.value : noData)).join('; ') });
  s.append(svg('line', { class: 'vo-axis', x1: 0, x2: W, y1: H, y2: H }));
  rows.forEach((r, i) => {
    const x = gap + i * (bw + gap);
    if (typeof r.n === 'number') {
      const hh = Math.max(r.n > 0 ? 2 : 0, (r.n / max) * (H - 24));
      s.append(svg('rect', { class: 'vo-bar', x, y: H - hh, width: bw, height: hh, rx: 4 }));
      const v = svg('text', { class: 'vo-value', x: x + bw / 2, y: Math.max(14, H - hh - 6), 'text-anchor': 'middle' }); v.textContent = r.value; s.append(v);
    }
    const t = svg('text', { class: 'vo-label', x: x + bw / 2, y: H + 20, 'text-anchor': 'middle' }); t.textContent = r.label; s.append(t);
  });
  return s;
}

function restore() {
  const d = dlg; dlg = null;
  if (saved && saved.dock && dockMarker && dockMarker.parentNode) { dockMarker.parentNode.insertBefore(saved.dock, dockMarker); dockMarker.remove(); }
  if (d) d.remove();
  document.body.dataset.layer = 'none';
  document.dispatchEvent(new CustomEvent('vo:layer-closed'));
  const stream = $('#stream'); if (stream && saved) stream.scrollTop = saved.scroll;
  try { if (saved && saved.focus && saved.focus.isConnected) saved.focus.focus({ preventScroll: true }); } catch (_) {}
  saved = null; dockMarker = null;
}

export function closeLayer(silent) {
  if (dlg && dlg.open) { TK('layer_close', { layer_id: 'layer' }); dlg.close(); return { ok: true }; }
  if (dlg) restore();
  return { ok: !silent ? false : true, note: 'No layer was open.' };
}
