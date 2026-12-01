/* Bison customer portal prototype: one customer, one journey, six stages. All data is sample data from data.js and
   progress is kept in this browser only. Views are plain template strings; every action is a data-act attribute. */
import { BUSINESS, INVOICING, EQUIPMENT, BANKS, OFFERS, QUICKPAY, CLOSING_DOCS, SPECIALIST, NEXT_OFFERS, STAGES } from './data.js?v=1';
import { quote, balanceAfter, clamp } from './calc.js?v=1';
import { initAuto, setAuto, autoOn, SPEEDS, getSpeed, setSpeed } from './autoplay.js?v=2';

const KEY = 'bison-customer-v1';
const MIN_DEAL = 1000000;
const PAID = 6; // payments made by the "six months later" stages
const main = document.getElementById('main');
const nav = document.getElementById('nav');
let timers = [];
const Q = new URLSearchParams(location.search);
let S = load();

/* ---------- state ---------- */
function fresh() {
  return {
    stage: 'home', reached: 0,
    apply: { step: 0, equip: Object.assign({ term: 60 }, EQUIPMENT), bank: null, bankState: 'idle', consent: { credit: false, share: false, esign: false }, matching: false },
    cfg: {}, pick: null, quickpay: false,
    closing: { docs: {}, name: '', agree: false, signed: false, funded: 0 },
    requests: [], openNext: null, tour: { offers: 0, products: 0 }
  };
}
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.apply && s.closing && s.tour) return s; } catch (e) { /* storage unavailable */ }
  return fresh();
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }
function financed() { return Math.max(0, (+S.apply.equip.price || 0) - (+S.apply.equip.down || 0)); }
function cfgFor(o) {
  if (!S.cfg[o.id]) S.cfg[o.id] = { amount: clamp(Math.round(financed() / 10000) * 10000, o.min, o.max), term: o.terms.includes(+S.apply.equip.term) ? +S.apply.equip.term : o.terms[Math.min(1, o.terms.length - 1)] };
  return S.cfg[o.id];
}
function picked() {
  const o = OFFERS.find(function (x) { return S.pick && x.id === S.pick.offer; }) || OFFERS[0];
  const c = S.pick || cfgFor(o);
  return { offer: o, amount: c.amount, term: c.term, q: quote(o, c.amount, c.term) };
}
/* Fill in everything a visitor would have done before the given stage, for the prototype's "jump to" menu. */
function preset(i) {
  S = fresh();
  S.reached = i; S.stage = STAGES[i].id;
  if (i >= 2) { S.apply.step = 4; S.apply.bank = BANKS[0]; S.apply.bankState = 'done'; S.apply.consent = { credit: true, share: true, esign: true }; }
  if (i >= 3) { const o = OFFERS[0]; const c = cfgFor(o); S.pick = { offer: o.id, amount: c.amount, term: c.term }; S.quickpay = true; }
  if (i >= 4) { CLOSING_DOCS.forEach(function (d) { S.closing.docs[d.id] = true; }); S.closing.name = BUSINESS.owner; S.closing.agree = true; S.closing.signed = true; S.closing.funded = 2; }
}

/* ---------- helpers ---------- */
const money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
const pct = function (n) { return n.toFixed(2) + '%'; };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
function go(id) {
  timers.forEach(clearTimeout); timers = [];
  const i = STAGES.findIndex(function (s) { return s.id === id; });
  S.stage = id; S.reached = Math.max(S.reached, i);
  save(); render();
  window.scrollTo(0, 0);
  const h = main.querySelector('h1'); if (h) h.focus();
}
const check = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10.5 8.5 14.5 15.5 6"/></svg>';

/* ---------- views ---------- */
function chart() {
  const v = INVOICING.invoiced, max = Math.max.apply(null, v), w = 26, gap = 10, H = 96;
  const bars = v.map(function (n, i) {
    const h = Math.round(n / max * H);
    return '<rect x="' + (i * (w + gap)) + '" y="' + (H - h) + '" width="' + w + '" height="' + h + '" rx="4"' + (i === v.length - 1 ? ' class="last"' : '') + '/>' +
      '<text x="' + (i * (w + gap) + w / 2) + '" y="' + (H + 16) + '">' + INVOICING.months[i] + '</text>';
  }).join('');
  const total = v.reduce(function (a, b) { return a + b; }, 0) * 1000;
  return '<figure class="chart"><figcaption>Invoiced each month, last 12 months <b>' + money(total) + ' total</b></figcaption>' +
    '<svg viewBox="0 -4 ' + (v.length * (w + gap) - gap) + ' ' + (H + 24) + '" role="img" aria-label="Monthly invoicing rose from $' + v[0] + ',000 to $' + v[v.length - 1] + ',000 over twelve months">' + bars + '</svg></figure>';
}

