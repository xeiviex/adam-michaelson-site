/* Bison customer portal prototype, second design. One customer, five flows: invited application, offers, closing,
   a live product and a further product. It starts as a text message on a phone, signs in with Face ID, and hands off
   to a browser, where each step is one turn of a conversation: the assistant's line types in, one block follows, and
   there is one main action. Finished turns fold to a line. Sample data in data.js; progress lives in this browser. */
import { BUSINESS, SITE, PREQUAL, SMS, INVOICING, BANK, EQUIPMENT, QUOTE, MIN_DEAL, PREFS, OFFERS, QUICKPAY, CLOSING_DOCS, SPECIALIST, STAGES, TURNS, ANSWERS } from './data.js?v=3';
import { quote, balanceAfter, clamp, recommend } from './calc.js?v=2';
import { mountProto } from '/bison/proto.js?v=1';
import { celebrate } from '/bison/fx.js?v=1';

const KEY = 'bison-customer-v2';
const PAID = 6;
const Q = new URLSearchParams(location.search);
const $ = function (id) { return document.getElementById(id); };
const stream = $('stream'), phone = $('phone'), web = $('web');
const reduced = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches; };
let S = fresh();
let busy = false;          // a line is typing or a scene is changing: auto-play waits
let typed = new Set();     // turns whose line has already typed in
let timers = [], typeGen = 0;

/* ---------- state ---------- */
function fresh() {
  return { scene: 'sms', turn: 0, equip: { description: '', vendor: '', price: 0, down: 0 }, quote: 0, manual: false, prefs: [], cfg: {}, pick: null, quickpay: false,
    docs: {}, signed: false, funded: 0, same: false, chat: [], tour: { offers: 0, acct: 0 } };
}
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.tour && s.equip) return s; } catch (e) { /* no storage */ } return fresh(); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }
const turnId = function () { return TURNS[S.turn].id; };
const at = function (id) { return TURNS.findIndex(function (t) { return t.id === id; }); };
function financed() { return Math.max(0, (+S.equip.price || 0) - (+S.equip.down || 0)); }
function cfgFor(o) {
  if (!S.cfg[o.id]) S.cfg[o.id] = { amount: clamp(Math.round(financed() / 10000) * 10000, o.min, o.max), term: o.terms.includes(60) ? 60 : o.terms[0] };
  return S.cfg[o.id];
}
function rows() { return OFFERS.map(function (o) { const c = cfgFor(o), q = quote(o, c.amount, c.term); return { id: o.id, lender: o.lender, payment: q.payment, cost: q.totalCost, days: o.fundDays, guarantee: o.guarantee, early: o.early }; }); }
function picked() {
  const o = OFFERS.find(function (x) { return S.pick && x.id === S.pick.offer; }) || OFFERS[0], c = S.pick || cfgFor(o);
  return { offer: o, amount: c.amount, term: c.term, q: quote(o, c.amount, c.term) };
}
/* Everything a visitor would have done before a given turn, for "jump to". */
function preset(id) {
  S = fresh(); S.scene = 'web'; S.turn = at(id); typed = new Set(TURNS.slice(0, S.turn).map(function (t) { return t.id; }));
  if (S.turn > at('need')) { S.equip = Object.assign({}, EQUIPMENT); S.quote = 2; }
  if (S.turn > at('prefs')) S.prefs = ['cost', 'noguarantee'];
  if (S.turn > at('offers')) { S.pick = { offer: 'caprock', amount: 1000000, term: 60 }; S.cfg.caprock = { amount: 1000000, term: 60 }; S.quickpay = true; S.tour.offers = 9; }
  if (S.turn > at('docs')) CLOSING_DOCS.forEach(function (d) { S.docs[d.id] = true; });
  if (S.turn > at('sign')) S.signed = true;
  if (S.turn > at('funding')) S.funded = 2;
}

/* ---------- helpers ---------- */
const money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
const short = function (n) { return n >= 1e6 ? '$' + (n / 1e6).toFixed(n % 1e6 ? 2 : 0).replace(/0$/, '') + 'M' : '$' + Math.round(n / 1000) + 'K'; };
const pct = function (n) { return n.toFixed(2) + '%'; };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function later(fn, ms) { const t = setTimeout(fn, ms); timers.push(t); return t; }
const check = '<svg class="ck" viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10.5 8.500 14.500 15.500 6"/></svg>';
const FACE = '<svg class="faceid" viewBox="0 0 48 48" aria-hidden="true"><path d="M4 15V9a5 5 0 0 1 5-5h6M33 4h6a5 5 0 0 1 5 5v6M44 33v6a5 5 0 0 1-5 5h-6M15 44H9a5 5 0 0 1-5-5v-6"/><path d="M16 18v4M32 18v4M24 18v8h-2.500M17 32a10 10 0 0 0 14 0"/></svg>';
const UP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V5M7 10l5-5 5 5M5 19h14"/></svg>';
const SPARK = '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.900 5.600L19.500 10.500l-5.600 1.900L12 18l-1.900-5.600L4.500 10.500l5.600-1.900z"/></svg>';
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('show'); }, 3400); }

/* Type a line the way a chat reply arrives. The whole line is laid out from the first frame, so nothing re-wraps. */
function typeInto(node, text, done) {
  const my = ++typeGen;
  if (reduced() || !text) { node.textContent = text; done(); return; }
  node.innerHTML = '<span class="ty"></span><span class="ty-rest" aria-hidden="true"></span>';
  const a = node.firstChild, b = node.lastChild; b.textContent = text; node.classList.add('typing');
  const total = Math.min(1700, Math.max(350, text.length * 15)), step = total / text.length; let i = 0;
  (function tick() {
    if (my !== typeGen || !node.isConnected) return;
    i = Math.min(text.length, i + Math.max(1, Math.ceil(9 / step)));
    a.textContent = text.slice(0, i); b.textContent = text.slice(i);
    if (i < text.length) return setTimeout(tick, Math.max(8, step));
    node.classList.remove('typing'); node.textContent = text; done();
  })();
}

