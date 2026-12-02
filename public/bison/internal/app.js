/* Bison internal portal prototype, second design. The system does the work; this is where a person watches it and
   steps in when asked. Four places: Today, Inbox (the few things that need a person), Work (everything in progress)
   and Results. Each screen opens with the system's own line, typed in, then its content fades in beneath.
   Sample data in data.js; progress is kept in this browser. */
import { chartHtml } from './chart.js?v=1';
import { TABS, sayFor, tabHtml, acctHtml, txRows } from './record.js?v=1';
import { ME, NAV, TOTALS, CASES, FEED, STAGES, DEALS, DEAL, BIZ, QUARTER, KPIS, AUTO, FUNNEL, AT, LIVE, LIVE_TEAM, FIN, DOCS, DOC_TYPES } from './data.js?v=6';
import { ask as askAgent } from './agent.js?v=2';
import { mountProto } from '/bison/proto.js?v=1';

const KEY = 'bison-internal-v2';
const Q = new URLSearchParams(location.search);
const $ = function (id) { return document.getElementById(id); };
const main = $('main'), nav = $('nav');
const reduced = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches; };
let S = fresh(), busy = false, typed = new Set(), timers = [], typeGen = 0, feedAt = 4, scripted = false, liveGen = 0;
const liveAt = {}; // which line each live business is on, kept while the page is open

/* ---------- state ---------- */
/* threads: one conversation per place in the portal, each remembering whether it was left open.
   talk: the portal-wide conversation started from the ask bar. restate: what the system says at the top of a
   screen it was asked to take you to. */
function fresh() { return { view: 'today', caseId: null, opt: null, decided: {}, filter: 'all', tab: 'activity', drill: null, dealId: 'redmesa', exp: null, threads: {}, reminders: [], docs: null, talk: { on: false, msgs: [] }, restate: {}, tour: { today: 0, work: 0, ask: 0, act: 0 } }; }
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.decided && s.tour && s.threads && s.talk && s.dealId) { s.reminders = s.reminders || []; return s; } } catch (e) { /* no storage */ } return fresh(); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }
const open = function () { return CASES.filter(function (c) { return S.decided[c.id] == null; }); };
const theCase = function () { return CASES.find(function (c) { return c.id === S.caseId; }); };
const ctx = function () { return S.view === 'case' ? 'case-' + S.caseId : S.view === 'deal' ? (S.dealId === 'redmesa' ? 'deal' : 'deal-' + S.dealId) : S.view; };
const thread = function () { const k = ctx(); if (!S.threads[k]) S.threads[k] = { open: false, msgs: [] }; return S.threads[k]; };

/* ---------- helpers ---------- */
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function later(fn, ms) { const t = setTimeout(fn, ms); timers.push(t); return t; }
const check = '<svg class="ck" viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10.5 8.500 14.500 15.500 6"/></svg>';
const XI = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg>';
const ARROW = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 16V4M5 9l5-5 5 5"/></svg>';
/* the reply mark: a line that comes down from the top and turns left */
const REPLY = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15 3v6a3 3 0 0 1-3 3H4M8 8l-4 4 4 4"/></svg>';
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
/* A case in a list reads as a task: a ring to tick, what to do, whose it is, how long it has waited. The ring and
   the tag carry the colour reserved for that kind of case. */
function caseRow(c) {
  const d = S.decided[c.id] != null;
  return '<li><button class="task tone-' + c.tone + (d ? ' done' : '') + '" data-act="case" data-case="' + c.id + '"><span class="tk">' + (d ? check : '') + '</span>' +
    '<span class="tb"><b>' + esc(c.title) + '</b><span class="sub"><i class="tag">' + esc(c.kind) + '</i>' + esc(c.biz) + (d ? ' · you chose “' + esc(c.options[S.decided[c.id]].label) + '”' : '') + '</span></span>' +
    (d ? '<span class="tw">Done</span>' : '<span class="tw">waiting ' + c.wait + '</span><span class="tgo">Review ›</span>') + '</button></li>';
}
/* A reminder the person asked for sits at the bottom of the same list, in black: it is theirs, not a case. */
let newRem = -1;
function remRow(r, i) {
  const fresh1 = i === newRem; if (fresh1) newRem = -1;
  return '<li' + (fresh1 ? ' class="arrive"' : '') + '><button class="task tone-black' + (r.done ? ' done' : '') + '" data-act="remdone" data-rem="' + i + '"><span class="tk">' + (r.done ? check : '') + '</span>' +
    '<span class="tb"><b>Follow up with ' + esc(r.biz) + '</b><span class="sub"><i class="tag">Reminder</i>You asked for this</span></span>' +
    (r.done ? '<span class="tw">Done</span>' : '<span class="tw">' + esc(r.when) + '</span><span class="tgo">Mark done</span>') + '</button></li>';
}
/* Open reminders sit under the open cases; finished ones move to the handled list. */
function remRows(done) { return S.reminders.map(function (r, i) { return !!r.done === !!done ? remRow(r, i) : ''; }).join(''); }
function remOpen() { return S.reminders.filter(function (r) { return !r.done; }).length; }
function feedRows() { let out = ''; for (let i = 0; i < 5; i++) { const f = FEED[(feedAt - i + FEED.length * 9) % FEED.length]; out += '<li' + (i === 0 ? ' class="new"' : '') + '><span class="pulse"></span><b>' + esc(f[0]) + '</b><span>' + esc(f[1]) + '</span><time>' + (i === 0 ? 'now' : i + ' min') + '</time></li>'; } return out; }