const VIEWS = {
  home: function () {
    const started = S.reached > 0;
    const cur = STAGES[S.reached];
    return '<p class="eyebrow">Welcome back, ' + BUSINESS.first + '</p>' +
      '<h1 tabindex="-1">' + BUSINESS.name + ' may qualify for up to <em>$1,500,000</em> in equipment financing</h1>' +
      '<p class="lede">We worked this out from the invoices you already send through your invoicing network. Checking your options takes about four minutes and does not affect your credit.</p>' +
      '<div class="acts"><button class="btn pri" data-act="go" data-to="' + (started ? cur.id : 'apply') + '">' + (started ? 'Continue: ' + cur.name : 'Check my options') + '</button>' +
      '<span class="fine">No hard credit pull. No obligation.</span></div>' +
      '<section class="card know"><div class="ch"><h2>What we already know</h2><span class="pill">From your invoicing history</span></div>' +
      '<div class="know-grid">' + chart() + '<dl class="stats">' +
      '<div><dt>Customers paying you</dt><dd>' + INVOICING.customers + '</dd></div>' +
      '<div><dt>Average days to get paid</dt><dd>' + INVOICING.daysToPay + '</dd></div>' +
      '<div><dt>Largest customer</dt><dd>' + INVOICING.topCustomerShare + '% of invoices</dd></div>' +
      '<div><dt>Growth, year over year</dt><dd>+' + INVOICING.growth + '%</dd></div></dl></div>' +
      '<p class="fine">Because we can see this, you will not be asked for tax returns or a stack of financial statements.</p></section>' +
      '<section class="trio"><div><b>1. Confirm</b><span>Check the details we filled in and tell us what you are buying.</span></div>' +
      '<div><b>2. Compare</b><span>See lender offers side by side and adjust amount and term.</span></div>' +
      '<div><b>3. Close</b><span>Upload three documents, sign, and the lender pays your vendor.</span></div></section>';
  },

  apply: function () {
    const a = S.apply;
    if (a.matching) return '<div class="matching" role="status"><div class="spin"></div><h1 tabindex="-1">Finding your offers</h1><ul>' +
      '<li class="m1">Reading your invoicing history</li><li class="m2">Reading your bank activity</li><li class="m3">Matching you with lenders</li></ul></div>';
    const e = a.equip, fin = financed(), low = fin < MIN_DEAL;
    const steps = [
      { title: 'Confirm your business', done: BUSINESS.legal + ', ' + BUSINESS.city,
        body: '<p class="fine tagline"><span class="pill">Filled in from your invoicing history</span></p><dl class="facts">' +
          '<div><dt>Legal name</dt><dd>' + BUSINESS.legal + '</dd></div><div><dt>Based in</dt><dd>' + BUSINESS.city + '</dd></div>' +
          '<div><dt>In business since</dt><dd>' + BUSINESS.founded + '</dd></div><div><dt>Employees</dt><dd>' + BUSINESS.employees + '</dd></div>' +
          '<div><dt>Owner</dt><dd>' + BUSINESS.owner + '</dd></div><div><dt>Invoiced, last 12 months</dt><dd>$8,760,000</dd></div></dl>' +
          '<div class="acts"><button class="btn pri" data-act="step" data-n="1">Looks right</button><button class="btn" data-act="toast" data-msg="In the full product you can correct any of these here.">Something is wrong</button></div>' },
      { title: 'What are you financing?', done: esc(e.description) + ', ' + money(fin) + ' to finance',
        body: '<div class="form">' +
          '<label class="f wide">Equipment<input data-f="description" value="' + esc(e.description) + '"></label>' +
          '<label class="f">Seller<input data-f="vendor" value="' + esc(e.vendor) + '"></label>' +
          '<label class="f">Condition<select data-f="condition"><option' + (e.condition === 'New' ? ' selected' : '') + '>New</option><option' + (e.condition === 'Used' ? ' selected' : '') + '>Used</option></select></label>' +
          '<label class="f">Price<span class="in-money"><input data-f="price" inputmode="numeric" value="' + esc(e.price) + '"></span></label>' +
          '<label class="f">Your down payment<span class="in-money"><input data-f="down" inputmode="numeric" value="' + esc(e.down) + '"></span></label>' +
          '<label class="f">Preferred term<select data-f="term">' + [36, 48, 60, 72, 84].map(function (t) { return '<option value="' + t + '"' + (+e.term === t ? ' selected' : '') + '>' + t + ' months</option>'; }).join('') + '</select></label>' +
          '</div><p class="sum" id="fin">Amount to finance <b>' + money(fin) + '</b></p>' +
          '<p class="warn" id="low"' + (low ? '' : ' hidden') + '>Bison financing starts at ' + money(MIN_DEAL) + '. Raise the amount to continue.</p>' +
          '<div class="acts"><button class="btn pri" id="eqnext" data-act="step" data-n="2"' + (low ? ' disabled' : '') + '>Continue</button></div>' },
      { title: 'Connect your bank', done: a.bank ? esc(a.bank) + ' connected' : '',
        body: a.bankState === 'busy' ? '<p class="busy" role="status"><span class="spin sm"></span>Connecting to ' + esc(a.bank) + '…</p>' :
          a.bankState === 'done' ? '<p class="ok">' + check + esc(a.bank) + ' connected</p><ul class="accts"><li>Operating account <span>ending 4471</span></li><li>Payroll account <span>ending 0926</span></li></ul>' +
            '<div class="acts"><button class="btn pri" data-act="step" data-n="3">Continue</button></div>' :
          '<p>Lenders want to see cash coming in and going out. Connecting takes a minute and is read-only: nobody can move money.</p><div class="banks">' +
            BANKS.map(function (b) { return '<button class="btn bank" data-act="bank" data-bank="' + esc(b) + '">' + esc(b) + '</button>'; }).join('') +
            '</div><button class="link" data-act="bank" data-bank="Uploaded statements">Upload statements instead</button>' },
      { title: 'Give your permission', done: '',
        body: '<div class="checks">' +
          [['credit', 'Check my business and personal credit with a soft pull. This does not affect my score.'],
           ['share', 'Share my application with the lenders Bison matches me to, and no one else.'],
           ['esign', 'Send me documents and disclosures electronically.']].map(function (c) {
            return '<label class="ck"><input type="checkbox" data-c="' + c[0] + '"' + (a.consent[c[0]] ? ' checked' : '') + '><span>' + c[1] + '</span></label>'; }).join('') +
          '</div><div class="acts"><button class="btn pri" id="submit" data-act="submit"' + (a.consent.credit && a.consent.share && a.consent.esign ? '' : ' disabled') + '>See my offers</button></div>' }
    ];
    return '<p class="eyebrow">Application</p><h1 tabindex="-1">Four short steps. Most of it is already filled in.</h1><ol class="steps">' +
      steps.map(function (s, i) {
        const state = i < a.step ? 'done' : i === a.step ? 'now' : 'todo';
        return '<li class="step ' + state + '"><div class="sh"><span class="num">' + (state === 'done' ? check : i + 1) + '</span><h2>' + s.title + '</h2>' +
          (state === 'done' ? '<span class="sd">' + s.done + '</span><button class="link" data-act="step" data-n="' + i + '">Edit</button>' : '') + '</div>' +
          (state === 'now' ? '<div class="sb">' + s.body + '</div>' : '') + '</li>';
      }).join('') + '</ol>';
  },

  offers: function () {
    const qs = OFFERS.map(function (o) { const c = cfgFor(o); return quote(o, c.amount, c.term); });
    const lowPay = Math.min.apply(null, qs.map(function (q) { return q.payment; }));
    const fast = Math.min.apply(null, OFFERS.map(function (o) { return o.fundDays; }));
    return '<p class="eyebrow">Offers</p><h1 tabindex="-1">Three lenders pre-approved ' + BUSINESS.name + '</h1>' +
      '<p class="lede">Adjust the amount and term on each to compare. A pre-approval rests on your invoicing and bank data; the lender confirms it after your closing documents.</p>' +
      '<div class="offers">' + OFFERS.map(function (o, i) {
        const c = cfgFor(o), q = qs[i];
        return '<article class="card offer" data-offer="' + o.id + '"><div class="oh"><div><h2>' + o.lender + '</h2><p class="fine">' + o.kind + '</p></div></div>' +
          '<p class="badges"><span class="pill">' + o.stage + '</span>' + (q.payment === lowPay ? '<span class="badge">Lowest payment</span>' : '') + (o.fundDays === fast ? '<span class="badge blue">Fastest funding</span>' : '') + '</p>' +
          '<p class="pay"><b data-o="payment">' + money(q.payment) + '</b> a month</p>' +
          '<label class="rng">Amount <b data-o="amount">' + money(c.amount) + '</b><input type="range" min="' + o.min + '" max="' + o.max + '" step="10000" value="' + c.amount + '" data-r="' + o.id + '" aria-label="Amount from ' + o.lender + '">' +
          '<span class="ends"><i>' + money(o.min) + '</i><i>' + money(o.max) + '</i></span></label>' +
          '<div class="terms" role="group" aria-label="Term">' + o.terms.map(function (t) { return '<button class="chip" data-act="term" data-offer="' + o.id + '" data-t="' + t + '" aria-pressed="' + (c.term === t) + '">' + t + ' mo</button>'; }).join('') + '</div>' +
          '<dl class="terms-dl"><div><dt>Rate</dt><dd data-o="rate">' + pct(q.rate) + '</dd></div><div><dt>Estimated APR</dt><dd data-o="apr">' + pct(q.apr) + '</dd></div>' +
          '<div><dt>Origination fee</dt><dd data-o="fee">' + money(q.fee) + '</dd></div><div><dt>Total cost of financing</dt><dd data-o="cost">' + money(q.totalCost) + '</dd></div>' +
          '<div><dt>Money to your seller in</dt><dd>' + o.fundDays + ' days</dd></div></dl>' +
          '<ul class="notes">' + o.notes.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul>' +
          '<button class="btn pri wide" data-act="pick" data-offer="' + o.id + '">Choose this option</button></article>';
      }).join('') + '</div>' +
      '<section class="card suggest"><div><span class="pill blue">Also for you</span><h2>' + QUICKPAY.name + ' up to ' + money(QUICKPAY.limit) + '</h2><p>' + QUICKPAY.blurb + '</p></div>' +
      '<button class="btn' + (S.quickpay ? ' on' : '') + '" data-act="quickpay" aria-pressed="' + S.quickpay + '">' + (S.quickpay ? check + 'Added to my request' : 'Add to my request') + '</button></section>';
  },

  closing: function () {
    const p = picked(), c = S.closing;
    const docsDone = CLOSING_DOCS.every(function (d) { return c.docs[d.id]; });
    const canSign = docsDone && c.name.trim().length >= 3 && c.agree;
    const fund = ['Agreement signed', p.offer.lender + ' final review', 'Money sent to ' + esc(S.apply.equip.vendor)];
    return '<p class="eyebrow">Closing</p><h1 tabindex="-1">' + (c.funded === 2 ? 'You are funded' : 'Three things left before the money moves') + '</h1>' +
      '<section class="card pickd"><div><p class="fine">Your choice</p><h2>' + p.offer.lender + ', ' + p.offer.kind.toLowerCase() + '</h2></div>' +
      '<dl><div><dt>Amount</dt><dd>' + money(p.amount) + '</dd></div><div><dt>Term</dt><dd>' + p.term + ' months</dd></div><div><dt>Rate</dt><dd>' + pct(p.q.rate) + '</dd></div><div><dt>Payment</dt><dd>' + money(p.q.payment) + ' a month</dd></div></dl>' +
      (c.signed ? '' : '<button class="link" data-act="go" data-to="offers">Change</button>') + '</section>' +
      (c.funded === 2 ? '<section class="card done-card">' + check + '<div><h2>' + money(p.amount) + ' sent to ' + esc(S.apply.equip.vendor) + '</h2><p>Your first payment of ' + money(p.q.payment) + ' is due January 15, 2027. We set up automatic payments from your operating account ending 4471.</p>' +
        (S.quickpay ? '<p>Your QuickPay line is being set up separately. ' + SPECIALIST.name + ' will call you this week.</p>' : '') +
        '<div class="acts"><button class="btn pri" data-act="go" data-to="products">Go to my products</button></div></div></section>' : '') +
      '<ol class="steps">' +
      '<li class="step ' + (docsDone ? 'done' : 'now') + '"><div class="sh"><span class="num">' + (docsDone ? check : 1) + '</span><h2>Send three documents</h2></div><div class="sb"><ul class="docs">' +
        CLOSING_DOCS.map(function (d) { return '<li><div><b>' + d.name + '</b><span>' + d.hint + '</span></div>' + (c.docs[d.id] ? '<span class="ok">' + check + 'Received</span>' : '<button class="btn" data-act="doc" data-doc="' + d.id + '">Upload</button>') + '</li>'; }).join('') + '</ul></div></li>' +
      '<li class="step ' + (c.signed ? 'done' : docsDone ? 'now' : 'todo') + '"><div class="sh"><span class="num">' + (c.signed ? check : 2) + '</span><h2>Sign your agreement</h2>' + (c.signed ? '<span class="sd">Signed by ' + esc(c.name) + '</span>' : '') + '</div>' +
        (!c.signed && docsDone ? '<div class="sb"><div class="agree"><p><b>In plain English.</b> You borrow ' + money(p.amount) + ' from ' + p.offer.lender + ' and repay ' + money(p.q.payment) + ' a month for ' + p.term + ' months at ' + pct(p.q.rate) + '. A one-time origination fee of ' + money(p.q.fee) + ' is taken from the amount paid to your seller. The lender holds a first lien on the equipment until the loan is repaid.</p><button class="link" data-act="toast" data-msg="The full agreement opens here in the real product.">Read the full agreement (14 pages)</button></div>' +
          '<label class="f">Type your full name to sign<input id="signname" autocomplete="off" value="' + esc(c.name) + '" placeholder="' + BUSINESS.owner + '"></label>' +
          '<label class="ck"><input type="checkbox" id="agree"' + (c.agree ? ' checked' : '') + '><span>I have read the agreement and I am authorized to sign for ' + BUSINESS.legal + '.</span></label>' +
          '<div class="acts"><button class="btn pri" id="signbtn" data-act="sign"' + (canSign ? '' : ' disabled') + '>Sign agreement</button></div></div>' : '') + '</li>' +
      '<li class="step ' + (c.funded === 2 ? 'done' : c.signed ? 'now' : 'todo') + '"><div class="sh"><span class="num">' + (c.funded === 2 ? check : 3) + '</span><h2>Funding</h2></div>' +
        (c.signed ? '<div class="sb"><ol class="track">' + fund.map(function (f, i) { const st = i <= c.funded ? (i < c.funded || c.funded === 2 ? 'done' : 'now') : 'todo'; return '<li class="' + st + '"><span>' + (st === 'done' ? check : '') + '</span>' + f + '</li>'; }).join('') + '</ol>' +
          (c.funded < 2 ? '<p class="fine">This normally takes ' + p.offer.fundDays + ' days. The prototype skips ahead in a few seconds.</p>' : '') + '</div>' : '') + '</li></ol>';
  },

  products: function () {
    const p = picked();
    const bal = balanceAfter(p.amount, p.q.rate, p.term, PAID);
    const paidPct = Math.round((1 - bal / p.amount) * 100);
    const months = ['Jun', 'May', 'Apr', 'Mar', 'Feb', 'Jan'];
    return '<p class="eyebrow">My products</p><h1 tabindex="-1">Everything you have with Bison, in one place</h1>' +
      '<p class="note">Prototype note: this jumps ahead six months, to July 2027.</p>' +
      '<section class="card loan"><div class="oh"><div><h2>' + p.offer.kind + ', ' + p.offer.lender + '</h2><p class="fine">' + esc(S.apply.equip.description) + '. Funded December 15, 2026.</p></div><span class="pill">On time</span></div>' +
      '<div class="loan-grid"><div><p class="fine">Balance</p><p class="big">' + money(bal) + '</p><div class="bar" role="img" aria-label="' + paidPct + ' percent repaid"><i style="width:' + paidPct + '%"></i></div><p class="fine">' + paidPct + '% repaid of ' + money(p.amount) + '</p></div>' +
      '<div><p class="fine">Next payment</p><p class="big">' + money(p.q.payment) + '</p><p class="fine">July 15, 2027, automatically from the account ending 4471</p></div></div>' +
      '<details><summary>Payment history</summary><table><thead><tr><th>Date</th><th>Amount</th><th>Status</th></tr></thead><tbody>' +
      months.map(function (m) { return '<tr><td>' + m + ' 15, 2027</td><td>' + money(p.q.payment) + '</td><td><span class="ok">' + check + 'Paid on time</span></td></tr>'; }).join('') + '</tbody></table></details>' +
      '<details><summary>Documents</summary><ul class="files"><li>Signed agreement</li><li>Payment schedule</li><li>2027 interest statement (available in January)</li></ul></details></section>' +
      (S.quickpay ? '<section class="card loan"><div class="oh"><div><h2>' + QUICKPAY.name + '</h2><p class="fine">Opened January 2027</p></div><span class="pill">Active</span></div>' +
        '<div class="loan-grid"><div><p class="fine">In use</p><p class="big">$312,400</p><div class="bar"><i style="width:35%"></i></div><p class="fine">of a ' + money(QUICKPAY.limit) + ' limit</p></div><div><p class="fine">Invoices funded this year</p><p class="big">41</p><p class="fine">Paid to you within one day, on average</p></div></div></section>' : '') +
      '<section class="card help"><h2>Need something?</h2><div class="form"><label class="f">I would like<select id="reqtype"><option value="payoff">A payoff quote</option><option value="date">To change my payment date</option><option value="question">To ask a question</option></select></label>' +
      '<label class="f wide">Anything we should know (optional)<input id="reqnote" autocomplete="off"></label></div><div class="acts"><button class="btn pri" data-act="request">Send request</button></div>' +
      (S.requests.length ? '<ul class="reqs">' + S.requests.map(function (r) { return '<li><b>' + esc(r.ref) + '</b> ' + esc(r.text) + '</li>'; }).join('') + '</ul>' : '') + '</section>' +
      '<div class="acts"><button class="btn pri" data-act="go" data-to="next">See what else is available</button></div>';
  },

  next: function () {
    return '<p class="eyebrow">More for you</p><h1 tabindex="-1">Your record has opened up three more options</h1>' +
      '<p class="lede">These come from how you have paid and how your invoicing has grown. You have not been asked to apply for any of them.</p><div class="nexts">' +
      NEXT_OFFERS.map(function (n) {
        return '<article class="card nx"><span class="pill' + (n.id === 'more' ? '' : ' blue') + '">' + n.tag + '</span><h2>' + n.title + '</h2><p>' + n.why + '</p>' +
          (S.openNext === n.id ? '<p class="note">In the full product this opens a much shorter application. We already hold your documents, bank connection and payment history, so most customers finish in under two minutes.</p>' :
            '<button class="btn" data-act="open" data-id="' + n.id + '">' + n.cta + '</button>') + '</article>';
      }).join('') + '</div>' +
      '<section class="card end"><h2>That is the end of the walkthrough</h2><p>You have seen one customer go from an invitation to a funded loan, live servicing and a second round of offers. Everything shown is sample data.</p>' +
      '<div class="acts"><button class="btn" data-act="reset">Start again</button></div></section>';
  }
};