/* ---------- small drawings ---------- */
function barChart() {
  const v = INVOICING.invoiced, max = Math.max.apply(null, v), w = 22, gap = 8, H = 64;
  return '<svg class="bars" viewBox="0 0 ' + (v.length * (w + gap) - gap) + ' ' + (H + 16) + '" role="img" aria-label="Monthly invoicing rose from $610,000 to $870,000 over twelve months">' +
    v.map(function (n, i) { const h = Math.round(n / max * H); return '<rect x="' + (i * (w + gap)) + '" y="' + (H - h) + '" width="' + w + '" height="' + h + '" rx="3"' + (i === v.length - 1 ? ' class="on"' : '') + '/>' + (i % 3 === 0 || i === v.length - 1 ? '<text x="' + (i * (w + gap) + w / 2) + '" y="' + (H + 13) + '">' + INVOICING.months[i] + '</text>' : ''); }).join('') + '</svg>';
}
function areaChart() {
  const v = BANK.daily, W = 300, H = 72, mn = 280, mx = 540;
  const pts = v.map(function (n, i) { return [(i / (v.length - 1) * W).toFixed(1), (H - (n - mn) / (mx - mn) * H).toFixed(1)]; });
  const line = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join('');
  const avgY = (H - (BANK.average / 1000 - mn) / (mx - mn) * H).toFixed(1);
  return '<svg class="area" viewBox="0 0 ' + W + ' ' + (H + 4) + '" role="img" aria-label="Daily balance over the last 90 days, between about $400,000 and $520,000"><path class="fill" d="' + line + 'L' + W + ' ' + H + 'L0 ' + H + 'Z"/><path class="avg" d="M0 ' + avgY + 'H' + W + '"/><path class="line" d="' + line + '"/><circle cx="' + pts[pts.length - 1][0] + '" cy="' + pts[pts.length - 1][1] + '" r="3.500"/></svg>';
}

