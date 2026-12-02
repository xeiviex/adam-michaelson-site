/* Bison internal portal prototype, second design. The system does the work; this is where a person watches it and
   steps in when asked. Four places: Today, Inbox (the few things that need a person), Work (everything in progress)
   and Results. Each screen opens with the system's own line, typed in, then its content fades in beneath.
   Sample data in data.js; progress is kept in this browser. */
import { ME, NAV, TOTALS, CASES, FEED, STAGES, DEALS, DEAL, BIZ, QUARTER, KPIS, AUTO } from './data.js?v=2';
import { mountProto } from '/bison/proto.js?v=1';

const KEY = 'bison-internal-v2';
const Q = new URLSearchParams(location.search);
const $ = function (id) { return document.getElementById(id); };
const main = $('main'), nav = $('nav');
const reduced = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches; };
let S = fresh(), busy = false, typed = new Set(), timers = [], typeGen = 0, feedAt = 4;

/* ---------- state ---------- */
function fresh() { return { view: 'today', caseId: null, opt: null, decided: {}, filter: 'all', tab: 'activity', drill: null, tour: { work: 0, deal: 0, res: 0 } }; }
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.decided && s.tour) return s; } catch (e) { /* no storage */ } return fresh(); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }
const open = function () { return CASES.filter(function (c) { return S.decided[c.id] == null; }); };
const theCase = function () { return CASES.find(function (c) { return c.id === S.caseId; }); };

/* ---------- helpers ---------- */
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function later(fn, ms) { const t = setTimeout(fn, ms); timers.push(t); return t; }
const check = '<svg class="ck" viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10.5 8.500 14.500 15.500 6"/></svg>';
const SPARK = '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.900 5.600L19.500 10.500l-5.600 1.900L12 18l-1.900-5.600L4.500 10.500l5.600-1.900z"/></svg>';
const plural = function (n, one, many) { return n + ' ' + (n === 1 ? one : many); };
function typeInto(node, text, done) {
  const my = ++typeGen;
  if (reduced() || !text) { node.textContent = text; done(); return; }
  node.innerHTML = '<span class="ty"></span><span class="ty-rest" aria-hidden="true"></span>';
  const a = node.firstChild, b = node.lastChild; b.textContent = text; node.classList.add('typing');
  const total = Math.min(1500, Math.max(320, text.length * 13)), step = total / text.length; let i = 0;
  (function tick() {
    if (my !== typeGen || !node.isConnected) return;
    i = Math.min(text.length, i + Math.max(1, Math.ceil(9 / step)));
    a.textContent = text.slice(0, i); b.textContent = text.slice(i);
    if (i < text.length) return setTimeout(tick, Math.max(8, step));
    node.classList.remove('typing'); node.textContent = text; done();
  })();
}
function caseRow(c) {
  const d = S.decided[c.id] != null;
  return '<li><button class="row' + (d ? ' done' : '') + '" data-act="case" data-case="' + c.id + '"><span class="kind' + (d ? '' : ' attn') + '">' + (d ? check + 'Handled' : esc(c.kind)) + '</span><b>' + esc(c.title) + '</b><span class="sub">' + esc(c.biz) + (d ? ' · you chose “' + esc(c.options[S.decided[c.id]].label) + '”' : ' · waiting ' + c.wait) + '</span></button></li>';
}
function feedRows() { let out = ''; for (let i = 0; i < 5; i++) { const f = FEED[(feedAt - i + FEED.length * 9) % FEED.length]; out += '<li' + (i === 0 ? ' class="new"' : '') + '><span class="pulse"></span><b>' + esc(f[0]) + '</b><span>' + esc(f[1]) + '</span><time>' + (i === 0 ? 'now' : i + ' min') + '</time></li>'; } return out; }