/* ---------- live activity ---------- */
/* Who is active on a business this minute, if anyone. Red Mesa changes hands once its request has been picked up. */
function liveOf(id) { return id === 'redmesa' && S.decided.person != null ? LIVE_TEAM[S.decided.person] || LIVE_TEAM[0] : LIVE[id] || null; }
/* The journey as a line of stages, with a marker where this business stands. Shown wherever a business is. */
function funnel(id) {
  const at = AT[id], live = !!liveOf(id);
  return '<ol class="funnel' + (live ? ' live' : '') + '" aria-label="Stage ' + (at + 1) + ' of ' + FUNNEL.length + ': ' + FUNNEL[at] + '">' + FUNNEL.map(function (f, i) { return '<li class="' + (i < at ? 'done' : i === at ? 'cur' : '') + '"><span>' + (i < at ? check : '') + '</span><b>' + f + '</b></li>'; }).join('') + '</ol>';
}
/* The few lines before the current one, then the current one, for the detailed view of what is happening. */
function paintLog(id) {
  const el = $('log-' + id), L = liveOf(id); if (!el || !L) return;
  const i = liveAt[id] || 0, n = L.lines.length, rows = [];
  for (let k = Math.min(3, n - 1); k >= 1; k--) rows.push('<li><time>' + k * 9 + 's ago</time><span>' + esc(L.lines[(i - k + n * 4) % n]) + '</span></li>');
  el.innerHTML = rows.join('') + '<li class="cur"><time>now</time><span>' + esc(L.lines[i]) + '</span></li>';
}
/* Type what is happening into every live row on screen, one line after another, for as long as the screen is up. */
function startLive() {
  const my = ++liveGen;
  main.querySelectorAll('[data-live]').forEach(function (el, order) {
    const id = el.dataset.live, L = liveOf(id); if (!L) return;
    if (liveAt[id] == null) liveAt[id] = 0;
    const line = function () {
      if (my !== liveGen || !el.isConnected) return;
      const text = L.lines[liveAt[id]]; paintLog(id);
      if (el.classList.contains('alog')) return setTimeout(next, 3600 + order * 350);
      if (reduced()) { el.textContent = text; return setTimeout(next, 3600); }
      let c = 0; el.textContent = ''; el.classList.add('typing');
      (function tick() { if (my !== liveGen || !el.isConnected) return; c += 1; el.textContent = text.slice(0, c); if (c < text.length) return setTimeout(tick, 26); el.classList.remove('typing'); setTimeout(next, 2600 + order * 350); })();
    };
    const next = function () { if (my !== liveGen) return; liveAt[id] = (liveAt[id] + 1) % L.lines.length; line(); };
    setTimeout(line, 250 + order * 420);
  });
}
function livePanel(id) {
  const L = liveOf(id);
  return L ? '<section class="livebox"><div class="lh"><span class="ldot"></span><b>Live</b><span>' + esc(L.who) + '</span></div><ul class="alog" id="log-' + id + '" data-live="' + id + '"></ul></section>' : '';
}