/* ---------- the turns ---------- */
/* Each returns { say, wide?, block, done }: the assistant's line, the block under it, and the one-line summary once past. */
const VIEW = {
  know: function () {
    return { say: 'Hi ' + BUSINESS.first + '. Because you already run your payments through Bison, I know most of what a lender would ask. Here it is. Tell me if anything looks off.',
      done: 'What we know: ' + short(8760000) + ' invoiced in 12 months, ' + BANK.name + ' connected',
      block: '<div class="hero"><p class="lab">Pre-qualified for up to</p><p class="amt">' + money(PREQUAL) + '</p><p class="fine">An estimate from your payments history. Checking your options does not affect your credit.</p></div>' +
        '<div class="know"><section class="panel"><div class="ph"><h3>Invoicing</h3><span class="pill">Up ' + INVOICING.growth + '% on last year</span></div>' + barChart() +
        '<dl class="stats"><div><dt>Invoiced, 12 months</dt><dd>$8.76M</dd></div><div><dt>Customers paying you</dt><dd>' + INVOICING.customers + '</dd></div><div><dt>Days to get paid</dt><dd>' + INVOICING.daysToPay + '</dd></div></dl></section>' +
        '<section class="panel"><div class="ph"><h3>' + BANK.name + ' <span>·· ' + BANK.mask + '</span></h3><span class="pill">Connected</span></div>' + areaChart() +
        '<dl class="stats"><div><dt>Balance today</dt><dd>' + short(BANK.balance) + '</dd></div><div><dt>Average daily balance</dt><dd>' + short(BANK.average) + '</dd></div><div><dt>Coming in each month</dt><dd>' + short(BANK.revenue) + ' <i class="up">+' + BANK.trend + '%</i></dd></div></dl></section></div>' +
        '<div class="acts"><button class="btn pri" data-act="next">That’s right</button><button class="btn ghost" data-act="note" data-msg="In the full product you would connect another account here, and lenders would consider it too.">Add another operating account</button><button class="link" data-act="note" data-msg="In the full product you would correct it here, and I would re-check your options.">Something’s wrong</button></div>' };
  },
  business: function () {
    return { say: 'Are these details still right?', done: BUSINESS.legal + ', details confirmed',
      block: '<dl class="facts"><div><dt>Legal name</dt><dd>' + BUSINESS.legal + '</dd></div><div><dt>Based in</dt><dd>' + BUSINESS.city + '</dd></div><div><dt>In business since</dt><dd>' + BUSINESS.founded + '</dd></div><div><dt>Employees</dt><dd>' + BUSINESS.employees + '</dd></div><div><dt>Owner</dt><dd>' + BUSINESS.owner + '</dd></div></dl>' +
        '<div class="acts"><button class="btn pri" data-act="next">Yes, all correct</button><button class="btn ghost" data-act="note" data-msg="In the full product each detail is editable here.">Fix something</button></div>' };
  },
  /* Nothing here is known in advance. The customer hands over the seller's quote and the assistant reads it, or
     they type the details themselves. */
  need: function () {
    const e = S.equip, fin = financed(), low = fin > 0 && fin < MIN_DEAL, ready = e.description && e.vendor && fin >= MIN_DEAL, read = S.quote === 2;
    const tag = read ? '<i class="src">from your quote</i>' : '';
    const form = '<div class="form' + (read ? ' filled' : '') + '"><label class="f wide">What are you buying?' + tag + '<input data-f="description" value="' + esc(e.description) + '"></label><label class="f wide">Who from?' + tag + '<input data-f="vendor" value="' + esc(e.vendor) + '"></label>' +
      '<label class="f">Price' + tag + '<span class="in-money"><input data-f="price" inputmode="numeric" value="' + (e.price ? esc(e.price) : '') + '"></span></label><label class="f">Your down payment' + tag + '<span class="in-money"><input data-f="down" inputmode="numeric" value="' + (e.down ? esc(e.down) : '') + '"></span></label></div>' +
      '<p class="sum">Amount to finance <b id="fin">' + money(fin) + '</b></p><p class="warn" id="low"' + (low ? '' : ' hidden') + '>Bison financing starts at ' + money(MIN_DEAL) + '. Raise the amount to continue.</p>' +
      '<div class="acts"><button class="btn pri" id="neednext" data-act="next"' + (ready ? '' : ' disabled') + '>' + (read ? 'That’s right' : 'Continue') + '</button></div>';
    const chip = '<div class="file' + (read ? ' ok' : ' busy') + '"><span class="file-ic">PDF</span><div><b>' + QUOTE.file + '</b><span>' + (read ? 'Read. Check what I found below.' : 'Reading your quote…') + '</span></div>' + (read ? '<span class="got">' + check + 'Read</span>' : '<span class="spin"></span>') + '</div>';
    return { say: 'What would you like to finance? If you have a quote from the seller, add it and I’ll read it so you don’t have to type.', done: '',
      block: S.quote ? chip + (read ? form : '') : S.manual ? form :
        '<button class="drop" data-act="quote"><span class="drop-ic">' + UP + '</span><b>Add the seller’s quote</b><span>A photo or a PDF</span></button><div class="acts"><button class="link" data-act="manual">I’ll type it in instead</button></div>' };
  },
  prefs: function () {
    const names = S.prefs.map(function (p) { return PREFS.find(function (x) { return x.id === p; }).label.toLowerCase(); });
    return { say: 'What matters most to you in this financing? Pick up to two, most important first. I’ll use them to weigh your offers.', done: 'What matters: ' + (names.join(', then ') || 'lowest total cost'),
      block: '<div class="choices" role="group" aria-label="What matters most">' + PREFS.map(function (p) { const i = S.prefs.indexOf(p.id); return '<button class="choice" data-act="pref" data-pref="' + p.id + '" aria-pressed="' + (i >= 0) + '">' + (i >= 0 ? '<b>' + (i + 1) + '</b>' : '') + p.label + '</button>'; }).join('') + '</div>' +
        '<div class="acts"><button class="btn pri" data-act="next"' + (S.prefs.length ? '' : ' disabled') + '>Continue</button></div>' };
  },
  consent: function () {
    return { say: 'Last thing. To get real offers I need your permission for three things.', done: 'Permission given',
      block: '<ul class="terms"><li>' + check + '<span><b>A soft credit check</b> on the business and on you. It does not affect your score.</span></li><li>' + check + '<span><b>Sharing your application</b> with the lenders I match you to, and nobody else.</span></li><li>' + check + '<span><b>Electronic documents</b> and disclosures.</span></li></ul>' +
        '<div class="acts"><button class="btn pri" data-act="next">I agree. Find my offers</button></div>' };
  },
  working: function () {
    return { say: 'On it. This takes a few seconds.', done: 'Three lenders matched in a few seconds',
      block: '<div class="relay"><p class="relay-now" id="relayNow" role="status">Submitting your application…</p><div class="relay-bar"><i></i></div></div>' };
  },
  offers: function () {
    const R = rows(), rec = recommend(R, S.prefs), names = S.prefs.map(function (p) { return PREFS.find(function (x) { return x.id === p; }).label.toLowerCase(); });
    const best = OFFERS.find(function (o) { return o.id === rec.id; });
    const p = S.pick ? picked() : null;
    return { wide: true, say: 'Three lenders approved you. You told me ' + names.join(' matters most, then ') + (names.length > 1 ? '' : ' matters most') + '. On that basis ' + best.lender + ' fits best. Here is the reasoning, and you can change any number.',
      done: p ? 'You chose ' + p.offer.lender + ': ' + money(p.amount) + ' over ' + p.term + ' months' + (S.quickpay ? ', plus a QuickPay line' : '') : '',
      block: '<div class="why"><h3>' + SPARK + 'Why ' + best.lender + '</h3><ul>' + rec.reasons.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul><p class="fine">Worked out from your two priorities and the numbers below. Change an amount or term and I’ll weigh them again.</p></div>' +
        '<div class="offers">' + OFFERS.map(function (o, i) {
          const c = cfgFor(o), q = quote(o, c.amount, c.term), top = o.id === rec.id;
          return '<article class="offer' + (top ? ' best' : '') + '" data-offer="' + o.id + '">' + (top ? '<span class="tag">Best fit for you</span>' : '') + '<h3>' + o.lender + '</h3><p class="fine">' + o.kind + '</p>' +
            '<p class="pay"><b data-o="payment">' + money(q.payment) + '</b> a month</p>' +
            '<label class="rng">Amount <b data-o="amount">' + money(c.amount) + '</b><input type="range" min="' + o.min + '" max="' + o.max + '" step="10000" value="' + c.amount + '" data-r="' + o.id + '" aria-label="Amount from ' + o.lender + '"></label>' +
            '<div class="segs" role="group" aria-label="Term">' + o.terms.map(function (t) { return '<button data-act="term" data-offer="' + o.id + '" data-t="' + t + '" aria-pressed="' + (c.term === t) + '">' + t + ' mo</button>'; }).join('') + '</div>' +
            '<dl class="rows"><div><dt>Total cost of financing</dt><dd data-o="cost">' + money(q.totalCost) + '</dd></div><div><dt>Rate</dt><dd data-o="rate">' + pct(q.rate) + '</dd></div><div><dt>Estimated APR</dt><dd data-o="apr">' + pct(q.apr) + '</dd></div><div><dt>Money to your seller</dt><dd>' + o.fundDays + ' days</dd></div><div><dt>Personal guarantee</dt><dd>' + (o.guarantee ? 'Yes' : 'No') + '</dd></div></dl>' +
            '<button class="btn ' + (top ? 'pri' : 'ghost') + ' full" data-act="pick" data-offer="' + o.id + '">Choose ' + o.lender.split(' ')[0] + '</button></article>';
        }).join('') + '</div>' +
        '<div class="addon"><div><span class="pill attn">Also for you</span><h3>' + QUICKPAY.name + ' up to ' + money(QUICKPAY.limit) + '</h3><p>' + QUICKPAY.blurb + '</p></div><button class="btn attn' + (S.quickpay ? ' on' : '') + '" data-act="quickpay" aria-pressed="' + S.quickpay + '">' + (S.quickpay ? check + 'Added' : 'Add it') + '</button></div>' };
  },
  docs: function () {
    const p = picked(), held = function (d) { return d.have && S.quote === 2; }, all = CLOSING_DOCS.every(function (d) { return held(d) || S.docs[d.id]; });
    return { say: 'Good choice. ' + p.offer.lender + ' needs three documents.' + (S.quote === 2 ? ' I already have the quote you gave me, so there are two for you.' : ''), done: '',
      block: '<ul class="docs">' + CLOSING_DOCS.map(function (d) { const ok = held(d) || S.docs[d.id]; return '<li class="' + (ok ? 'ok' : '') + '"><div><b>' + d.name + '</b><span>' + (held(d) ? d.hint : d.ask || d.hint) + '</span></div>' + (ok ? '<span class="got">' + check + (held(d) ? 'I have it' : 'Checked') + '</span>' : '<button class="btn ghost" data-act="doc" data-doc="' + d.id + '">Add</button>') + '</li>'; }).join('') + '</ul>' +
        '<div class="acts"><button class="btn pri" data-act="next"' + (all ? '' : ' disabled') + '>Continue to signing</button></div>' };
  },
  sign: function () {
    const p = picked();
    return { say: 'Here is your agreement in plain English. Ask me about anything in it before you sign.', done: 'Agreement signed with your passkey',
      block: '<div class="plain"><p>You borrow <b>' + money(p.amount) + '</b> from ' + p.offer.lender + ' and repay <b>' + money(p.q.payment) + ' a month for ' + p.term + ' months</b> at ' + pct(p.q.rate) + '.</p><p>A one-time origination fee of ' + money(p.q.fee) + ' comes out of the amount paid to ' + esc(S.equip.vendor) + '.</p><p>The lender holds a first lien on the equipment until the loan is repaid' + (p.offer.guarantee ? ', and you guarantee it personally' : '') + '.</p><button class="link" data-act="note" data-msg="The full 14-page agreement opens here in the real product.">Read the full agreement</button></div>' +
        '<div class="acts"><button class="btn pri" data-act="sign">' + FACE + 'Sign with your passkey</button></div>' };
  },
  funding: function () {
    const p = picked(), steps = ['Agreement signed', p.offer.lender + ' final review', 'Money sent to ' + esc(S.equip.vendor)];
    if (S.funded < 2) return { say: 'Signed. I’ve sent everything to ' + p.offer.lender + ' and I’ll text you the moment it funds.', done: '',
      block: '<ol class="track">' + steps.map(function (s, i) { const st = i < S.funded ? 'done' : i === S.funded ? 'now' : ''; return '<li class="' + st + '"><span>' + (st === 'done' ? check : '') + '</span>' + s + '</li>'; }).join('') + '</ol>' };
    /* The one screen in the journey that looks like nothing else: the moment the money moves. */
    return { say: 'Congratulations, ' + BUSINESS.first + '. It’s done.', done: 'Funded: ' + money(p.amount) + ' sent to ' + esc(S.equip.vendor),
      block: '<section class="funded"><span class="funded-seal">' + check + '</span><p class="funded-k">You’re funded</p>' +
        '<p class="funded-amt" id="fundAmt" data-to="' + p.amount + '">' + money(p.amount) + '</p><p class="funded-to">is on its way to <b>' + esc(S.equip.vendor) + '</b></p>' +
        '<ul class="funded-steps">' + steps.map(function (s) { return '<li>' + check + s + '</li>'; }).join('') + '</ul>' +
        '<dl class="funded-rows"><div><dt>Lender</dt><dd>' + p.offer.lender + '</dd></div><div><dt>Term</dt><dd>' + p.term + ' months</dd></div><div><dt>Payment</dt><dd>' + money(p.q.payment) + ' a month</dd></div><div><dt>First payment</dt><dd>January 15</dd></div></dl>' +
        '<button class="btn light" data-act="next">Go to my account</button><p class="funded-fine">Payments come from your account ending ' + BANK.mask + ', automatically.</p></section>' };
  },
  account: function () {
    const p = picked(), bal = balanceAfter(p.amount, p.q.rate, p.term, PAID), paid = Math.round((1 - bal / p.amount) * 100);
    return { say: 'Welcome back, ' + BUSINESS.first + '. Everything is on track. Your next payment goes out July 15.', done: 'Your account: ' + money(bal) + ' balance, on time',
      pre: '<p class="gap">Six months later</p>', block: '<div class="acct"><div class="ph"><div><h3>' + p.offer.kind + ', ' + p.offer.lender + '</h3><p class="fine">' + esc(S.equip.description) + '</p></div><span class="pill">On time</span></div>' +
        '<div class="two"><div><p class="lab">Balance</p><p class="fig">' + money(bal) + '</p><div class="meter" role="img" aria-label="' + paid + ' percent repaid"><i style="width:' + paid + '%"></i></div><p class="fine">' + paid + '% repaid of ' + money(p.amount) + '</p></div><div><p class="lab">Next payment</p><p class="fig">' + money(p.q.payment) + '</p><p class="fine">July 15, automatically</p></div></div>' +
        '<details id="hist"><summary>Payment history</summary><ul class="hist">' + ['Jun', 'May', 'Apr', 'Mar', 'Feb', 'Jan'].map(function (m) { return '<li><span>' + m + ' 15</span><span>' + money(p.q.payment) + '</span><span class="got">' + check + 'On time</span></li>'; }).join('') + '</ul></details></div>' +
        (S.quickpay ? '<div class="acct slim"><div class="ph"><div><h3>' + QUICKPAY.name + '</h3><p class="fine">$312,400 in use of ' + money(QUICKPAY.limit) + '</p></div><span class="pill">Active</span></div></div>' : '') +
        '<p class="fine">Need a payoff quote, a new payment date, or a person? Ask me, bottom right.</p><div class="acts"><button class="btn pri" data-act="next">See what’s new for you</button></div>' };
  },
  more: function () {
    return { say: S.same ? 'Then you’re set. I’m matching lenders for another $600,000 now, and you’ll see offers in a moment, the same way as before.' : 'You now qualify for another $600,000 of equipment financing. You’ve made six payments on time and your invoicing is up 22% since you funded.', done: '',
      block: S.same ? '<ul class="work done"><li>Using the documents and bank connection already on file</li><li>Matching lenders</li></ul>' :
        '<dl class="facts"><div><dt>Payments made on time</dt><dd>6 of 6</dd></div><div><dt>Invoicing since funding</dt><dd>+22%</dd></div><div><dt>Pre-approved</dt><dd>$600,000</dd></div></dl><p>Has anything important changed since December, such as ownership or other borrowing?</p>' +
        '<div class="acts"><button class="btn pri" data-act="same">Nothing has changed</button><button class="btn ghost" data-act="note" data-msg="In the full product you would tell me what changed, and I would ask only about that.">Something has</button></div>' };
  }
};

