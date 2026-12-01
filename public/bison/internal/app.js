/* Bison internal portal prototype: what a loan specialist sees. Dashboard, leads, one business in full, the pipeline,
   one deal from policy check to offers, closing and servicing. Sample data from data.js; progress kept in this browser. */
import { ME, QUARTER, KPIS, FUNNEL, LEADS, SOURCES, BIZ, POLICIES, OFFERS_API, KEYED, BOARD, DEALS, CHOSEN, CLOSE_DOCS, LIVE, REQUESTS, TASKS, NAV } from './data.js?v=1';
import { mountProto } from '/bison/proto.js?v=1';

const KEY = 'bison-internal-v1';
const UW_NOTE = 'Strong invoicing and cash. Watch customer concentration.';
const Q = new URLSearchParams(location.search);
const main = document.getElementById('main'), nav = document.getElementById('nav');
let timers = [];
let S = fresh();

/* ---------- state ---------- */
function fresh() {
  return {
    view: 'dashboard', tab: 'overview', filter: 'All', leads: {},
    opp: { checked: false, rec: null, note: '', reviewed: false, submitted: false, api: false, rate: '', keyed: false, presented: false },
    closing: { docs: {}, funded: false }, sr: {}, renewal: false, log: [],
    tour: { leads: 0, biz: 0 }
  };
}
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.opp && s.closing && s.tour) return s; } catch (e) { /* storage unavailable */ }
  return fresh();
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }
/* Where the Red Mesa deal sits on the board: an index into BOARD. */
function oppCol() { const o = S.opp; return S.closing.funded ? 5 : o.presented ? 4 : (o.keyed || o.api) ? 3 : o.submitted ? 2 : o.checked ? 1 : 0; }
function preset(view) {
  S = fresh(); S.view = view;
  const done = function () { S.opp = { checked: true, rec: 'approve', note: UW_NOTE, reviewed: true, submitted: true, api: true, rate: KEYED.rate, keyed: true, presented: true }; };
  if (view === 'closing' || view === 'servicing') done();
  if (view === 'servicing') { CLOSE_DOCS.forEach(function (d) { S.closing.docs[d.id] = true; }); S.closing.funded = true; }
}

/* ---------- helpers ---------- */
const money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
const check = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10.5 8.5 14.5 15.5 6"/></svg>';
const cross = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg>';
function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
function log(text, who) { S.log.unshift(['Just now', text, who || ME.name]); }
function band(score) { return score >= 730 ? 'A' : score >= 690 ? 'B' : score >= 640 ? 'C' : 'D'; }
function kfmt(k, v) {
  return k.fmt === '$m' ? '$' + (v / 1e6).toFixed(1) + 'M' : k.fmt === '$k' ? '$' + Math.round(v / 1000) + 'K' : k.fmt === '%' ? v + '%' : k.fmt === '%1' ? v.toFixed(1) + '%' : k.fmt === 'x' ? v.toFixed(1) : v.toLocaleString('en-US');
}
function go(view, tab) {
  timers.forEach(clearTimeout); timers = [];
  S.view = view; if (tab) S.tab = tab;
  save(); render(); window.scrollTo(0, 0);
  const h = main.querySelector('h1'); if (h) h.focus({ preventScroll: true });
}
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('show'); }, 3600);
}
function table(head, rows, cls) {
  return '<div class="scroll"><table class="' + (cls || '') + '"><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
    rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
}
function bars() {
  const v = BIZ.invoiced, max = Math.max.apply(null, v), w = 26, gap = 10, H = 80;
  return '<svg class="bars" viewBox="0 -4 ' + (v.length * (w + gap) - gap) + ' ' + (H + 24) + '" role="img" aria-label="Monthly invoicing rose from $610,000 to $870,000 over twelve months">' +
    v.map(function (n, i) { const h = Math.round(n / max * H); return '<rect x="' + (i * (w + gap)) + '" y="' + (H - h) + '" width="' + w + '" height="' + h + '" rx="4"/><text x="' + (i * (w + gap) + w / 2) + '" y="' + (H + 16) + '">' + BIZ.months[i] + '</text>'; }).join('') + '</svg>';
}
function taskDone(id) {
  const o = S.opp, c = S.closing;
  return id === 't1' ? o.reviewed : id === 't2' ? o.keyed : id === 't3' ? CLOSE_DOCS.every(function (d) { return c.docs[d.id]; }) : id === 't4' ? !!S.sr.sr1042 : S.leads.tallgrass === 'Invited';
}