/* ---------- views: each returns { say, block } ---------- */
const VIEW = {
  today: function () {
    const n = open().length;
    return { say: 'Good morning, ' + ME.first + '. I’m working ' + TOTALS.deals + ' deals. ' + (n ? plural(n, 'needs', 'need') + ' you; the rest are moving on their own.' : 'Nothing needs you right now.'),
      block: '<dl class="heads"><div><dt>Deals in progress</dt><dd>' + TOTALS.deals + '</dd></div><div><dt>Moving without a person</dt><dd>' + TOTALS.noTouch + '%</dd></div><div><dt>Application to offers, typical</dt><dd>' + TOTALS.minutes + ' min</dd></div></dl>' +
        '<section><h2>' + (n ? 'Needs you' : 'Nothing needs you') + '</h2>' + (n || remOpen() ? '<ul class="rows">' + open().map(caseRow).join('') + remRows(false) + '</ul>' : '<p class="fine">I’ll bring you in when a customer asks for a person, a risk needs judgment, or a rule calls for a final check.</p>') + '</section>' +
        '<section><div class="h2row"><h2>Happening now</h2><button class="more" data-act="go" data-to="activity">All activity ›</button></div><ul class="feed" id="feed">' + feedRows() + '</ul></section>' };
  },
  inbox: function () {
    const o = open(), done = CASES.filter(function (c) { return S.decided[c.id] != null; });
    return { say: o.length ? plural(o.length, 'thing needs', 'things need') + ' a person. For each I’ll tell you why, what I’d do, and what happens next.' : 'Your inbox is clear. Everything is back with me.',
      block: (o.length || remOpen() ? '<ul class="rows">' + o.map(caseRow).join('') + remRows(false) + '</ul>' : '') + (done.length || remOpen() < S.reminders.length ? '<section><h2>Handled today</h2><ul class="rows">' + done.map(caseRow).join('') + remRows(true) + '</ul></section>' : '') };
  },
  case: function () {
    const c = theCase(), d = S.decided[c.id];
    const done = d != null, afterList = function () { return '<ul class="after">' + c.options[d].after.map(function (a) { return '<li>' + check + '<span>' + esc(a) + '</span></li>'; }).join('') + '</ul>'; };
    /* Once decided, the same screen stays as a record: what the case was, what was chosen, what the system did. */
    return { say: done ? 'You chose “' + c.options[d].label + '”. Here is the case as it stood, and what I did after.' : c.summary, back: 'inbox',
      head: (done ? '<p class="kind">' + check + 'Handled</p>' : '<p class="kind attn tone-' + c.tone + '">' + esc(c.kind) + '</p>') + '<h1>' + esc(c.title) + '</h1><p class="fine">' + esc(c.biz) + (done ? '' : ' · waiting ' + c.wait) + '</p>',
      block: (done ? '<section><h2>What I did</h2>' + afterList() + '</section><section><h2>Summary</h2><p class="sum">' + esc(c.summary) + '</p></section>' : '') +
        '<div class="whybox tone-' + c.tone + '"><b>Why this ' + (done ? 'needed' : 'needs') + ' you</b><p>' + esc(c.why) + '</p></div>' +
        '<section><h2>' + (done ? 'What I went on' : 'What I’m going on') + '</h2><dl class="facts">' + c.facts.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd><em>' + esc(f[2]) + '</em></div>'; }).join('') + '</dl></section>' +
        '<section><h2>Your decision</h2><div class="opts' + (done ? ' locked' : '') + '" role="radiogroup" aria-label="Your decision">' + c.options.map(function (o, i) {
          return '<button class="opt" role="radio" aria-checked="' + ((done ? d : S.opt) === i) + '"' + (done ? ' disabled' : ' data-act="opt" data-opt="' + i + '"') + '><span class="radio"></span><span><b>' + esc(o.label) + '</b>' + (i === c.rec ? '<i class="rec">' + SPARK + 'What I’d do</i>' : '') + '<em>' + esc(o.then) + '</em></span></button>';
        }).join('') + '</div><div class="acts">' + (done ? '<button class="btn pri" data-act="go" data-to="inbox">Back to inbox</button>' : '<button class="btn pri" id="confirm" data-act="decide"' + (S.opt == null ? ' disabled' : '') + '>' + (S.opt == null ? 'Choose one to continue' : 'Confirm: ' + esc(c.options[S.opt].label)) + '</button>') + '</div></section>' };
  },
  activity: function () {
    const rows = DEALS.slice().sort(function (a, b) { return (liveOf(b.id) ? 1 : 0) - (liveOf(a.id) ? 1 : 0); }), n = rows.filter(function (d) { return liveOf(d.id); }).length;
    return { say: n + ' businesses are active right now. Open any business to see what it is doing and where it stands.',
      block: '<ul class="acts-list">' + rows.map(function (d) {
        const L = liveOf(d.id), on = S.exp === d.id;
        return '<li class="act' + (L ? ' live' : '') + (on ? ' open' : '') + '"><div class="arow"><span class="ldot"></span><span class="a1"><b>' + esc(d.biz) + '</b><em>' + d.what + ' · ' + d.amount + '</em></span>' +
          '<span class="a2">' + (L ? '<i class="by">' + L.by + '</i>' + (on ? '' : '<span class="now">' + esc(L.lines[liveAt[d.id] || 0]) + '</span>') : '<span class="was">' + esc(d.now) + '</span>') + '</span>' +
          '<span class="a3">' + (L ? '<i class="livetag">Live</i>' : d.age) + '</span><button class="xbtn caret" data-act="exp" data-exp="' + d.id + '" aria-expanded="' + on + '" aria-label="' + (on ? 'Hide details' : 'Show details') + ' for ' + esc(d.biz) + '"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7.5l5 5 5-5"/></svg></button></div>' +
          (on ? '<div class="anest">' + funnel(d.id) + '<section><h3>' + (L ? 'Right now' : 'Last activity') + '</h3>' + (L ? '<p class="fine">' + esc(L.who) + '</p><ul class="alog" id="log-' + d.id + '" data-live="' + d.id + '"></ul>' : '<ul class="alog"><li class="cur"><time>' + d.age + '</time><span>' + esc(d.now) + '</span></li><li><time>next</time><span>' + esc(d.next) + '</span></li></ul>') + '</section>' +
            '<div class="acts"><button class="btn pri" data-act="dive" data-dive="' + d.id + '">Dive in</button></div></div>' : '') + '</li>';
      }).join('') + '</ul><p class="fine">Showing ' + rows.length + ' of ' + TOTALS.deals + ' businesses.</p>' };
  },
  work: function () {
    const all = DEALS.map(function (d) { return d.needs && S.decided[d.needs] != null ? Object.assign({}, d, { needs: null, now: 'Back with me after your decision', age: 'now' }) : d; });
    const f = S.filter, list = all.filter(function (d) { return f === 'all' || (f === 'slow' ? d.slow : f === 'you' ? d.needs : d.stage === f); });
    const chip = function (id, label) { return '<button class="chip" data-act="filter" data-filter="' + id + '" aria-pressed="' + (f === id) + '">' + label + '</button>'; };
    return { say: 'Here is everything in progress. Each line says what I’m doing now and what comes next. ' + plural(DEALS.filter(function (d) { return d.slow; }).length, 'deal is', 'deals are') + ' slower than normal.',
      block: '<div class="chips" role="group" aria-label="Filter">' + chip('all', 'All') + STAGES.map(function (s) { return chip(s, s); }).join('') + chip('slow', 'Slower than normal') + chip('you', 'Needs you') + '</div>' +
        '<ul class="deals">' + (list.length ? list.map(function (d) {
          return '<li><button class="deal" data-act="deal" data-deal="' + d.id + '"><span class="d1"><b>' + esc(d.biz) + '</b><em>' + d.what + ' · ' + d.amount + '</em></span><span class="d2"><i class="stage">' + d.stage + '</i>' + (d.needs ? '<i class="kind attn tone-' + CASES.find(function (c) { return c.id === d.needs; }).tone + '">Needs you</i>' : d.slow ? '<i class="kind slow">Slow</i>' : '') + '</span>' +
            '<span class="d3"><span><u>Now</u>' + esc(d.now) + '</span><span><u>Next</u>' + esc(d.next) + '</span></span><time>' + d.age + (d.slow ? '<em>' + d.slow + '</em>' : '') + '</time></button></li>';
        }).join('') : '<li class="none">Nothing here.</li>') + '</ul><p class="fine">Showing ' + list.length + ' of ' + TOTALS.deals + '. This prototype follows Red Mesa Well Services.</p>' };
  },
  /* One business in full. The journey and where it stands are always at the top; if something is happening this
     minute, that comes first in the content. */
  deal: function () {
    const d = DEALS.find(function (x) { return x.id === S.dealId; }) || DEALS[0], id = d.id, full = id === DEAL.id, L = liveOf(id);
    const head = '<h1>' + esc(d.biz) + '</h1><p class="fine">' + (full ? DEAL.line : d.what + ' · ' + d.amount + ' · ' + d.stage) + '</p>' + funnel(id);
    if (!full) return { back: 'work', key: 'deal-' + id, head: head,
      say: L ? esc(L.who) + ' is active on ' + d.biz + ' right now. It is at ' + FUNNEL[AT[id]].toLowerCase() + ', stage ' + (AT[id] + 1) + ' of ' + FUNNEL.length + '.' : d.biz + ' is at ' + FUNNEL[AT[id]].toLowerCase() + ', stage ' + (AT[id] + 1) + ' of ' + FUNNEL.length + '. ' + d.now + '.',
      block: livePanel(id) + '<section><h2>' + (L ? 'What comes next' : 'Latest') + '</h2><dl class="facts">' + (L ? '' : '<div><dt>Now</dt><dd>' + esc(d.now) + '</dd><em>' + d.age + (d.slow ? ' · ' + d.slow : '') + '</em></div>') + '<div><dt>Next</dt><dd>' + esc(d.next) + '</dd><em>The system will do this on its own</em></div></dl></section>' +
        (d.needs && S.decided[d.needs] == null ? '<div class="acts"><button class="btn pri" data-act="case" data-case="' + d.needs + '">Open in inbox</button></div>' : '') + '<p class="fine">This prototype holds the full record for Red Mesa Well Services only.</p>' };
    if (!TABS.some(function (t) { return t[0] === S.tab; })) S.tab = S.tab === 'business' ? 'details' : 'activity';
    const tab = function (t) { return '<button role="tab" data-act="tab" data-tab="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '">' + t[1] + '</button>'; };
    const steps = DEAL.steps.concat(S.decided.person != null ? [['10:14', 'You: ' + CASES[0].options[S.decided.person].label.toLowerCase(), 'Then handed back to the system', 'done']] : []);
    return { say: S.tab === 'activity' ? DEAL.summary : sayFor(S.tab, docs()), back: 'work', key: 'deal-' + S.tab, head: head,
      block: livePanel(id) + '<div class="tabs" role="tablist">' + TABS.map(tab).join('') + '</div><div id="tabBody">' +
        (S.tab === 'activity' ? '<ol class="steps">' + steps.map(function (s) { const mine = s[3] === 'you' && S.decided.person == null; return '<li class="' + (s[3] ? 'you' : '') + '"><time>' + s[0] + '</time><div><b>' + esc(s[1]) + '</b>' + (s[2] ? '<span>' + esc(s[2]) + '</span>' : '') + '</div><i>' + (mine ? 'Needs you' : s[3] ? 'You' : 'System') + '</i></li>'; }).join('') + '</ol>' +
            (S.decided.person == null ? '<div class="acts"><button class="btn pri" data-act="case" data-case="person">Open in inbox</button></div>' : '') : tabHtml(S.tab, docs())) + '</div>' };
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

/* ---------- conversation pieces ---------- */
function blockHtml(b, mi, bi, scope) {
  if (b.type === 'report') return '<figure class="rep"><figcaption><b>' + esc(b.title) + '</b><button class="mini" data-act="csv" data-scope="' + scope + '" data-m="' + mi + '" data-b="' + bi + '">Download CSV</button></figcaption><div class="scroll"><table><thead><tr>' + b.columns.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + b.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></figure>';
  if (b.type === 'chart') return '<figure class="rep"><figcaption><b>' + esc(b.title) + '</b></figcaption>' + chartHtml(b) + '</figure>';
  return '<figure class="rep set"><figcaption><b>' + esc(b.title) + '</b></figcaption><p class="chg"><span>' + esc(b.from) + '</span><i>→</i><b>' + esc(b.to) + '</b></p><p class="fine">' + esc(b.effect) + '</p>' + (b.applied ? '<p class="okline">' + check + 'Applied. New deals only.</p>' : '<div><button class="btn pri" data-act="apply" data-scope="' + scope + '" data-m="' + mi + '" data-b="' + bi + '">Apply change</button></div>') + '</figure>';
}
/* `fresh` marks the newest message so that it alone rises into place. */
function msgsHtml(msgs, scope, fresh, wait) {
  return msgs.map(function (m, i) {
    const cls = fresh && i === msgs.length - 1 ? ' new' : '';
    return m.who === 'u' ? '<div class="m u' + cls + '"><p>' + esc(m.text) + '</p></div>' :
      '<div class="m a' + cls + '">' + SPARK + '<div><p>' + esc(m.text) + '</p>' + (m.blocks || []).map(function (b, bi) { return blockHtml(b, i, bi, scope); }).join('') + '</div></div>';
  }).join('') + (wait ? '<div class="m a new think" role="status" aria-label="Thinking">' + SPARK + '<span class="dots"><i></i><i></i><i></i></span></div>' : '');
}
function paintTalk(fresh, wait) {
  if (S.talk.on) {
    const c = $('canvas'); if (!c) return; c.innerHTML = msgsHtml(S.talk.msgs, 'global', fresh, wait);
    /* each new request rises to the top of the canvas, so what came before scrolls up and out, and the answer has the page */
    const mine = c.querySelectorAll('.m.u'), lastMine = mine[mine.length - 1], m = S.talk.msgs[S.talk.msgs.length - 1];
    if (fresh && m && m.who === 'u' && lastMine) window.scrollTo({ top: Math.max(0, lastMine.getBoundingClientRect().top + window.scrollY - (window.innerWidth > 760 ? 92 : 168)), behavior: reduced() ? 'auto' : 'smooth' });
    return;
  }
  const l = $('threadLog'); if (!l) return;
  l.innerHTML = msgsHtml(thread().msgs, ctx(), fresh, wait);
  l.scrollTop = 1e6;

}
/* One line telling the agent what the person is looking at. */
function where() {
  const c = theCase();
  return S.talk.on ? 'The portal-wide conversation.' : S.view === 'case' && c ? 'The case "' + c.title + '" for ' + c.biz + (S.decided[c.id] != null ? ', already decided.' : ', waiting for a decision.') :
    S.view === 'deal' ? (DEALS.find(function (x) { return x.id === S.dealId; }) || DEALS[0]).biz + ', its record.' : S.view === 'activity' ? 'Live activity across all businesses.' : S.view === 'work' ? 'The list of deals in progress, filter: ' + S.filter + '.' : S.view === 'inbox' ? 'The inbox: ' + open().length + ' open.' : S.view === 'results' ? 'Results for ' + QUARTER + '.' : 'Today: ' + open().length + ' things need a person.';
}
/* Say something to the system, in this screen's thread or in the portal-wide conversation. */
function send(text, global) {
  text = String(text || '').trim(); if (!text || busy === 'talk') return;
  const offline = scripted || Q.get('mock') === '1'; scripted = false;
  if (global && !S.talk.on) { S.talk.on = true; render(); }
  const t = global ? S.talk : thread(), scope = global ? 'global' : ctx();
  if (!global && !t.open) { t.open = true; render(true); }
  t.msgs.push({ who: 'u', text: text }); save(); busy = 'talk'; paintTalk(true, false);
  const began = Date.now(), history = t.msgs.map(function (m) { return { role: m.who === 'u' ? 'user' : 'assistant', content: m.text }; });
  later(function () { paintTalk(false, true); }, 380);
  askAgent(scope, where(), history, offline).then(function (out) {
    setTimeout(function () {
      t.msgs.push({ who: 'a', text: out.say, blocks: out.blocks }); busy = false;
      if (out.remind) { S.reminders.push({ deal: out.remind.deal, biz: out.remind.biz, when: out.remind.when, done: false }); newRem = S.reminders.length - 1; const b = $('block'); if (b && !S.talk.on && (S.view === 'today' || S.view === 'inbox')) b.innerHTML = VIEW[S.view]().block; }
      if (out.go) return follow(out);
      save(); paintTalk(true, false);
    }, Math.max(0, 1300 - (Date.now() - began)));
  });
}
/* The system was asked for something that has a screen: go there, and say so at the top of it. */
function follow(out) {
  const g = out.go, view = g.view;
  S.talk.on = false; S.restate[view] = out.say; typed.delete(view); typed.delete('deal-activity'); TABS.forEach(function (t) { typed.delete('deal-' + t[0]); });
  if (view === 'work') S.filter = g.filter || 'all';
  if (view === 'case') { S.caseId = g.case; S.opt = null; typed.delete('case-' + g.case); }
  if (view === 'deal') { S.tab = g.tab || 'activity'; S.dealId = 'redmesa'; }
  S.view = view; save(); render();
}

/* ---------- render ---------- */
function render(keep) {
  typeGen++; timers.forEach(clearTimeout); timers = [];
  const at = S.talk.on ? null : S.view === 'case' ? 'inbox' : S.view === 'deal' ? 'work' : S.view, n = open().length;
  nav.innerHTML = NAV.map(function (x) { return '<li><button data-nav="' + x.id + '" data-act="go" data-to="' + x.id + '"' + (x.id === at ? ' aria-current="page"' : '') + '>' + x.name + (x.id === 'inbox' && n ? '<i>' + n + '</i>' : '') + '</button></li>'; }).join('');
  const back = $('askBack'); back.hidden = S.talk.on || !S.talk.msgs.length; back.textContent = 'Conversation · ' + S.talk.msgs.length;
  main.dataset.view = S.talk.on ? 'talk' : S.view;
  liveGen++;
  if (S.talk.on) { main.innerHTML = '<div class="canvas" id="canvas" aria-live="polite">' + msgsHtml(S.talk.msgs, 'global') + '</div>'; busy = false; if (!keep) window.scrollTo(0, 0); return; }
  const v = VIEW[S.view](), key = v.key || S.view + (S.view === 'case' ? '-' + S.caseId + (S.decided[S.caseId] != null ? '-done' : '') : ''), first = !typed.has(key);
  const t = thread(), line = S.restate[S.view] || v.say, count = t.msgs.length;
  main.innerHTML = (v.back ? '<button class="back" data-act="go" data-to="' + v.back + '">‹ ' + NAV.find(function (x) { return x.id === v.back; }).name + '</button>' : '') +
    (v.head ? '<div class="head">' + v.head + '</div>' : '') +
    /* The system's line and the thread under it are one piece: opened, the line gains a frame and the thread
       unrolls downward from it, over the screen's content. */
    '<div class="convo' + (t.open ? ' open' : '') + '" id="convo"><div class="say">' + SPARK + '<p><span id="say"></span>' +
        (t.open ? '' : '<button class="reply' + (first ? ' hold' : '') + '" id="replyBtn" data-act="thread">' + REPLY + (count ? 'Open thread <i>' + count + (count === 1 ? ' message' : ' messages') + '</i>' : 'Reply') + '</button>') + '</p></div>' +
      (t.open ? '<button class="xbtn" id="threadMin" data-act="thread" aria-label="Minimize">' + XI + '</button><div class="drop"><div class="tlog" id="threadLog" aria-live="polite"></div>' +
          '<form id="threadForm"><input id="threadInput" autocomplete="off" placeholder="Reply" aria-label="Your reply"><button type="submit" id="threadSend" aria-label="Send" disabled>' + ARROW + '</button></form></div>' : '') + '</div>' +
    '<div class="below' + (t.open ? ' talking' : '') + '">' +
      '<div class="block' + (first ? ' hold' : '') + '" id="block">' + v.block + '</div></div>';
  const say = $('say'), block = $('block');
  if (t.open) paintTalk(false, false);
  if (!first) { say.textContent = line; busy = false; }
  else {
    /* the content fades in while the line above it types, not after it */
    busy = true; typed.add(key);
    later(function () { block.classList.remove('hold'); typeInto(say, line, function () { if ($('replyBtn')) $('replyBtn').classList.remove('hold'); later(function () { busy = false; }, 380); }); }, 160);
  }
  if (!keep) window.scrollTo(0, 0);
  if (S.view === 'today') later(tickFeed, 2600);
  startLive();
}
/* On Today the work keeps arriving while you look. */
function tickFeed() {
  const f = $('feed'); if (!f || S.view !== 'today') return;
  feedAt += 1; f.innerHTML = feedRows(); later(tickFeed, 2600);
}
function go(view) { S.view = view; S.talk.on = false; delete S.restate[view]; save(); render(); }

/* ---------- actions ---------- */
const ACTS = {
  go: function (d) { if (d.to === 'inbox' || d.to === 'work') { S.caseId = null; S.opt = null; } go(d.to); },
  case: function (d) { S.caseId = d.case; S.opt = null; go('case'); },
  opt: function (d) { S.opt = +d.opt; save(); render(true); },
  decide: function (d, el) {
    if (S.opt == null) return;
    busy = true; el.classList.add('chosen');
    /* A finished task does not get a screen of its own: back to the inbox, with a note of what was done. */
    later(function () { const id = S.caseId; S.decided[id] = S.opt; S.opt = null; S.caseId = null; S.view = 'inbox'; save(); render(); showDone(id); }, reduced() ? 0 : 520);
  },
  donex: hideDone, doneclose: closeBox,
  acct: function (d) { tx = { id: d.acct, f: 'all', q: '' }; modal(acctHtml(acctOf(), 'all', ''), true); },
  txf: function (d) { tx.f = d.f; modal(acctHtml(acctOf(), tx.f, tx.q), true); },
  docview: function (d) {
    const x = docOf(d.doc); if (!x) return;
    modal('<p class="fine">' + esc(x.type) + ' · ' + esc(x.date) + ' · ' + esc(x.size) + '</p><h2 id="doneTitle">' + esc(x.name) + '</h2><p class="fine">' + esc(x.from) + '</p>' +
      '<div class="dpage" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><span>The file itself is not shown in this prototype</span></div>' +
      (x.read.length ? '<h3>What I read from it</h3><dl class="facts">' + x.read.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' : '<h3>What I read from it</h3><p class="fine">I’m still reading this one.</p>') +
      '<div class="acts"><button class="btn" data-act="docedit" data-doc="' + x.id + '">Edit</button><button class="btn pri" data-act="doneclose">Close</button></div>', true);
  },
  docedit: function (d) { const x = docOf(d.doc); if (x) docForm(x); },
  docdel: function (d) {
    const x = docOf(d.doc); if (!x) return;
    modal('<p class="fine">Delete document</p><h2 id="doneTitle">Delete “' + esc(x.name) + '”?</h2><p>The file is removed from this business. The facts I already read from it stay on the record, marked with this document as their source.</p>' +
      '<div class="acts"><button class="btn" data-act="doneclose">Keep it</button><button class="btn danger" data-act="docgone" data-doc="' + x.id + '">Delete</button></div>');
  },
  docgone: function (d) { const x = docOf(d.doc); closeBox(); setDocs(docs().filter(function (y) { return y.id !== d.doc; })); if (x) toast('Deleted ' + x.name); },
  docadd: function () { $('docFile').click(); },
  donemore: function (d) { openBox(d.case); },
  donecase: function (d) { closeBox(); S.caseId = d.case; S.opt = null; go('case'); },
  remdone: function (d) { const r = S.reminders[+d.rem]; if (!r) return; r.done = !r.done; save(); render(true); },
  filter: function (d) { S.filter = d.filter; if (S.restate.work) { delete S.restate.work; typed.delete('work'); } save(); render(true); },
  deal: function (d) { S.dealId = d.deal; S.tab = 'activity'; go('deal'); },
  exp: function (d) { S.exp = S.exp === d.exp ? null : d.exp; save(); render(true); },
  dive: function (d) { S.dealId = d.dive; S.tab = 'activity'; go('deal'); },
  /* switching tabs only swaps the tab's content and the selected tab; the head, the live panel and the tab row stay as they are */
  tab: function (d) {
    const body = $('tabBody'); S.tab = d.tab; save();
    if (!body) return render(true);
    const v = VIEW.deal(), tmp = document.createElement('div'); tmp.innerHTML = v.block;
    body.innerHTML = tmp.querySelector('#tabBody').innerHTML;
    main.querySelectorAll('[data-tab]').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === S.tab)); });
    typeGen++; typed.add(v.key); $('say').textContent = S.restate.deal || v.say; busy = false;
    if ($('replyBtn')) $('replyBtn').classList.remove('hold'); $('block').classList.remove('hold');
  },
  drill: function (d) { S.drill = S.drill === +d.drill ? null : +d.drill; save(); render(true); },
  thread: function () { const t = thread(); t.open = !t.open; save(); render(true); if (t.open && window.innerWidth > 760) $('threadInput').focus({ preventScroll: true }); },
  talkback: function () { S.talk.on = true; save(); render(); const mine = main.querySelectorAll('.m.u'); if (mine.length) window.scrollTo(0, Math.max(0, mine[mine.length - 1].getBoundingClientRect().top + window.scrollY - 92)); },
  apply: function (d) { const m = (d.scope === 'global' ? S.talk : S.threads[d.scope]).msgs[+d.m]; m.blocks[+d.b].applied = true; save(); paintTalk(false, false); toast('Rule updated for new deals'); },
  csv: function (d) {
    const b = (d.scope === 'global' ? S.talk : S.threads[d.scope]).msgs[+d.m].blocks[+d.b], q = function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; };
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([[b.columns].concat(b.rows).map(function (r) { return r.map(q).join(','); }).join('\n')], { type: 'text/csv' }));
    a.download = b.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.csv'; a.click(); toast('Downloaded ' + a.download);
  }
};
/* ---------- a task was finished: a note at the bottom right, and the fuller account behind it ---------- */
function hideDone() { const t = $('done'); clearTimeout(showDone.t); t.classList.remove('show'); setTimeout(function () { if (!t.classList.contains('show')) t.hidden = true; }, 260); }
function showDone(id) {
  const c = CASES.find(function (x) { return x.id === id; }), d = S.decided[id], t = $('done'); if (!c || d == null) return;
  t.innerHTML = '<span class="dk">' + check + '</span><div class="dt"><b>Done: ' + esc(c.title) + '</b><p>' + esc(c.biz) + ' · you chose “' + esc(c.options[d].label) + '”</p>' +
    '<button class="dmore" id="doneMore" data-act="donemore" data-case="' + id + '">See what I did</button></div><button class="xbtn" data-act="donex" aria-label="Dismiss">' + XI + '</button><i class="dbar"></i>';
  t.hidden = false; void t.offsetWidth; t.classList.add('show');
  const arm = function (ms) { clearTimeout(showDone.t); showDone.t = setTimeout(hideDone, ms); };
  t.onmouseenter = function () { clearTimeout(showDone.t); t.classList.add('held'); }; t.onmouseleave = function () { t.classList.remove('held'); arm(4000); };
  arm(10000);
}
function closeBox() { const b = $('doneBox'); b.hidden = true; b.innerHTML = ''; }
/* Any modal: a card over the screen, closed by its X, Escape, or a click outside. */
function modal(inner, wide) {
  const b = $('doneBox');
  b.innerHTML = '<div class="dcard' + (wide ? ' wide' : '') + '" role="dialog" aria-modal="true" aria-labelledby="doneTitle"><button class="xbtn" id="doneClose" data-act="doneclose" aria-label="Close">' + XI + '</button>' + inner + '</div>';
  b.hidden = false; $('doneClose').focus({ preventScroll: true });
}
/* ---------- the business record: bank transactions and documents ---------- */
const docs = function () { return S.docs || DOCS; }, docOf = function (id) { return docs().find(function (d) { return d.id === id; }); };
const setDocs = function (list) { S.docs = list; save(); render(true); };
let tx = { id: null, f: 'all', q: '' };
const acctOf = function () { return FIN.accounts.find(function (a) { return a.id === tx.id; }); };
function docForm(d) {
  modal('<p class="fine">Edit document</p><h2 id="doneTitle">' + esc(d.name) + '</h2><form id="docForm" data-doc="' + d.id + '" class="dform"><label>Name<input id="docName" value="' + esc(d.name) + '" autocomplete="off"></label>' +
    '<label>Kind<select id="docType">' + DOC_TYPES.map(function (t) { return '<option' + (t === d.type ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></label>' +
    '<div class="acts"><button type="button" class="btn" data-act="doneclose">Cancel</button><button type="submit" class="btn pri">Save</button></div></form>');
}
function openBox(id) {
  const c = CASES.find(function (x) { return x.id === id; }), d = S.decided[id], b = $('doneBox'); if (!c || d == null) return;
  hideDone();
  b.innerHTML = '<div class="dcard" role="dialog" aria-modal="true" aria-labelledby="doneTitle"><button class="xbtn" id="doneClose" data-act="doneclose" aria-label="Close">' + XI + '</button>' +
    '<p class="kind">' + check + 'Handled</p><h2 id="doneTitle">' + esc(c.title) + '</h2><p class="fine">' + esc(c.biz) + ' · you chose “' + esc(c.options[d].label) + '”</p>' +
    '<h3>What I did</h3><ul class="after">' + c.options[d].after.map(function (a) { return '<li>' + check + '<span>' + esc(a) + '</span></li>'; }).join('') + '</ul>' +
    '<div class="acts"><button class="btn" data-act="donecase" data-case="' + id + '">Task details</button><button class="btn pri" data-act="doneclose">Close</button></div></div>';
  b.hidden = false; $('doneClose').focus({ preventScroll: true });
}
document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !$('doneBox').hidden) closeBox(); });
$('doneBox').addEventListener('click', function (ev) { if (ev.target === ev.currentTarget) closeBox(); });
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('show'); }, 3400); }
document.addEventListener('click', function (ev) {
  const b = ev.target.closest('[data-act]');
  if (!b || b.disabled) return;
  ACTS[b.dataset.act](b.dataset, b);
});
document.addEventListener('submit', function (ev) {
  if (ev.target.id === 'docForm') { ev.preventDefault(); const id = ev.target.dataset.doc, name = $('docName').value.trim(), type = $('docType').value; closeBox(); if (name) { setDocs(docs().map(function (d) { return d.id === id ? Object.assign({}, d, { name: name, type: type }) : d; })); toast('Saved'); } return; }
  ev.preventDefault();
  if (ev.target.id === 'askForm') { const i = $('ask'), v = i.value; i.value = ''; $('askSend').disabled = true; hint(); send(v, true); }
  if (ev.target.id === 'threadForm') { const i = $('threadInput'), v = i.value; i.value = ''; $('threadSend').disabled = true; send(v, false); }
});
document.addEventListener('change', function (ev) {
  if (ev.target.id !== 'docFile' || !ev.target.files[0]) return;
  const f = ev.target.files[0], kb = f.size / 1024;
  setDocs([{ id: 'u' + Date.now(), name: f.name, type: 'Other', from: 'Uploaded by ' + ME.name, date: 'Today', size: kb >= 1024 ? (kb / 1024).toFixed(1) + ' MB' : Math.max(1, Math.round(kb)) + ' KB', read: [] }].concat(docs()));
  toast('Added ' + f.name + '. I’m reading it now.');
});
document.addEventListener('input', function (ev) {
  if (ev.target.id === 'txq') { tx.q = ev.target.value; $('txBody').innerHTML = txRows(acctOf(), tx.f, tx.q); }
  if (ev.target.id === 'ask') { $('askSend').disabled = !ev.target.value.trim(); hint(); }
  if (ev.target.id === 'threadInput') $('threadSend').disabled = !ev.target.value.trim();
});
function hint() { $('askHint').hidden = !!$('ask').value; }