/* ---------- render ---------- */
/* Once funded there is no path left to follow, so the nav becomes a short account menu. */
const MENU = [['Overview', 'account'], ['Loans', ''], ['Payments', 'history'], ['Documents', ''], ['Offers', 'more']];
function renderPath() {
  const t = TURNS[S.turn], total = STAGES.length, acct = t.stage === 4;
  $('life').dataset.mode = acct ? 'account' : 'path';
  $('roadTitle').textContent = acct ? 'Your account' : 'Your path to funding';
  if (acct) {
    $('road').innerHTML = MENU.map(function (m) { const on = (m[1] === 'account' && t.id === 'account') || (m[1] === 'more' && t.id === 'more'); return '<li><button data-act="menu" data-to="' + m[1] + '" data-name="' + m[0] + '"' + (on ? ' aria-current="page"' : '') + '>' + m[0] + '</button></li>'; }).join('');
    $('strip').innerHTML = ''; return;
  }
  $('road').innerHTML = STAGES.map(function (st, i) {
    const state = i < t.stage ? 'done' : i === t.stage ? 'cur' : '';
    return '<li class="' + state + '"><span class="dot">' + (state === 'done' ? check : i + 1) + '</span><div><b>' + st.name + '</b><em>' + st.note + '</em>' +
      (state === 'cur' && st.subs.length ? '<ul>' + st.subs.map(function (s, j) { return '<li class="' + (j < t.sub ? 'done' : j === t.sub ? 'cur' : '') + '">' + s + '</li>'; }).join('') + '</ul>' : '') + '</div></li>';
  }).join('');
  const st = STAGES[t.stage];
  $('strip').innerHTML = '<span><b>Step ' + (t.stage + 1) + ' of ' + total + '</b> ' + st.name + (st.subs[t.sub] ? ' · ' + st.subs[t.sub] : '') + '</span><i style="--p:' + ((t.stage + (st.subs.length ? (t.sub + 1) / st.subs.length : 1)) / total * 100) + '%"></i>';
}
/* arrive: 'jump' starts the conversation afresh at this turn; true adds the turn below what is already there and
   scrolls it up into place; false redraws the current turn where it stands (a choice was made inside it). */