/* ---------- render ---------- */
function render() {
  const cur = STAGES.findIndex(function (s) { return s.id === S.stage; });
  nav.innerHTML = STAGES.map(function (s, i) {
    const locked = i > S.reached;
    return '<li><button data-act="go" data-to="' + s.id + '"' + (i === cur ? ' aria-current="step"' : '') + (locked ? ' disabled' : '') + '><span class="dot">' + (i < S.reached && i !== cur ? check : i + 1) + '</span>' + s.name + '</button></li>';
  }).join('');
  const on = nav.querySelector('[aria-current]');
  if (on && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2;
  main.innerHTML = VIEWS[S.stage]();
  main.dataset.stage = S.stage;
  const jump = document.getElementById('jump');
  jump.innerHTML = STAGES.map(function (s, i) { return '<button type="button" data-act="jump" data-i="' + i + '">' + s.name + '</button>'; }).join('');
  if (S.stage === 'closing' && S.closing.signed && S.closing.funded < 2) advanceFunding();
  if (S.stage === 'apply' && S.apply.matching) later(function () { S.apply.matching = false; S.apply.step = 4; go('offers'); }, 3200);
}
function advanceFunding() {
  later(function () { S.closing.funded += 1; save(); render(); }, 2200);
}
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('show'); }, 3600);
}
function refreshOffer(o) {
  const card = main.querySelector('[data-offer="' + o.id + '"].offer'); if (!card) return;
  const c = cfgFor(o), q = quote(o, c.amount, c.term);
  const set = function (k, v) { card.querySelector('[data-o="' + k + '"]').textContent = v; };
  set('payment', money(q.payment)); set('amount', money(c.amount)); set('rate', pct(q.rate)); set('apr', pct(q.apr)); set('fee', money(q.fee)); set('cost', money(q.totalCost));
}