/* ---------- auto-play: the one thing a person would do next ---------- */
const SAY = { reply: 'Remind me to follow up with Tejas Coil Services tomorrow', slow: 'Which deals are slower than normal?', report: 'Create a report of deals by stage', target: 'How are we doing against target this quarter?' };
function nextStep() {
  if (busy) return { wait: 150 };
  const t = S.tour, D = S.decided;
  /* type into the ask bar, then send; the canned answer is used so the walkthrough is the same every time */
  const askFor = function (text, n, read) { return $('ask').value === text ? { tap: '#askSend', read: 600, after: function () { t.ask = n; save(); } } : (scripted = true, { type: '#ask', text: text, read: read }); };
  if (S.talk.on) return t.ask === 2 ? askFor(SAY.target, 3, 9000) : { end: true, read: 6000 };
  const handle = function (id) {
    if (D[id] != null) return { tap: '[data-nav=inbox]', read: 5000 };
    if (S.opt == null) return { tap: '[data-opt="' + CASES.find(function (c) { return c.id === id; }).rec + '"]', read: 9000 };
    return { tap: '#confirm', read: 2400 };
  };
  /* primary flows first: handle the two tasks, watch activity, open the work list and a record, see results; asking and the reminder come last */
  if (t.ask === 1) return askFor(SAY.report, 2, 8000);
  if (S.view === 'today') {
    const bump = function () { t.today += 1; save(); }, th = thread();
    if (D.person == null) return { tap: '[data-case=person]', read: 7000 };
    if (t.today === 0) return th.open ? (scripted = true, $('threadInput').value === SAY.reply ? { tap: '#threadSend', read: 600, after: bump } : { type: '#threadInput', text: SAY.reply, read: 1200 }) : { tap: '#replyBtn', read: 5000 };
    if (t.today === 1) return th.open ? { tap: '#threadMin', read: 8000, after: bump } : { wait: 200 };
    return askFor(SAY.slow, 1, 3600);
  }
  if (S.view === 'activity') {
    if (t.act === 0) return { tap: '[data-exp=llano]', read: 8000, after: function () { t.act = 1; save(); } };
    return { tap: '[data-dive=llano]', read: 8000, after: function () { t.act = 2; save(); } };
  }
  if (S.view === 'case') return handle(S.caseId);
  if (S.view === 'inbox') return D.person == null ? { tap: '[data-case=person]', read: 3000 } : D.milestone == null ? { tap: '[data-case=milestone]', read: 5000 } : t.act < 2 ? { tap: '[data-nav=activity]', read: 5000 } : { tap: '[data-nav=work]', read: 3000 };
  if (S.view === 'work') {
    if (t.work === 0) return { tap: '[data-filter=all]', read: 7500, after: function () { t.work = 1; save(); } };
    return { tap: '[data-deal=redmesa]', read: 3200 };
  }
  if (S.view === 'deal' && S.dealId !== 'redmesa') return { tap: '[data-nav=work]', read: 8500 };
  /* walk the record's tabs once, opening one bank account on the way */
  if (S.view === 'deal' && !$('doneBox').hidden) return { tap: '#doneClose', read: 6500 };
  if (S.view === 'deal' && S.tab === 'financials' && !t.acct) return { tap: '[data-acct=op]', read: 6000, after: function () { t.acct = 1; save(); } };
  if (S.view === 'deal' && S.tab !== 'documents') { const at = TABS.findIndex(function (x) { return x[0] === S.tab; }); return { tap: '[data-tab=' + TABS[at + 1][0] + ']', read: at ? 6000 : 9000 }; }
  if (S.view === 'deal') return { tap: '[data-nav=results]', read: 6000 };
  if (S.view === 'results') return S.drill == null ? { tap: '[data-drill="0"]', read: 8000 } : t.ask >= 3 ? { end: true, read: 5500 } : { tap: '[data-nav=today]', read: 8000 };
  return { end: true, read: 5500 };
}