/* ---------- views: each returns { say, block } ---------- */
const VIEW = {
  today: function () {
    const n = open().length;
    return { say: 'Good morning, ' + ME.first + '. I’m working ' + TOTALS.deals + ' deals. ' + (n ? plural(n, 'needs', 'need') + ' you; the rest are moving on their own.' : 'Nothing needs you right now.'),
      block: '<dl class="heads"><div><dt>Deals in progress</dt><dd>' + TOTALS.deals + '</dd></div><div><dt>Moving without a person</dt><dd>' + TOTALS.noTouch + '%</dd></div><div><dt>Application to offers, typical</dt><dd>' + TOTALS.minutes + ' min</dd></div></dl>' +
        '<section><h2>' + (n ? 'Needs you' : 'Nothing needs you') + '</h2>' + (n ? '<ul class="rows">' + open().map(caseRow).join('') + '</ul>' : '<p class="fine">I’ll bring you in when a customer asks for a person, a risk needs judgment, or a rule calls for a final check.</p>') + '</section>' +
        '<section><h2>Happening now</h2><ul class="feed" id="feed">' + feedRows() + '</ul></section>' };
  },
  inbox: function () {
    const o = open(), done = CASES.filter(function (c) { return S.decided[c.id] != null; });
    return { say: o.length ? plural(o.length, 'thing needs', 'things need') + ' a person. For each I’ll tell you why, what I’d do, and what happens next.' : 'Your inbox is clear. Everything is back with me.',
      block: (o.length ? '<ul class="rows">' + o.map(caseRow).join('') + '</ul>' : '') + (done.length ? '<section><h2>Handled today</h2><ul class="rows">' + done.map(caseRow).join('') + '</ul></section>' : '') };
  },
  case: function () {
    const c = theCase(), d = S.decided[c.id];
    if (d != null) return { say: 'Done. Here is what I did with your decision.', back: 'inbox',
      head: '<p class="kind">' + check + 'Handled</p><h1>' + esc(c.title) + '</h1><p class="fine">' + esc(c.biz) + ' · you chose “' + esc(c.options[d].label) + '”</p>',
      block: '<ul class="after">' + c.after.map(function (a) { return '<li>' + check + '<span>' + esc(a) + '</span></li>'; }).join('') + '</ul>' +
        '<div class="acts"><button class="btn pri" data-act="go" data-to="inbox">Back to inbox</button></div>' };
    return { say: c.summary, back: 'inbox',
      head: '<p class="kind attn">' + esc(c.kind) + '</p><h1>' + esc(c.title) + '</h1><p class="fine">' + esc(c.biz) + ' · waiting ' + c.wait + '</p>',
      block: '<div class="whybox"><b>Why this needs you</b><p>' + esc(c.why) + '</p></div>' +
        '<section><h2>What I’m going on</h2><dl class="facts">' + c.facts.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd><em>' + esc(f[2]) + '</em></div>'; }).join('') + '</dl></section>' +
        '<section><h2>Your decision</h2><div class="opts" role="radiogroup" aria-label="Your decision">' + c.options.map(function (o, i) {
          return '<button class="opt" role="radio" aria-checked="' + (S.opt === i) + '" data-act="opt" data-opt="' + i + '"><span class="radio"></span><span><b>' + esc(o.label) + '</b>' + (i === c.rec ? '<i class="rec">' + SPARK + 'What I’d do</i>' : '') + '<em>' + esc(o.then) + '</em></span></button>';
        }).join('') + '</div><div class="acts"><button class="btn pri" id="confirm" data-act="decide"' + (S.opt == null ? ' disabled' : '') + '>' + (S.opt == null ? 'Choose one to continue' : 'Confirm: ' + esc(c.options[S.opt].label)) + '</button></div></section>' };
  },
  work: function () {
    const all = DEALS.map(function (d) { return d.needs && S.decided[d.needs] != null ? Object.assign({}, d, { needs: null, now: 'Back with me after your decision', age: 'now' }) : d; });
    const f = S.filter, list = all.filter(function (d) { return f === 'all' || (f === 'slow' ? d.slow : f === 'you' ? d.needs : d.stage === f); });
    const chip = function (id, label) { return '<button class="chip" data-act="filter" data-filter="' + id + '" aria-pressed="' + (f === id) + '">' + label + '</button>'; };
    return { say: 'Here is everything in progress. Each line says what I’m doing now and what comes next. ' + plural(DEALS.filter(function (d) { return d.slow; }).length, 'deal is', 'deals are') + ' slower than normal.',
      block: '<div class="chips" role="group" aria-label="Filter">' + chip('all', 'All') + STAGES.map(function (s) { return chip(s, s); }).join('') + chip('slow', 'Slower than normal') + chip('you', 'Needs you') + '</div>' +
        '<ul class="deals">' + (list.length ? list.map(function (d) {
          return '<li><button class="deal" data-act="deal" data-deal="' + d.id + '"><span class="d1"><b>' + esc(d.biz) + '</b><em>' + d.what + ' · ' + d.amount + '</em></span><span class="d2"><i class="stage">' + d.stage + '</i>' + (d.needs ? '<i class="kind attn">Needs you</i>' : d.slow ? '<i class="kind slow">Slow</i>' : '') + '</span>' +
            '<span class="d3"><span><u>Now</u>' + esc(d.now) + '</span><span><u>Next</u>' + esc(d.next) + '</span></span><time>' + d.age + (d.slow ? '<em>' + d.slow + '</em>' : '') + '</time></button></li>';
        }).join('') : '<li class="none">Nothing here.</li>') + '</ul><p class="fine">Showing ' + list.length + ' of ' + TOTALS.deals + '. This prototype follows Red Mesa Well Services.</p>' };
  },
  deal: function () {
    const sc = BIZ.score, max = Math.max.apply(null, sc.factors.map(function (f) { return Math.abs(f[1]); }));
    const tab = function (id, label) { return '<button role="tab" data-act="tab" data-tab="' + id + '" aria-selected="' + (S.tab === id) + '">' + label + '</button>'; };
    const steps = DEAL.steps.concat(S.decided.person != null ? [['10:14', 'You: ' + CASES[0].options[S.decided.person].label.toLowerCase(), 'Then handed back to the system', 'done']] : []);
    return { say: S.tab === 'activity' ? DEAL.summary : BIZ.summary, back: 'work', key: 'deal-' + S.tab,
      head: '<h1>' + DEAL.biz + '</h1><p class="fine">' + DEAL.line + '</p>',
      block: '<div class="tabs" role="tablist">' + tab('activity', 'Activity') + tab('business', 'Business') + '</div>' +
        (S.tab === 'activity' ? '<ol class="steps">' + steps.map(function (s) { const mine = s[3] === 'you' && S.decided.person == null; return '<li class="' + (s[3] ? 'you' : '') + '"><time>' + s[0] + '</time><div><b>' + esc(s[1]) + '</b>' + (s[2] ? '<span>' + esc(s[2]) + '</span>' : '') + '</div><i>' + (mine ? 'Needs you' : s[3] ? 'You' : 'System') + '</i></li>'; }).join('') + '</ol>' +
            (S.decided.person == null ? '<div class="acts"><button class="btn pri" data-act="case" data-case="person">Open in inbox</button></div>' : '') :
          '<section><h2>What we know, and where it came from</h2><dl class="facts wide">' + BIZ.values.map(function (v) { return '<div><dt>' + esc(v[0]) + '</dt><dd>' + esc(v[1]) + '</dd><em>' + esc(v[2]) + ' · ' + v[3] + '</em></div>'; }).join('') + '</dl></section>' +
          '<section><h2>How the score of ' + sc.value + ' was built</h2><p class="fine">Starts at ' + sc.base + ' and adds or removes points for each signal.</p><ul class="factors">' + sc.factors.map(function (f) { return '<li><div><span>' + esc(f[0]) + '</span><b class="' + (f[1] < 0 ? 'neg' : '') + '">' + (f[1] > 0 ? '+' : '−') + Math.abs(f[1]) + '</b></div><div class="bar ' + (f[1] < 0 ? 'neg' : '') + '"><i style="width:' + Math.abs(f[1]) / max * 100 + '%"></i></div><em>' + esc(f[2]) + '</em></li>'; }).join('') + '</ul></section>') };
  },
  results: function () {
    const pct = Math.round((1 - AUTO.touched / AUTO.deals) * 100), top = Math.max.apply(null, AUTO.why.map(function (w) { return w.n; }));
    return { say: 'This quarter I took ' + pct + '% of deals from application to offers without anyone at Bison touching them. Five of the six targets are ahead; offer coverage is two points short.',
      block: '<section><h2>' + QUARTER + ' against target</h2><div class="kpis">' + KPIS.map(function (k) { return '<div class="kpi"><p>' + k.name + '</p><b>' + k.value + '</b><div class="bar"><i style="width:' + Math.min(100, Math.round(k.ratio * 100 / 1.2)) + '%"></i><u></u></div><em class="' + (k.ratio >= 1 ? 'good' : '') + '">' + (k.ratio >= 1 ? 'Ahead' : 'Just short') + ' · target ' + k.target + '</em></div>'; }).join('') + '</div></section>' +
        '<section><h2>How much needed a person</h2><div class="auto"><div class="autobig"><b>' + pct + '%</b><span>of ' + AUTO.deals + ' deals needed no one</span></div><ul class="why">' + AUTO.why.map(function (w, i) {
          return '<li><button data-act="drill" data-drill="' + i + '" aria-expanded="' + (S.drill === i) + '"><span>' + esc(w.name) + '</span><b>' + w.n + '</b><div class="bar"><i style="width:' + w.n / top * 100 + '%"></i></div></button>' + (S.drill === i ? '<ul class="drill">' + w.deals.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '<li class="more">and ' + (w.n - w.deals.length) + ' more</li></ul>' : '') + '</li>';
        }).join('') + '</ul></div><p class="fine">' + AUTO.touched + ' deals were brought to a person. Open a reason to see which.</p></section>' };
  }
};