/* ---------- actions ---------- */
const ACTS = {
  go: function (d) { go(d.to); },
  jump: function (d) { preset(+d.i); setMenu(false); go(STAGES[+d.i].id); },
  reset: function () { endBox.close(); S = fresh(); setMenu(false); go('home'); if (!autoOn()) setAuto(true); },
  explore: function () { endBox.close(); S = fresh(); go('home'); },
  stay: function () { endBox.close(); },
  toast: function (d) { toast(d.msg); },
  step: function (d) { S.apply.step = +d.n; save(); render(); },
  bank: function (d) {
    S.apply.bank = d.bank; S.apply.bankState = 'busy'; save(); render();
    later(function () { S.apply.bankState = 'done'; save(); render(); }, 1500);
  },
  submit: function () { S.apply.matching = true; S.cfg = {}; save(); render(); window.scrollTo(0, 0); },
  term: function (d) { const o = OFFERS.find(function (x) { return x.id === d.offer; }); cfgFor(o).term = +d.t; save(); render(); },
  quickpay: function () { S.quickpay = !S.quickpay; save(); render(); },
  pick: function (d) { const o = OFFERS.find(function (x) { return x.id === d.offer; }); const c = cfgFor(o); S.pick = { offer: o.id, amount: c.amount, term: c.term }; go('closing'); },
  doc: function (d) { S.closing.docs[d.doc] = true; save(); render(); },
  sign: function () { S.closing.signed = true; S.closing.funded = 0; save(); render(); },
  open: function (d) { S.openNext = d.id; save(); render(); },
  request: function () {
    const type = document.getElementById('reqtype').value, p = picked();
    const ref = 'SR-' + (1042 + S.requests.length);
    const text = type === 'payoff' ? 'Payoff quote: ' + money(balanceAfter(p.amount, p.q.rate, p.term, PAID) * 1.004) + ', good through July 10, 2027.' :
      type === 'date' ? 'Payment date change sent to ' + p.offer.lender + '. Expect an answer within two business days.' :
      'Question sent to ' + SPECIALIST.name + '. Expect a reply within one business day.';
    S.requests.unshift({ ref: ref, text: text }); save(); render();
    toast('Request ' + ref + ' sent');
  }
};