function render(arrive) {
  typeGen++;
  document.documentElement.dataset.scene = S.scene;
  if (S.scene !== 'web') return renderPhone();
  renderPath();
  const cur = TURNS[S.turn], v = VIEW[cur.id](), fresh1 = !typed.has(cur.id), old = $('turn');
  const html = '<section class="turn' + (v.wide ? ' wide' : '') + (arrive === true ? ' pending' : '') + '" id="turn"><div class="say">' + SPARK + '<p id="say"></p></div><div class="block' + (fresh1 ? ' hold' : '') + '" id="block">' + v.block + '</div></section>';
  if (arrive === true && old) { settle(old); stream.insertAdjacentHTML('beforeend', (v.pre || '') + html); }
  else if (arrive === false && old) old.outerHTML = html;
  else stream.innerHTML = (v.pre || '') + html;
  const say = $('say'), block = $('block'), turn = $('turn');
  /* Strict order: the page finishes scrolling, then the line types in, then the block under it fades in. */
  const travel = arrive !== false ? glide(arrive === true) : 0;
  if (!fresh1) { say.textContent = v.say; turn.classList.remove('pending'); busy = false; if (cur.id === 'working') runWorking(); }
  else {
    busy = true; typed.add(cur.id);
    later(function () {
      turn.classList.remove('pending');
      typeInto(say, v.say, function () { block.classList.remove('hold'); if (cur.id === 'working') later(runWorking, 300); later(function () { busy = false; }, 420); });
    }, arrive === true ? travel + 120 : 120);
  }
  if (cur.id === 'funding' && S.funded < 2) later(function () { S.funded += 1; save(); if (S.funded === 2) typed.delete('funding'); render(false); }, 2300);
  if (cur.id === 'funding' && S.funded === 2 && fresh1) later(cheer, reduced() ? 0 : 1250);
}
/* A finished turn stays exactly as it was left, but can no longer be used: it is now part of the conversation above. */
function settle(turn) {
  turn.removeAttribute('id'); turn.classList.remove('pending'); turn.classList.add('was');
  turn.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
  turn.querySelectorAll('button, input').forEach(function (n) { n.disabled = true; delete n.dataset.act; });
  turn.querySelectorAll('.typing').forEach(function (n) { n.classList.remove('typing'); });
}
/* Scroll the conversation up until the new turn rests under the header. The finished turn is seen travelling up and
   out; the new one rises into view beneath it. The easing is this code's own, so it is the same in every browser. */