/* ---------- render ---------- */
function render(keep) {
  typeGen++; timers.forEach(clearTimeout); timers = [];
  const at = S.view === 'case' ? 'inbox' : S.view === 'deal' ? 'work' : S.view, n = open().length;
  nav.innerHTML = NAV.map(function (x) { return '<li><button data-nav="' + x.id + '" data-act="go" data-to="' + x.id + '"' + (x.id === at ? ' aria-current="page"' : '') + '>' + x.name + (x.id === 'inbox' && n ? '<i>' + n + '</i>' : '') + '</button></li>'; }).join('');
  const v = VIEW[S.view](), key = v.key || S.view + (S.view === 'case' ? '-' + S.caseId + (S.decided[S.caseId] != null ? '-done' : '') : ''), first = !typed.has(key);
  main.dataset.view = S.view;
  main.innerHTML = (v.back ? '<button class="back" data-act="go" data-to="' + v.back + '">‹ ' + NAV.find(function (x) { return x.id === v.back; }).name + '</button>' : '') +
    (v.head ? '<div class="head">' + v.head + '</div>' : '') + '<div class="say">' + SPARK + '<p id="say"></p></div><div class="block' + (first ? ' hold' : '') + '" id="block">' + v.block + '</div>';
  const say = $('say'), block = $('block');
  if (!first) { say.textContent = v.say; busy = false; }
  else { busy = true; typed.add(key); later(function () { typeInto(say, v.say, function () { block.classList.remove('hold'); later(function () { busy = false; }, 380); }); }, 160); }
  if (!keep) window.scrollTo(0, 0);
  if (S.view === 'today') later(tickFeed, 2600);
}
/* On Today the work keeps arriving while you look. */
function tickFeed() {
  const f = $('feed'); if (!f || S.view !== 'today') return;
  feedAt += 1; f.innerHTML = feedRows(); later(tickFeed, 2600);
}
function go(view) { S.view = view; save(); render(); }