document.addEventListener('click', function (ev) {
  const b = ev.target.closest('[data-act]');
  if (!b || b.disabled) return;
  ACTS[b.dataset.act](b.dataset);
});
main.addEventListener('input', function (ev) {
  const t = ev.target;
  if (t.dataset.f) {
    S.apply.equip[t.dataset.f] = (t.dataset.f === 'price' || t.dataset.f === 'down') ? +String(t.value).replace(/[^0-9.]/g, '') || 0 : t.value;
    const fin = financed(), low = fin < MIN_DEAL;
    document.querySelector('#fin b').textContent = money(fin);
    document.getElementById('low').hidden = !low;
    document.getElementById('eqnext').disabled = low;
  } else if (t.dataset.c) {
    S.apply.consent[t.dataset.c] = t.checked;
    const c = S.apply.consent;
    document.getElementById('submit').disabled = !(c.credit && c.share && c.esign);
  } else if (t.dataset.r) {
    const o = OFFERS.find(function (x) { return x.id === t.dataset.r; });
    cfgFor(o).amount = +t.value; refreshOffer(o);
  } else if (t.id === 'signname' || t.id === 'agree') {
    S.closing.name = document.getElementById('signname').value; S.closing.agree = document.getElementById('agree').checked;
    document.getElementById('signbtn').disabled = !(S.closing.name.trim().length >= 3 && S.closing.agree);
  } else return;
  save();
});
/* Badges (lowest payment) depend on every offer, so redraw once a slider is released. */
main.addEventListener('change', function (ev) {
  if (!ev.target.dataset.r) return;
  const id = ev.target.dataset.r; render();
  const again = main.querySelector('[data-r="' + id + '"]'); if (again) again.focus();
});