let glideGen = 0;
function glide(animate) {
  const turn = $('turn'), rest = window.innerWidth > 760 ? 92 : 112, my = ++glideGen;
  const from = window.scrollY, to = Math.max(0, from + turn.getBoundingClientRect().top - rest);
  if (!animate || reduced() || Math.abs(to - from) < 2) { window.scrollTo(0, to); return 0; }
  const dur = Math.max(520, Math.min(950, 380 + Math.abs(to - from) * 0.75)), t0 = performance.now();
  (function tick(t) {
    if (my !== glideGen) return;
    const k = Math.min(1, (t - t0) / dur), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    window.scrollTo(0, from + (to - from) * e);
    if (k < 1) requestAnimationFrame(tick);
  })(t0);
  return dur;
}
/* About five seconds: the application goes out, each lender reviews it, and the offers come back one by one. */
function runWorking() {
  const now = $('relayNow'); if (!now) return;
  $('turn').querySelector('.relay').classList.add('go');
  const tell = function (t) { now.classList.add('swap'); later(function () { now.textContent = t; now.classList.remove('swap'); }, 180); };
  later(function () { tell('Communicating with lenders…'); }, 1400);
  later(function () { tell('Gathering your offers…'); }, 3000);
  later(function () { tell('Three offers are ready.'); }, 4100);
  later(function () { advance(); }, 4700);
}
/* Funded: the amount counts up while confetti and fireworks go off, once. */
function cheer() {
  const n = $('fundAmt'); if (!n) return;
  celebrate();
  if (reduced()) return;
  const to = +n.dataset.to, t0 = performance.now(), dur = 1500;
  (function tick(t) { if (!n.isConnected) return; const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); n.textContent = money(Math.round(to * e / 1000) * 1000); if (k < 1) requestAnimationFrame(tick); else n.textContent = money(to); })(t0);
}
/* The action just taken shows as done (its button takes a tick), stays put for a beat, and then the conversation
   scrolls up to make room for the next turn. Nothing fades out. */
function advance(el) {
  const step = function () { S.turn = Math.min(TURNS.length - 1, S.turn + 1); save(); render(true); };
  if (reduced() || !$('turn')) return step();
  busy = true;
  if (el && el.classList) { el.classList.add('chosen'); $('turn').classList.add('was'); }
  later(step, el ? 420 : 160);
}

/* ---------- the phone: a text message, then Face ID, then the hand-off to a browser ---------- */
function renderPhone() {
  const face = S.scene !== 'sms';
  $('screen').innerHTML = '<div class="ios-bar"><span>9:41</span><span class="ios-r"><i></i><i></i><b></b></span></div>' +
    '<header class="msg-h"><span class="back">‹</span><div><span class="msg-av"></span><b>' + SMS.from + '</b></div><span></span></header>' +
    '<div class="thread"><p class="when">Text Message · ' + SMS.time + '</p><div class="bub" id="bub"><p>' + esc(SMS.text) + '</p></div>' +
    '<button class="sms-link" id="smsLink" data-act="openlink"><span class="lk-img"><img src="/bison/img/bison-logo-white.svg" alt=""><i>Up to ' + short(PREQUAL) + '</i></span><span class="lk-t"><b>' + SMS.linkTitle + '</b><em>' + SITE + '</em></span></button></div>' +
    '<div class="msg-in"><span>+</span><p>Text Message</p></div>' +
    '<div class="sheet' + (face ? ' up' : '') + '" id="sheet"><div class="grab"></div>' + FACE + '<h2>Sign in</h2><p>Use Face ID to sign in to <b>' + SITE + '</b> with your passkey.</p><div class="who"><span>' + BUSINESS.initials + '</span><div><b>' + BUSINESS.owner + '</b><em>' + BUSINESS.name + '</em></div></div><button class="ios-btn" id="passkeyGo" data-act="faceid">Continue</button></div>';
  busy = S.scene === 'sms';
  if (S.scene === 'sms') later(function () { busy = false; }, 1500);
}
function faceThen(done) {
  const o = $('scan'); o.hidden = false; o.className = 'scan';
  busy = true;
  later(function () { o.classList.add('ok'); }, 1250);
  later(function () { o.hidden = true; done(); }, 2050);
}
function handoff() {
  S.scene = 'handoff'; document.documentElement.dataset.scene = 'handoff'; busy = true;
  later(function () { S.scene = 'web'; save(); render('jump'); window.scrollTo(0, 0); document.documentElement.classList.add('arrived'); later(function () { $('life').classList.add('on'); }, 500); }, 1500);
}

