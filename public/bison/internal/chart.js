/* Charts the system can draw under an answer. One block, several kinds:
     bar     horizontal bars: compare named things (the default)
     column  vertical bars: compare a few things, or a short run of periods
     line    change over time
     pie     parts of a whole
     donut   parts of a whole, with the total in the middle
   A block is { type: 'chart', kind, title, bars: [{ label, value, show }] }. Values are printed whole. */
export const KINDS = ['bar', 'column', 'line', 'pie', 'donut'];
/* Parts of a whole are told apart by colour, in a fixed order, and always by a label beside the colour. */
const HUES = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
const esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
const whole = function (n) { return Math.round(n).toLocaleString('en-US'); };

/* Each part's share of the whole, as a whole-number percent. */
export function shares(values) {
  const sum = values.reduce(function (a, v) { return a + v; }, 0);
  return values.map(function (v) { return sum ? Math.round(v / sum * 100) : 0; });
}

function parts(bars, donut) {
  let list = bars.filter(function (x) { return x.value > 0; });
  if (list.length > HUES.length) { const rest = list.slice(HUES.length - 1), v = rest.reduce(function (a, x) { return a + x.value; }, 0); list = list.slice(0, HUES.length - 1).concat([{ label: 'Other', value: v, show: whole(v) }]); }
  const sum = list.reduce(function (a, x) { return a + x.value; }, 0), pct = shares(list.map(function (x) { return x.value; }));
  const R = 80, r = donut ? 48 : 0, pt = function (a, d) { return (100 + d * Math.sin(a)).toFixed(2) + ' ' + (100 - d * Math.cos(a)).toFixed(2); };
  let at = 0;
  const arcs = list.map(function (x, i) {
    const a0 = at, a1 = at + x.value / sum * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0; at = a1;
    const tip = '<title>' + esc(x.label) + ': ' + esc(x.show) + ' (' + pct[i] + '%)</title>';
    if (list.length === 1) return '<circle cx="100" cy="100" r="' + (R + r) / 2 + '" fill="none" stroke="' + HUES[i] + '" stroke-width="' + (R - r) + '">' + tip + '</circle>';
    return '<path d="M' + pt(a0, R) + ' A' + R + ' ' + R + ' 0 ' + big + ' 1 ' + pt(a1, R) + (r ? ' L' + pt(a1, r) + ' A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + pt(a0, r) : ' L100 100') + ' Z" fill="' + HUES[i] + '">' + tip + '</path>';
  }).join('');
  return '<div class="pie"><svg viewBox="0 0 200 200" role="img" aria-label="' + (donut ? 'Donut' : 'Pie') + ' chart">' + arcs + (donut ? '<text x="100" y="98" class="pt">' + whole(sum) + '</text><text x="100" y="116" class="ps">total</text>' : '') + '</svg>' +
    '<ul class="legend">' + list.map(function (x, i) { return '<li><i style="background:' + HUES[i] + '"></i><span>' + esc(x.label) + '</span><b>' + esc(x.show) + '</b><em>' + pct[i] + '%</em></li>'; }).join('') + '</ul></div>';
}

function columns(bars) {
  const mx = Math.max.apply(null, bars.map(function (x) { return x.value; }).concat([1]));
  return '<ul class="cols" style="--n:' + bars.length + '">' + bars.map(function (x) { return '<li title="' + esc(x.label) + ': ' + esc(x.show) + '"><b>' + esc(x.show) + '</b><div><i style="height:' + Math.max(1, x.value / mx * 100) + '%"></i></div><span>' + esc(x.label) + '</span></li>'; }).join('') + '</ul>';
}

function line(bars) {
  const W = 640, H = 220, L = 16, T = 28, B = 30, n = bars.length, mx = Math.max.apply(null, bars.map(function (x) { return x.value; }).concat([1]));
  const X = function (i) { return n === 1 ? W / 2 : L + i * (W - L * 2) / (n - 1); }, Y = function (v) { return T + (1 - v / mx) * (H - T - B); };
  const pts = bars.map(function (x, i) { return X(i).toFixed(1) + ',' + Y(x.value).toFixed(1); }).join(' '), every = Math.ceil(n / 8);
  return '<div class="linec"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Line chart"><line x1="' + L + '" x2="' + (W - L) + '" y1="' + (H - B) + '" y2="' + (H - B) + '" class="ax"/>' +
    '<polyline points="' + pts + '" class="ln"/>' + bars.map(function (x, i) {
      const lab = i % every === 0 || i === n - 1, anchor = i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle', tx = i === 0 ? X(i) - 6 : i === n - 1 ? X(i) + 6 : X(i);
      return '<g><title>' + esc(x.label) + ': ' + esc(x.show) + '</title><circle cx="' + X(i).toFixed(1) + '" cy="' + Y(x.value).toFixed(1) + '" r="12" fill="transparent"/><circle cx="' + X(i).toFixed(1) + '" cy="' + Y(x.value).toFixed(1) + '" r="4" class="dot"/>' +
        (lab ? '<text x="' + tx.toFixed(1) + '" y="' + (Y(x.value) - 10).toFixed(1) + '" text-anchor="' + anchor + '" class="lv">' + esc(x.show) + '</text><text x="' + tx.toFixed(1) + '" y="' + (H - 10) + '" text-anchor="' + anchor + '" class="lx">' + esc(x.label) + '</text>' : '') + '</g>';
    }).join('') + '</svg></div>';
}

export function chartHtml(b) {
  const bars = b.bars || [], k = KINDS.includes(b.kind) ? b.kind : 'bar';
  if (!bars.length) return '<p class="fine" style="padding:16px">Nothing to chart.</p>';
  if (k === 'pie' || k === 'donut') return parts(bars, k === 'donut');
  if (k === 'column') return columns(bars);
  if (k === 'line') return line(bars);
  const mx = Math.max.apply(null, bars.map(function (x) { return x.value; }).concat([1]));
  return '<ul class="hbars">' + bars.map(function (x) { return '<li><span>' + esc(x.label) + '</span><div class="bar"><i style="width:' + x.value / mx * 100 + '%"></i></div><b>' + esc(x.show) + '</b></li>'; }).join('') + '</ul>';
}