/* ---------- auto-play: the one thing a person would do next, given where the journey stands ---------- */
function nextStep() {
  const a = S.apply, c = S.closing, t = S.tour;
  if (S.stage === 'home') return { tap: '#main .acts .btn.pri', read: 4200 };
  if (S.stage === 'apply') {
    if (a.matching || a.bankState === 'busy') return { wait: 200 };
    if (a.step === 0) return { tap: '[data-act=step][data-n="1"]', read: 2600 };
    if (a.step === 1) return { tap: '#eqnext', read: 3000 };
    if (a.step === 2) return a.bankState === 'done' ? { tap: '[data-act=step][data-n="3"]', read: 1600 } : { tap: '.btn.bank', read: 2200 };
    const box = ['credit', 'share', 'esign'].find(function (k) { return !a.consent[k]; });
    return box ? { tap: '[data-c=' + box + ']', read: box === 'credit' ? 1800 : 700 } : { tap: '#submit', read: 900 };
  }
  if (S.stage === 'offers') {
    const bump = function () { t.offers += 1; save(); };
    if (t.offers === 0) return { tap: '[data-offer=caprock][data-t="72"]', read: 3600, after: bump };
    if (t.offers === 1) return { slide: '[data-r=caprock]', to: 1000000, read: 1500, after: bump };
    if (t.offers === 2) return { tap: '[data-offer=caprock][data-t="60"]', read: 1400, after: bump };
    if (!S.quickpay) return { tap: '[data-act=quickpay]', read: 2000 };
    return { tap: '[data-act=pick][data-offer=caprock]', read: 2200 };
  }
  if (S.stage === 'closing') {
    if (c.funded === 2) return { tap: '.done-card .btn.pri', read: 3800 };
    if (c.signed) return { wait: 200 };
    if (!CLOSING_DOCS.every(function (d) { return c.docs[d.id]; })) return { tap: '.docs [data-act=doc]', read: 1300 };
    if (c.name !== BUSINESS.owner) return { type: '#signname', text: BUSINESS.owner, read: 3200 };
    return c.agree ? { tap: '#signbtn', read: 900 } : { tap: '#agree', read: 700 };
  }
  if (S.stage === 'products') {
    const bump = function () { t.products += 1; save(); };
    if (t.products === 0) return { tap: '.loan details summary', read: 3600, after: bump };
    if (t.products === 1) return { tap: '[data-act=request]', read: 2600, after: bump };
    return { tap: '#main > .acts .btn.pri', read: 3400 };
  }
  if (S.stage === 'next' && !S.openNext) return { tap: '[data-act=open]', read: 3600 };
  return { end: true, read: 4200 };
}