/* The content's right edge lines up with the right edge of the ask field, whatever the window width. */
function fit() {
  const r = document.documentElement;
  if (window.innerWidth <= 760) return r.style.removeProperty('--cw');
  const cs = getComputedStyle(main), left = main.getBoundingClientRect().left + parseFloat(cs.paddingLeft) + 36;
  r.style.setProperty('--cw', Math.max(320, Math.round($('askForm').getBoundingClientRect().right - left)) + 'px');
}
fit(); window.addEventListener('resize', fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

/* Each time the portal opens, the mark in the ask bar comes alive once: a reminder that you can ask or search here. */
$('askForm').classList.add('hello'); setTimeout(function () { $('askForm').classList.remove('hello'); }, 2600);
$('me').innerHTML = '<span>' + ME.name + '</span><span class="av" aria-hidden="true">' + ME.initials + '</span>';
const startAt = Q.get('view');
if (VIEW[startAt] && startAt !== 'case') { S = fresh(); S.view = startAt; } else if (Q.get('auto') === '0') S = load();
if (S.view === 'case' && !theCase()) S.view = 'inbox';
render();
mountProto({
  intro: 'A walkthrough of the Bison internal portal, where the system does the work and a person steps in only when asked.',
  jumps: NAV.map(function (x) { return { id: x.id, label: x.name }; }),
  jump: function (id) { hideDone(); closeBox(); S = fresh(); typed = new Set(); busy = false; S.view = id; save(); render(); },
  restart: function () { hideDone(); closeBox(); S = fresh(); typed = new Set(); busy = false; save(); render(); },
  next: nextStep,
  end: { title: 'That’s the end of the walkthrough', body: 'You have seen the system run every deal, a person step in twice, and the system answer in a thread, take you to a screen, and build a report when asked.' }
});