/* ---------- assistant ---------- */
/* `fresh` marks the newest bubble so that it alone rises into place; everything above it stays still. */
function renderChat(fresh) {
  $('chatLog').innerHTML = '<div class="cm a"><p>Ask me anything about your financing. I can also get you a person.</p></div>' + S.chat.map(function (m, i) { return '<div class="cm ' + m.who + (fresh && i === S.chat.length - 1 ? ' new' : '') + '"><p>' + esc(m.text) + '</p></div>'; }).join('');
  $('chatLog').scrollTop = 1e6;
}
function openChat(open) { document.documentElement.classList.toggle('chatting', open); $('chat').classList.toggle('open', open); $('askBtn').setAttribute('aria-expanded', String(open)); if (open) { renderChat(); if (window.innerWidth > 760) $('askInput').focus({ preventScroll: true }); } }
/* Like any chat: your message rises into place, three dots show while the assistant thinks, then the whole reply
   rises into place at once. */
function ask(text) {
  text = text.trim(); if (!text || busy === 'chat') return;
  S.chat.push({ who: 'u', text: text }); $('askInput').value = ''; $('askSend').disabled = true; renderChat(true);
  const reply = ANSWERS.find(function (a) { return a[0].test(text); })[1], log = $('chatLog');
  busy = 'chat';
  later(function () { log.insertAdjacentHTML('beforeend', '<div class="cm a new think" role="status" aria-label="Bison is typing"><span class="dots"><i></i><i></i><i></i></span></div>'); log.scrollTop = 1e6; }, 420);
  later(function () { S.chat.push({ who: 'a', text: reply }); save(); renderChat(true); busy = false; }, 420 + Math.min(2200, 900 + reply.length * 6));
}

/* ---------- actions ---------- */
const ACTS = {
  openlink: function () { S.scene = 'faceid'; save(); $('sheet').classList.add('up'); },
  faceid: function () { faceThen(handoff); },
  next: function (d, el) { advance(el); },
  note: function (d) { toast(d.msg); },
  quote: function () { S.quote = 1; busy = true; save(); render(false); later(function () { S.quote = 2; S.equip = Object.assign({}, EQUIPMENT); S.cfg = {}; save(); render(false); busy = true; later(function () { busy = false; }, 1500); }, 2300); },
  manual: function () { S.manual = true; save(); render(false); },
  pref: function (d) { const i = S.prefs.indexOf(d.pref); if (i >= 0) S.prefs.splice(i, 1); else if (S.prefs.length < 2) S.prefs.push(d.pref); else S.prefs[1] = d.pref; S.cfg = {}; save(); render(false); },
  term: function (d) { const o = OFFERS.find(function (x) { return x.id === d.offer; }); cfgFor(o).term = +d.t; save(); render(false); },
  quickpay: function () { S.quickpay = !S.quickpay; save(); render(false); },
  pick: function (d, el) { const o = OFFERS.find(function (x) { return x.id === d.offer; }), c = cfgFor(o); S.pick = { offer: o.id, amount: c.amount, term: c.term }; advance(el); },
  doc: function (d) { S.docs[d.doc] = true; save(); render(false); },
  sign: function () { faceThen(function () { S.signed = true; S.funded = 0; busy = false; advance(); }); },
  same: function () { S.same = true; save(); typed.delete('more'); render(false); },
  asktoggle: function () { openChat(!$('chat').classList.contains('open')); },
  asksend: function () { ask($('askInput').value); },
  path: function () { $('life').classList.toggle('open'); },
  menu: function (d) {
    if (d.to === 'account' || d.to === 'more') { if (turnId() !== d.to) { S.turn = at(d.to); save(); render('jump'); } return; }
    if (d.to === 'history') { if (turnId() !== 'account') { S.turn = at('account'); save(); render('jump'); } const h = $('hist'); if (h) { h.open = true; h.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }); } return; }
    toast(d.name + ' opens here in the full product.');
  }
};
document.addEventListener('click', function (ev) {
  const b = ev.target.closest('[data-act]');
  if (!b || b.disabled) return;
  ACTS[b.dataset.act](b.dataset, b);
});
document.addEventListener('input', function (ev) {
  const t = ev.target;
  if (t.dataset.f) {
    S.equip[t.dataset.f] = (t.dataset.f === 'price' || t.dataset.f === 'down') ? +String(t.value).replace(/[^0-9.]/g, '') || 0 : t.value;
    const fin = financed(), low = fin > 0 && fin < MIN_DEAL; $('fin').textContent = money(fin); $('low').hidden = !low; $('neednext').disabled = !(S.equip.description && S.equip.vendor && fin >= MIN_DEAL); S.cfg = {};
  } else if (t.dataset.r) {
    const o = OFFERS.find(function (x) { return x.id === t.dataset.r; }), c = cfgFor(o); c.amount = +t.value;
    const q = quote(o, c.amount, c.term), card = $('turn').querySelector('.offer[data-offer="' + o.id + '"]'), set = function (k, v) { card.querySelector('[data-o="' + k + '"]').textContent = v; };
    set('payment', money(q.payment)); set('amount', money(c.amount)); set('cost', money(q.totalCost)); set('rate', pct(q.rate)); set('apr', pct(q.apr));
  } else if (t.id === 'askInput') { $('askSend').disabled = !t.value.trim(); return; } else return;
  save();
});
/* The recommendation depends on every offer, so weigh them again once a slider is let go. */
document.addEventListener('change', function (ev) { if (ev.target.dataset.r) { const id = ev.target.dataset.r; render(false); const n = $('turn').querySelector('[data-r="' + id + '"]'); if (n) n.focus({ preventScroll: true }); } });
$('askForm').addEventListener('submit', function (e) { e.preventDefault(); ask($('askInput').value); });