/* ---------- the prototype's own controls ---------- */
const IC_PAUSE = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="3.5" y="2.5" width="3.2" height="11" rx="1" fill="currentColor"/><rect x="9.3" y="2.5" width="3.2" height="11" rx="1" fill="currentColor"/></svg>';
const IC_PLAY = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4.5 2.8v10.4a.6.6 0 0 0 .9.5l8.2-5.2a.6.6 0 0 0 0-1L5.4 2.3a.6.6 0 0 0-.9.5z" fill="currentColor"/></svg>';
const endBox = document.getElementById('endBox');
const dev = document.getElementById('dev'), devMenu = document.getElementById('devMenu'), devBtn = document.getElementById('devBtn'), devTip = document.getElementById('devTip');
function tip(show) {
  clearTimeout(tip.t); devTip.hidden = !show;
  if (show) tip.t = setTimeout(function () { tip(false); }, 14000);
}
function setMenu(open) { if (open) tip(false); devMenu.hidden = !open; devBtn.setAttribute('aria-expanded', String(open)); }
function paintDev(on) {
  const t = document.getElementById('devToggle');
  document.getElementById('devIc').innerHTML = on ? IC_PAUSE : IC_PLAY;
  t.setAttribute('aria-pressed', String(on)); t.setAttribute('aria-label', on ? 'Auto-play is on. Pause' : 'Auto-play is paused. Play'); t.classList.toggle('paused', !on);
  document.getElementById('devSpeed').innerHTML = Object.keys(SPEEDS).map(function (k) { return '<button type="button" data-speed="' + k + '" aria-pressed="' + (getSpeed() === k) + '">' + SPEEDS[k].label + '</button>'; }).join('');
  if (on) tip(false);
}
devBtn.addEventListener('click', function () { setMenu(devMenu.hidden); });
/* Pressing play when the walkthrough has nothing left to do starts it again from the top. */
document.getElementById('devToggle').addEventListener('click', function () {
  if (!autoOn() && nextStep().end) { S = fresh(); go('home'); }
  setAuto(!autoOn());
});
document.getElementById('devResume').addEventListener('click', function () { if (nextStep().end) { S = fresh(); go('home'); } setAuto(true); });
document.getElementById('devTipX').addEventListener('click', function () { tip(false); });
document.getElementById('devSpeed').addEventListener('click', function (e) { const b = e.target.closest('[data-speed]'); if (!b) return; setSpeed(b.dataset.speed); paintDev(autoOn()); });
document.addEventListener('pointerdown', function (e) { if (!devMenu.hidden && !dev.contains(e.target)) setMenu(false); }, true);
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !devMenu.hidden) { setMenu(false); devBtn.focus(); } });

document.getElementById('who').textContent = BUSINESS.name;
document.getElementById('spec').innerHTML = '<b>' + SPECIALIST.name + '</b><span>' + SPECIALIST.role + '</span><span>' + SPECIALIST.phone + '</span>';
/* A visit that will play by itself starts from the beginning; ?auto=0 keeps saved progress, ?stage=offers starts there. */
const startAt = STAGES.findIndex(function (x) { return x.id === Q.get('stage'); });
if (startAt >= 0) preset(startAt); else if (Q.get('auto') !== '0') S = fresh();
render();
initAuto({ next: nextStep, onChange: paintDev, onInterrupt: function () { tip(true); },
  onEnd: function () { tip(false); setMenu(false); if (!endBox.open) endBox.showModal(); },
  product: function (n) { return !dev.contains(n); } });