/* ---------- actions ---------- */
const ACTS = {
  go: function (d) { if (d.to === 'inbox' || d.to === 'work') { S.caseId = null; S.opt = null; } go(d.to); },
  case: function (d) { S.caseId = d.case; S.opt = null; go('case'); },
  opt: function (d) { S.opt = +d.opt; save(); render(true); },
  decide: function (d, el) {
    if (S.opt == null) return;
    busy = true; el.classList.add('chosen');
    later(function () { S.decided[S.caseId] = S.opt; S.opt = null; save(); render(); }, reduced() ? 0 : 520);
  },
  filter: function (d) { S.filter = d.filter; save(); render(true); },
  deal: function (d) { if (d.deal !== DEAL.id) return toast('This prototype follows Red Mesa Well Services. Open that one.'); S.tab = 'activity'; go('deal'); },
  tab: function (d) { S.tab = d.tab; save(); render(true); },
  drill: function (d) { S.drill = S.drill === +d.drill ? null : +d.drill; save(); render(true); }
};
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('show'); }, 3400); }
document.addEventListener('click', function (ev) {
  const b = ev.target.closest('[data-act]');
  if (!b || b.disabled) return;
  ACTS[b.dataset.act](b.dataset, b);
});

/* ---------- auto-play: the one thing a person would do next ---------- */
function nextStep() {
  if (busy) return { wait: 150 };
  const t = S.tour, D = S.decided;
  const handle = function (id) {
    if (D[id] != null) return { tap: '#block [data-to=inbox]', read: 6000 };
    if (S.opt == null) return { tap: '[data-opt="' + CASES.find(function (c) { return c.id === id; }).rec + '"]', read: 9000 };
    return { tap: '#confirm', read: 2400 };
  };
  if (S.view === 'today') return D.person == null ? { tap: '[data-case=person]', read: 8500 } : { tap: '[data-nav=inbox]', read: 2500 };
  if (S.view === 'case') return handle(S.caseId);
  if (S.view === 'inbox') return D.person == null ? { tap: '[data-case=person]', read: 3000 } : D.milestone == null ? { tap: '[data-case=milestone]', read: 3600 } : { tap: '[data-nav=work]', read: 3600 };
  if (S.view === 'work') {
    const bump = function () { t.work += 1; save(); };
    if (t.work === 0) return { tap: '[data-filter=slow]', read: 6000, after: bump };
    if (t.work === 1) return { tap: '[data-filter=all]', read: 4200, after: bump };
    return { tap: '[data-deal=redmesa]', read: 2200 };
  }
  if (S.view === 'deal') return S.tab === 'activity' ? { tap: '[data-tab=business]', read: 9000 } : { tap: '[data-nav=results]', read: 8000 };
  if (S.view === 'results' && S.drill == null) return { tap: '[data-drill="0"]', read: 8000 };
  return { end: true, read: 5500 };
}

$('me').innerHTML = '<span>' + ME.name + '</span><span class="av" aria-hidden="true">' + ME.initials + '</span>';
const startAt = Q.get('view');
if (VIEW[startAt] && startAt !== 'case') { S = fresh(); S.view = startAt; } else if (Q.get('auto') === '0') S = load();
if (S.view === 'case' && !theCase()) S.view = 'inbox';
render();
mountProto({
  intro: 'A walkthrough of the Bison internal portal, where the system does the work and a person steps in only when asked.',
  jumps: NAV.map(function (x) { return { id: x.id, label: x.name }; }),
  jump: function (id) { S = fresh(); typed = new Set(); S.view = id; save(); render(); },
  restart: function () { S = fresh(); typed = new Set(); busy = false; save(); render(); },
  next: nextStep,
  end: { title: 'That’s the end of the walkthrough', body: 'You have seen the system run every deal, and a person step in twice: once because a customer asked, once for a final check before a large funding.' }
});