/* ---------- views ---------- */
const VIEWS = {
  dashboard: function () {
    const top = FUNNEL[0].n;
    return '<p class="eyebrow">' + QUARTER + ', week 9 of 13</p><h1 tabindex="-1">Good morning, ' + ME.first + '</h1>' +
      '<section class="kpis">' + KPIS.map(function (k) {
        const r = k.value / k.target, state = r >= 1 ? 'Ahead of target' : r >= 0.95 ? 'On pace' : 'Behind';
        return '<article class="card kpi"><h2>' + k.name + '</h2><p class="big">' + kfmt(k, k.value) + '</p>' +
          '<div class="bar" role="img" aria-label="' + Math.round(r * 100) + ' percent of target"><i style="width:' + Math.min(100, Math.round(r * 100)) + '%"></i></div>' +
          '<p class="fine"><b class="' + (r >= 0.95 ? 'up' : 'down') + '">' + state + '</b> · target ' + kfmt(k, k.target) + '</p></article>';
      }).join('') + '</section>' +
      '<div class="two"><section class="card"><h2>This quarter’s funnel</h2><ul class="funnel">' + FUNNEL.map(function (f, i) {
        return '<li><div class="fl"><span>' + f.name + '</span><b>' + f.n + '</b></div><div class="fb"><i style="width:' + Math.max(3, f.n / top * 100) + '%"></i></div>' +
          (i ? '<p class="fine">' + Math.round(f.n / FUNNEL[i - 1].n * 100) + '% of the step before</p>' : '') + '</li>';
      }).join('') + '</ul></section>' +
      '<section class="card"><h2>Your work</h2><ul class="tasks">' + TASKS.map(function (t) {
        const d = taskDone(t.id);
        return '<li class="' + (d ? 'done' : '') + '"><span class="tick">' + (d ? check : '') + '</span><span>' + t.text + '</span>' + (d ? '' : '<button class="link" data-act="go" data-to="' + t.go + '">Open</button>') + '</li>';
      }).join('') + '</ul></section></div>';
  },

  leads: function () {
    const rows = LEADS.filter(function (l) { return S.filter === 'All' || l.source === S.filter; });
    return '<p class="eyebrow">Leads</p><h1 tabindex="-1">Who to talk to next</h1>' +
      '<p class="lede">Ranked by Bison credit score. Businesses on the invoicing network are scored before they ever apply.</p>' +
      '<div class="chips" role="group" aria-label="Lead source">' + SOURCES.map(function (s) { return '<button class="chip" data-act="filter" data-filter="' + s + '" aria-pressed="' + (S.filter === s) + '">' + s + '</button>'; }).join('') + '</div>' +
      '<section class="card flush">' + table(['Business', 'Source', 'Invoiced, 12 months', 'Bison score', 'Likely need', 'Status', ''], rows.map(function (l) {
        const st = S.leads[l.id] || l.status;
        return ['<button class="link name" data-act="biz" data-lead="' + l.id + '">' + l.name + '</button><span class="sub">' + l.city + '</span>', l.source, money(l.invoiced),
          '<span class="score b' + band(l.score) + '">' + l.score + ' ' + band(l.score) + '</span>', l.need,
          '<span class="pill ' + (st === 'Not a fit' ? 'grey' : st === 'New' ? 'blue' : '') + '">' + st + '</span>' + (l.why ? '<span class="sub">' + l.why + '</span>' : ''),
          st === 'New' ? '<button class="btn sm" data-act="invite" data-lead="' + l.id + '">Invite to apply</button>' : ''];
      }), 'leads') + '</section>';
  },

  business: function () {
    const tabs = [['overview', 'What we know'], ['money', 'Invoices and bank'], ['credit', 'Credit and checks'], ['score', 'Score'], ['timeline', 'Timeline']];
    const sc = BIZ.score, maxPts = Math.max.apply(null, sc.factors.map(function (f) { return Math.abs(f[1]); }));
    const body = {
      overview: '<p class="fine">Every fact is stored with where it came from and when, so any decision can be traced back.</p>' +
        table(['Fact', 'Value', 'Source', 'Recorded'], BIZ.values.map(function (v) { return [v[0], '<b>' + v[1] + '</b>', v[2], v[3]]; })),
      money: '<div class="two"><div><h3>Invoiced each month, $ thousands</h3>' + bars() + '</div><div><h3>Bank accounts</h3><ul class="kv">' + BIZ.bank.map(function (b) { return '<li><span>' + b[0] + '</span><b>' + b[1] + '</b></li>'; }).join('') + '</ul></div></div>' +
        '<h3>Who pays them</h3>' + table(['Customer', 'Share of invoices', 'Average days to pay'], BIZ.payers.map(function (p) { return [p[0], p[1] + '%', p[2]]; })),
      credit: '<h3>Credit accounts</h3>' + table(['Account', 'Balance', 'Status'], BIZ.tradelines.map(function (t) { return [t[0], t[1], '<span class="ok">' + check + t[2] + '</span>']; })) +
        '<h3>Public records</h3>' + table(['Record', 'Status'], BIZ.records) +
        '<h3>Verification and fraud checks</h3><ul class="kv">' + BIZ.checks.map(function (c) { return '<li><span>' + c[0] + '</span><b class="ok">' + check + c[1] + '</b></li>'; }).join('') + '</ul>',
      score: '<div class="scorehead"><p class="huge">' + sc.value + '</p><div><span class="score bA">Band ' + sc.band + '</span><p class="fine">' + sc.model + '. Starts at ' + sc.base + ' and adds or removes points for each signal.</p></div></div>' +
        '<ul class="factors">' + sc.factors.map(function (f) {
          return '<li><div class="fl"><span>' + f[0] + '</span><b class="' + (f[1] < 0 ? 'down' : 'up') + '">' + (f[1] > 0 ? '+' : '−') + Math.abs(f[1]) + '</b></div><div class="fb ' + (f[1] < 0 ? 'neg' : '') + '"><i style="width:' + Math.abs(f[1]) / maxPts * 100 + '%"></i></div><p class="fine">' + f[2] + '</p></li>';
        }).join('') + '</ul>',
      timeline: '<ol class="tl">' + S.log.concat(BIZ.timeline).map(function (t) { return '<li><time>' + esc(t[0]) + '</time><p>' + esc(t[1]) + '</p><span class="sub">' + esc(t[2]) + '</span></li>'; }).join('') + '</ol>'
    };
    return '<button class="link back" data-act="go" data-to="leads">‹ Leads</button>' +
      '<div class="bh"><div><h1 tabindex="-1">' + BIZ.name + '</h1><p class="fine">' + BIZ.legal + ' · ' + BIZ.city + ' · Owner ' + BIZ.owner + ' · Since ' + BIZ.since + '</p></div>' +
      '<div class="acts"><span class="score bA">' + sc.value + ' ' + sc.band + '</span><button class="btn pri" data-act="go" data-to="opportunity">Open the deal</button></div></div>' +
      '<div class="tabs" role="tablist">' + tabs.map(function (t) { return '<button role="tab" data-act="tab" data-tab="' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      '<section class="card tabbody" role="tabpanel">' + body[S.tab] + '</section>';
  },

  pipeline: function () {
    const mine = oppCol();
    return '<p class="eyebrow">Pipeline</p><h1 tabindex="-1">Every open deal, by stage</h1><div class="board">' + BOARD.map(function (col, i) {
      const cards = DEALS.filter(function (d) { return d.col === i; });
      return '<section class="col"><h2>' + col + ' <span>' + (cards.length + (mine === i ? 1 : 0)) + '</span></h2>' +
        (mine === i ? '<button class="kcard me" data-act="go" data-to="opportunity"><b>Red Mesa Well Services</b><span>Equipment · $1.1M</span><i>Yours · today</i></button>' : '') +
        cards.map(function (d) { return '<button class="kcard" data-act="toast" data-msg="This prototype follows the Red Mesa deal. Open that card."><b>' + d.name + '</b><span>' + d.what + ' · ' + d.amount + '</span><i>' + d.days + (d.days === 1 ? ' day' : ' days') + ' in stage</i></button>'; }).join('') + '</section>';
    }).join('') + '</div>';
  },

  opportunity: function () {
    const o = S.opp, pass = POLICIES.filter(function (p) { return p.rules.every(function (r) { return r[3]; }); });
    const step = function (n, title, state, done, body) {
      return '<li class="step ' + state + '"><div class="sh"><span class="num">' + (state === 'done' ? check : n) + '</span><h2>' + title + '</h2>' + (state === 'done' && done ? '<span class="sd">' + done + '</span>' : '') + '</div>' + (state !== 'todo' && body ? '<div class="sb">' + body + '</div>' : '') + '</li>';
    };
    const policies = !o.checked ? '<p>Compare what we know about the business with each lender’s requirements.</p><div class="acts"><button class="btn pri" data-act="check">Run policy check</button></div>' :
      '<div class="pols">' + POLICIES.map(function (p) {
        const ok = p.rules.every(function (r) { return r[3]; });
        return '<article class="pol ' + (ok ? '' : 'no') + '"><div class="ph"><b>' + p.lender + '</b><span class="pill ' + (ok ? '' : 'grey') + '">' + (ok ? 'Match' : 'No match') + '</span></div><ul>' +
          p.rules.map(function (r) { return '<li class="' + (r[3] ? 'ok' : 'bad') + '">' + (r[3] ? check : cross) + '<span>' + r[0] + ' ' + r[1] + '</span><b>' + r[2] + '</b></li>'; }).join('') + '</ul></article>';
      }).join('') + '</div>';
    const review = '<p class="fine">Bison credit score ' + BIZ.score.value + ' (' + BIZ.score.band + '), fraud score 12. <button class="link" data-act="go" data-to="business" data-tab="score">See how the score was built</button></p>' +
      '<div class="seg" role="group" aria-label="Recommendation">' + [['approve', 'Approve'], ['refer', 'Refer to a senior'], ['decline', 'Decline']].map(function (r) { return '<button data-act="rec" data-rec="' + r[0] + '" aria-pressed="' + (o.rec === r[0]) + '">' + r[1] + '</button>'; }).join('') + '</div>' +
      '<label class="f">Note for the file<input id="uwnote" autocomplete="off" value="' + esc(o.note) + '"></label>' +
      '<div class="acts"><button class="btn pri" id="reviewbtn" data-act="review"' + (o.rec ? '' : ' disabled') + '>Save review</button></div>';
    const submit = '<ul class="kv">' + pass.map(function (p) { return '<li><span>' + p.lender + ', ' + p.product.toLowerCase() + '</span><b>' + p.via + '</b></li>'; }).join('') + '</ul>' +
      '<p class="fine">Each lender sees the application and only the data the customer agreed to share.</p><div class="acts"><button class="btn pri" data-act="submit">Send to ' + pass.length + ' lenders</button></div>';
    const got = (o.api ? OFFERS_API : []).concat(o.keyed ? [{ lender: KEYED.lender, how: 'Keyed in from email', amount: KEYED.amount, rate: o.rate + '%', terms: KEYED.terms, fee: KEYED.fee }] : []);
    const offers = (!o.api ? '<p class="busy" role="status"><span class="spin"></span>Waiting for lenders to answer…</p>' :
        table(['Lender', 'Arrived by', 'Amount', 'Rate', 'Term', 'Fee'], got.map(function (g) { return ['<b>' + g.lender + '</b>', g.how, g.amount, g.rate, g.terms, g.fee]; }))) +
      (o.api && !o.keyed ? '<div class="keyin"><h3>Caprock Bank answered by email. Key in their terms.</h3><div class="form">' +
        '<label class="f">Amount<input value="' + KEYED.amount + '" readonly></label><label class="f">Rate, % a year<input id="keyrate" inputmode="decimal" autocomplete="off" value="' + esc(o.rate) + '" placeholder="From the email"></label>' +
        '<label class="f">Term<input value="' + KEYED.terms + '" readonly></label><label class="f">Origination fee<input value="' + KEYED.fee + '" readonly></label></div>' +
        '<div class="acts"><button class="btn pri" id="keybtn" data-act="keyoffer"' + (o.rate ? '' : ' disabled') + '>Save offer</button></div></div>' : '') +
      (o.keyed && !o.presented ? '<div class="acts"><button class="btn pri" data-act="present">Show all three to the customer</button></div>' : '') +
      (o.presented ? '<p class="ok">' + check + 'Shown to the customer. Dana chose Caprock Bank: ' + money(CHOSEN.amount) + ' over ' + CHOSEN.term + ' months.</p><div class="acts"><button class="btn pri" data-act="go" data-to="closing">Go to closing</button></div>' : '');
    return '<button class="link back" data-act="go" data-to="pipeline">‹ Pipeline</button>' +
      '<div class="bh"><div><h1 tabindex="-1">Red Mesa Well Services, equipment finance</h1><p class="fine">Two coiled tubing units from Permian Iron & Supply · $1,116,000 to finance · 60 months preferred</p></div>' +
      '<div class="acts"><span class="pill">' + BOARD[oppCol()] + '</span><button class="btn" data-act="go" data-to="business" data-tab="overview">View business</button></div></div><ol class="steps">' +
      step(1, 'Policy check', o.checked ? 'done' : 'now', pass.length + ' of ' + POLICIES.length + ' lenders match', policies) +
      step(2, 'Underwriting review', o.reviewed ? 'done' : o.checked ? 'now' : 'todo', o.reviewed ? 'Recommended: ' + o.rec + '. ' + esc(o.note) : '', o.reviewed ? '' : review) +
      step(3, 'Send to lenders', o.submitted ? 'done' : o.reviewed ? 'now' : 'todo', 'Sent to ' + pass.length + ' lenders', o.submitted ? '' : submit) +
      step(4, 'Offers', o.presented ? 'done' : o.submitted ? 'now' : 'todo', '', offers) + '</ol>';
  },

  closing: function () {
    const c = S.closing, all = CLOSE_DOCS.every(function (d) { return c.docs[d.id]; });
    if (!S.opp.presented) return '<p class="eyebrow">Closing</p><h1 tabindex="-1">Deals between an accepted offer and funding</h1><section class="card"><p>Red Mesa Well Services has not been shown offers yet.</p><div class="acts"><button class="btn pri" data-act="go" data-to="opportunity">Open the deal</button></div></section>';
    const fee = CHOSEN.amount * CHOSEN.commissionPct / 100;
    return '<p class="eyebrow">Closing</p><h1 tabindex="-1">' + (c.funded ? 'Red Mesa Well Services is funded' : 'Red Mesa Well Services is ready to close') + '</h1>' +
      '<section class="card pickd"><dl><div><dt>Lender</dt><dd>' + CHOSEN.lender + '</dd></div><div><dt>Amount</dt><dd>' + money(CHOSEN.amount) + '</dd></div><div><dt>Term</dt><dd>' + CHOSEN.term + ' months</dd></div><div><dt>Rate</dt><dd>' + CHOSEN.rate + '%</dd></div><div><dt>Payment</dt><dd>' + money(CHOSEN.payment) + ' a month</dd></div></dl></section>' +
      '<div class="two"><section class="card"><h2>Documents to review</h2><ul class="docs">' + CLOSE_DOCS.map(function (d) {
        return '<li><div><b>' + d.name + '</b><span class="sub">' + d.from + '</span></div>' + (c.docs[d.id] ? '<span class="ok">' + check + 'Accepted</span>' : '<button class="btn sm" data-act="accept" data-doc="' + d.id + '">Accept</button>') + '</li>';
      }).join('') + '</ul></section>' +
      '<section class="card"><h2>Signing and funding</h2><ul class="track">' +
        '<li class="done"><span>' + check + '</span>Agreement signed by Dana Whitfield</li>' +
        '<li class="' + (all ? 'done' : '') + '"><span>' + (all ? check : '') + '</span>Documents accepted and sent to ' + CHOSEN.lender + '</li>' +
        '<li class="' + (c.funded ? 'done' : '') + '"><span>' + (c.funded ? check : '') + '</span>Lender paid Permian Iron & Supply</li></ul>' +
        (c.funded ? '' : '<div class="acts"><button class="btn pri" id="fundbtn" data-act="fund"' + (all ? '' : ' disabled') + '>Record funding</button></div>') + '</section></div>' +
      (c.funded ? '<section class="card done-card">' + check + '<div><h2>' + money(CHOSEN.amount) + ' funded. Commission of ' + money(fee) + ' is now expected.</h2>' +
        '<p>' + CHOSEN.commissionPct.toFixed(1) + '% of the funded amount, due from ' + CHOSEN.lender + ' within 30 days. A live product record was created and the deal moved to Funded.</p>' +
        '<div class="acts"><button class="btn pri" data-act="go" data-to="servicing">Go to servicing</button></div></div></section>' : '') +
      '<section class="card flush"><h2 class="pad">Also in closing</h2>' + table(['Business', 'Product', 'Lender', 'Waiting on'], [['Tejas Coil Services', 'Equipment loan, $1.6M', 'Prairie Equipment Finance', 'Proof of insurance from the customer']]) + '</section>';
  },

  servicing: function () {
    const live = (S.closing.funded ? [{ name: 'Red Mesa Well Services', what: 'Equipment loan', lender: CHOSEN.lender, balance: '$918,059', next: 'Jul 15', status: 'On time' }] : []).concat(LIVE);
    return '<p class="eyebrow">Servicing</p><h1 tabindex="-1">Live products and what customers need</h1>' +
      '<p class="note">Prototype note: this looks six months ahead, to July 2027.</p>' +
      '<section class="card"><h2>Requests waiting</h2><ul class="docs">' + REQUESTS.map(function (r) {
        return '<li><div><b>' + r.ref + ' · ' + r.name + '</b><span class="sub">' + (S.sr[r.id] ? r.done : r.what) + '</span></div>' + (S.sr[r.id] ? '<span class="ok">' + check + 'Done</span>' : '<button class="btn sm" data-act="sr" data-sr="' + r.id + '">' + r.act + '</button>') + '</li>';
      }).join('') + '</ul></section>' +
      '<section class="card"><div class="ph"><h2>Ready for more</h2><span class="pill blue">Found by the system</span></div><ul class="docs"><li><div><b>Red Mesa Well Services</b><span class="sub">Six payments on time and invoicing up 22% since funding. Pre-approved for another $600,000 of equipment.</span></div>' +
        (S.renewal ? '<span class="ok">' + check + 'In the pipeline</span>' : '<button class="btn sm" data-act="renew">Create the deal</button>') + '</li></ul></section>' +
      '<section class="card flush"><h2 class="pad">Live products</h2>' + table(['Business', 'Product', 'Lender', 'Balance', 'Next payment', 'Status'], live.map(function (l) {
        return ['<b>' + l.name + '</b>', l.what, l.lender, l.balance, l.next, '<span class="pill ' + (/late/.test(l.status) ? 'amber' : l.status === 'Paid off' ? 'grey' : '') + '">' + l.status + '</span>'];
      })) + '</section>';
  }
};

/* ---------- render ---------- */
function render() {
  const at = S.view === 'business' ? 'leads' : S.view === 'opportunity' ? 'pipeline' : S.view;
  nav.innerHTML = NAV.map(function (n) { return '<li><button data-nav="' + n.id + '" data-act="go" data-to="' + n.id + '"' + (n.id === at ? ' aria-current="page"' : '') + '>' + n.name + '</button></li>'; }).join('');
  const on = nav.querySelector('[aria-current]');
  if (on && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2;
  main.innerHTML = VIEWS[S.view]();
  main.dataset.view = S.view;
  if (S.view === 'opportunity' && S.opp.submitted && !S.opp.api) later(function () { S.opp.api = true; log('Offers received from Ironline Capital and Prairie Equipment Finance', 'System'); save(); render(); }, 2400);
}

/* ---------- actions ---------- */
const ACTS = {
  go: function (d) { go(d.to, d.tab); },
  toast: function (d) { toast(d.msg); },
  filter: function (d) { S.filter = d.filter; save(); render(); },
  invite: function (d) { S.leads[d.lead] = 'Invited'; save(); render(); toast('Invitation sent'); },
  biz: function (d) { if (d.lead === BIZ.id) go('business', 'overview'); else toast('This prototype has a full profile for Red Mesa Well Services.'); },
  tab: function (d) { S.tab = d.tab; save(); render(); },
  check: function () { S.opp.checked = true; log('Policy check: 3 of 4 lenders match'); save(); render(); },
  rec: function (d) { S.opp.rec = d.rec; save(); render(); },
  review: function () { S.opp.reviewed = true; log('Underwriting review saved: ' + S.opp.rec); save(); render(); },
  submit: function () { S.opp.submitted = true; log('Deal sent to 3 lenders'); save(); render(); },
  keyoffer: function () { S.opp.keyed = true; log('Offer from Caprock Bank keyed in from email'); save(); render(); },
  present: function () { S.opp.presented = true; log('Three offers shown to the customer'); save(); render(); toast('Customer notified'); },
  accept: function (d) { S.closing.docs[d.doc] = true; save(); render(); },
  fund: function () { S.closing.funded = true; log('Funded: $1,000,000 with Caprock Bank. Commission of $20,000 expected.'); save(); render(); },
  sr: function (d) { S.sr[d.sr] = true; save(); render(); toast('Done'); },
  renew: function () { S.renewal = true; log('Suggested deal created: $600,000 of equipment'); save(); render(); toast('Deal added to the pipeline'); }
};
document.addEventListener('click', function (ev) {
  const b = ev.target.closest('[data-act]');
  if (!b || b.disabled) return;
  ACTS[b.dataset.act](b.dataset);
});
main.addEventListener('input', function (ev) {
  const t = ev.target;
  if (t.id === 'uwnote') S.opp.note = t.value;
  else if (t.id === 'keyrate') { S.opp.rate = t.value.replace(/[^0-9.]/g, ''); document.getElementById('keybtn').disabled = !S.opp.rate; }
  else return;
  save();
});

/* ---------- auto-play: the one thing a specialist would do next ---------- */
function nextStep() {
  const o = S.opp, c = S.closing, t = S.tour;
  if (S.view === 'dashboard') return { tap: '[data-nav=leads]', read: 5200 };
  if (S.view === 'leads') {
    const bump = function () { t.leads += 1; save(); };
    if (t.leads === 0) return { tap: '[data-filter="Invoicing network"]', read: 3400, after: bump };
    if (t.leads === 1 && !S.leads.tallgrass) return { tap: '[data-act=invite][data-lead=tallgrass]', read: 2400, after: bump };
    return { tap: '[data-act=biz][data-lead=redmesa]', read: 2400 };
  }
  if (S.view === 'business') {
    const order = ['money', 'credit', 'score', 'timeline'];
    if (t.biz < order.length) return { tap: '[data-tab=' + order[t.biz] + ']', read: t.biz ? 3800 : 4200, after: function () { t.biz += 1; save(); } };
    return { tap: '[data-nav=pipeline]', read: 3600 };
  }
  if (S.view === 'pipeline') return { tap: '.kcard.me', read: 3600 };
  if (S.view === 'opportunity') {
    if (!o.checked) return { tap: '[data-act=check]', read: 3000 };
    if (!o.reviewed) {
      if (!o.rec) return { tap: '[data-rec=approve]', read: 4600 };
      if (o.note !== UW_NOTE) return { type: '#uwnote', text: UW_NOTE, read: 900 };
      return { tap: '#reviewbtn', read: 900 };
    }
    if (!o.submitted) return { tap: '[data-act=submit]', read: 2800 };
    if (!o.api) return { wait: 200 };
    if (!o.keyed) return o.rate === KEYED.rate ? { tap: '#keybtn', read: 900 } : { type: '#keyrate', text: KEYED.rate, read: 3400 };
    if (!o.presented) return { tap: '[data-act=present]', read: 3000 };
    return { tap: '#main [data-act=go][data-to=closing]', read: 3000 };
  }
  if (S.view === 'closing') {
    if (!o.presented) return { tap: '#main [data-to=opportunity]', read: 2000 };
    if (!CLOSE_DOCS.every(function (d) { return c.docs[d.id]; })) return { tap: '.docs [data-act=accept]', read: Object.keys(c.docs).length ? 1100 : 3400 };
    if (!c.funded) return { tap: '#fundbtn', read: 2200 };
    return { tap: '#main [data-act=go][data-to=servicing]', read: 4400 };
  }
  if (S.view === 'servicing') {
    if (!S.sr.sr1042) return { tap: '[data-act=sr][data-sr=sr1042]', read: 3800 };
    if (!S.renewal) return { tap: '[data-act=renew]', read: 3000 };
  }
  return { end: true, read: 4200 };
}

document.getElementById('me').innerHTML = '<span>' + ME.name + '<i>' + ME.role + '</i></span><span class="av" aria-hidden="true">' + ME.initials + '</span>';
const jumpTo = Q.get('view');
if (VIEWS[jumpTo]) preset(jumpTo); else if (Q.get('auto') === '0') S = load();
render();
mountProto({
  intro: 'A walkthrough of the Bison internal portal: one deal from lead to funded.',
  jumps: [{ id: 'dashboard', label: 'Dashboard' }, { id: 'leads', label: 'Leads' }, { id: 'business', label: 'Business' }, { id: 'opportunity', label: 'The deal' }, { id: 'closing', label: 'Closing' }, { id: 'servicing', label: 'Servicing' }],
  jump: function (id) { preset(id); go(id); },
  restart: function () { S = fresh(); go('dashboard'); },
  next: nextStep,
  end: { title: 'That’s the end of the walkthrough', body: 'You have seen a specialist take one deal from a ranked lead through policy check, underwriting, lender offers, closing and servicing.' }
});