/* ---------- auto-play: the one thing a person would do next ---------- */
function nextStep() {
  if (busy) return { wait: 150 };
  if (S.scene === 'sms') return { tap: '#smsLink', read: 5200 };
  if (S.scene === 'faceid') return { tap: '#passkeyGo', read: 2400 };
  if (S.scene !== 'web') return { wait: 150 };
  const id = turnId(), t = S.tour;
  if (id === 'know') return { tap: '#block .btn.pri', read: 7500 };
  if (id === 'business') return { tap: '#block .btn.pri', read: 3200 };
  if (id === 'need') return S.quote === 2 ? { tap: '#neednext', read: 3600 } : S.quote ? { wait: 200 } : S.manual ? { end: true } : { tap: '[data-act=quote]', read: 4200 };
  if (id === 'prefs') {
    if (!S.prefs.includes('cost')) return { tap: '[data-pref=cost]', read: 3000 };
    if (!S.prefs.includes('noguarantee')) return { tap: '[data-pref=noguarantee]', read: 1300 };
    return { tap: '#block .btn.pri', read: 1500 };
  }
  if (id === 'consent') return { tap: '#block .btn.pri', read: 4200 };
  if (id === 'working') return { wait: 200 };
  if (id === 'offers') {
    const bump = function () { t.offers += 1; save(); };
    if (t.offers === 0) return { slide: '[data-r=caprock]', to: 1000000, read: 9000, after: bump };
    if (!S.quickpay) return { tap: '[data-act=quickpay]', read: 3200 };
    return { tap: '[data-act=pick][data-offer=caprock]', read: 2600 };
  }
  if (id === 'docs') return CLOSING_DOCS.every(function (d) { return (d.have && S.quote === 2) || S.docs[d.id]; }) ? { tap: '#block .btn.pri', read: 1800 } : { tap: '.docs [data-act=doc]', read: Object.keys(S.docs).length ? 1400 : 4200 };
  if (id === 'sign') return { tap: '[data-act=sign]', read: 5200 };
  if (id === 'funding') return S.funded === 2 ? { tap: '.funded .btn', read: 7500 } : { wait: 200 };
  if (id === 'account') {
    const bump = function () { t.acct += 1; save(); }, open = $('chat').classList.contains('open');
    if (t.acct === 0) return open ? { type: '#askInput', text: 'Can I get a payoff quote?', read: 900, after: bump } : { tap: '#askBtn', read: 5200 };
    if (t.acct === 1) return { tap: '#askSend', read: 500, after: bump };
    if (open) return { tap: '#askClose', read: 6500 };
    return { tap: '#block .btn.pri', read: 1800 };
  }
  if (id === 'more' && !S.same) return { tap: '[data-act=same]', read: 5200 };
  return { end: true, read: 4800 };
}

$('who').textContent = BUSINESS.name; $('av').textContent = BUSINESS.initials; $('addr').textContent = SITE;
const start = Q.get('turn');
if (at(start) >= 0) preset(start); else if (Q.get('auto') === '0') { S = load(); if (S.scene === 'web') typed = new Set(TURNS.slice(0, S.turn + 1).map(function (t) { return t.id; })); }
if (S.scene === 'faceid' || S.scene === 'handoff') S.scene = 'sms';
if (S.scene === 'web') { document.documentElement.classList.add('arrived'); $('life').classList.add('on'); }
render('jump');
mountProto({
  intro: 'A walkthrough of the Bison customer experience, from a text message to a funded loan.',
  jumps: [{ id: 'sms', label: 'Text message' }, { id: 'know', label: 'Application' }, { id: 'offers', label: 'Offers' }, { id: 'docs', label: 'Closing' }, { id: 'account', label: 'Account' }, { id: 'more', label: 'More for you' }],
  jump: function (id) { timers.forEach(clearTimeout); timers = []; openChat(false); if (id === 'sms') { S = fresh(); typed = new Set(); document.documentElement.classList.remove('arrived'); $('life').classList.remove('on'); } else { preset(id); document.documentElement.classList.add('arrived'); $('life').classList.add('on'); } save(); render('jump'); },
  restart: function () { timers.forEach(clearTimeout); timers = []; openChat(false); S = fresh(); typed = new Set(); busy = false; document.documentElement.classList.remove('arrived'); $('life').classList.remove('on'); save(); render('jump'); window.scrollTo(0, 0); },
  next: nextStep,
  end: { title: 'That’s the end of the walkthrough', body: 'You have seen one customer go from a text message to a funded loan, a live account and a second offer, with an assistant doing the work.' }
});
