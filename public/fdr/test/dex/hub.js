<<<<<<< HEAD
import * as PD from './payday.js?v=fdrtest8';
import {celebrate} from './celebrate.js?v=1';
import {preview} from './preview.js?v=fdrtest8';
import { bankMark } from './banks.js?v=fdrtest8';
import { apply } from './applications.js?v=fdrtest8';
/* The account hub: where a client lands after enrolling. Shared by /achieve1 and /fdr (brand colors come from the page).
   It is a home for all their money, with the climb out of debt at the center. Everything here is sample data.
   Entry point: openHub(ctx). ctx = { B, data, plaidLink, firstName, onExit }.  Not called "dashboard" anywhere on purpose. */
import { h, $, $$, sleep, isPaused, reduced, icon, esc, speed } from './dom.js?v=fdrtest8';
import { cursorTo, cursorRing, cursorPlan } from './cursor.js?v=fdrtest8';
const V = 'fdrtest8';
const LIV = new URL('./liv.webp', import.meta.url).href + '?v=' + V;
const livImg = (cls) => h('img', { class: 'liv-img' + (cls ? ' ' + cls : ''), src: LIV, alt: '' });
import * as M from './model.js?v=fdrtest8';
import * as MT from './mountains/mountains.js?v=mt7';
import { goalsSection, activitySection, reorderByText, goalOrderList, applyGoalOrder, goalRanks } from './climb.js?v=fdrtest8';
import { journeyCard, journeySheet, checkinSheet, goalCard, myGoalsCard } from './journey.js?v=fdrtest8';
=======
import * as PD from './payday.js?v=fdrtest4';
import {celebrate} from './celebrate.js?v=1';
import {preview} from './preview.js?v=fdrtest4';
import { bankMark } from './banks.js?v=fdrtest4';
import { apply } from './applications.js?v=fdrtest4';
/* The account hub: where a client lands after enrolling. Shared by /achieve1 and /fdr (brand colors come from the page).
   It is a home for all their money, with the climb out of debt at the center. Everything here is sample data.
   Entry point: openHub(ctx). ctx = { B, data, plaidLink, firstName, onExit }.  Not called "dashboard" anywhere on purpose. */
import { h, $, $$, sleep, isPaused, reduced, icon, esc, speed } from './dom.js?v=fdrtest4';
import { cursorTo, cursorRing, cursorPlan } from './cursor.js?v=fdrtest4';
const V = 'fdrtest4';
const LIV = new URL('./liv.webp', import.meta.url).href + '?v=' + V;
const livImg = (cls) => h('img', { class: 'liv-img' + (cls ? ' ' + cls : ''), src: LIV, alt: '' });
import * as M from './model.js?v=fdrtest4';
import * as MT from './mountains/mountains.js?v=mt7';
import { goalsSection, activitySection, reorderByText, goalOrderList, applyGoalOrder, goalRanks } from './climb.js?v=fdrtest4';
import { journeyCard, journeySheet, checkinSheet, goalCard, myGoalsCard } from './journey.js?v=fdrtest4';
>>>>>>> 8a79b846472bbeb7a6ef9b1d370e46da2e7c17aa

/* ---------- icons (new ones local, the rest from dom.js) ---------- */
const summitGreen = '#087753';
const X = {
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  finish: '<path d="M5 21V4"/><path fill="currentColor" stroke="none" d="M5 4C10 0 15 7 20 3v11c-5 4-10-3-15 1Z"/>',
  download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  mail: '<path d="M3 6h18v12H3zM3 7l9 7 9-7"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  mountain: '<path d="M2 20l7-12 4 6 3-4 6 10z"/><path d="M9 8l-1.500 2.500M16 10l1.500 2"/>',
  flag: '<path d="M6 21V4M6 5h11l-2.500 3.500L17 12H6"/>',
  swap: '<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
  bank: '<path d="M3 10l9-6 9 6M5 10v8M9.500 10v8M14.500 10v8M19 10v8M3 20h18"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20a2 2 0 0 0 4 0"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  plane: '<path d="M3 13l18-8-6 16-3-7z"/><path d="M12 14l-2 5"/>',
  car: '<path d="M4 16v-4l2-5h12l2 5v4zM4 16v2M20 16v2"/><circle cx="8" cy="13.500" r=".8"/><circle cx="16" cy="13.500" r=".8"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
  brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
  piggy: '<path d="M4 12a8 6 0 0 1 14-4l3-1v5l-2 2v3h-3v-2H9v2H6v-3a6 6 0 0 1-2-2z"/><circle cx="15" cy="10" r=".8"/>',
  chart: '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 20h8M10 17h4"/>',
  rocket: '<path d="M5 19c0-3 1-4 3-5l-2-2c-2 1-3 2-3 5zM9 15l-1-1c0-6 5-11 12-11 0 7-5 12-11 12zM9 15l1 1c-1 2-2 3-5 3"/><circle cx="15" cy="9" r="1.400"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5"/>',
  heart: '<path d="M12 20s-7-4.500-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.500-7 10-7 10z"/>',
  down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.500" cy="8.500" r="1"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.500"/><rect x="13" y="4" width="7" height="7" rx="1.500"/><rect x="4" y="13" width="7" height="7" rx="1.500"/><rect x="13" y="13" width="7" height="7" rx="1.500"/>',
};
const I = (n, s, sw) => (X[n] ? '<svg class="i" viewBox="0 0 24 24" width="' + (s || 20) + '" height="' + (s || 20) + '" fill="none" stroke="currentColor" stroke-width="' + (sw || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + X[n] + '</svg>' : icon(n, s, sw));
const ic = (n, s, sw) => h('span', { class: 'ico', html: I(n, s, sw) });

const usd = (n, c) => (n < 0 ? '-' : '') + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: c === false ? 0 : 2, maximumFractionDigits: c === false ? 0 : 2 });
const usd0 = (n) => usd(n, false);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const esOn = () => document.body.dataset.lang === 'es';
const shortDate = (d) => esOn() ? d.getDate() + ' de ' + MONES[d.getMonth()] : MON[d.getMonth()] + ' ' + d.getDate();
const longDate = (d) => esOn() ? d.getDate() + ' de ' + MONES[d.getMonth()] + ' de ' + d.getFullYear() : MON[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
const addMonths = (d, n) => { const x = new Date(d); x.setMonth(x.getMonth() + n); return x; };
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };

/* ---------- state ---------- */
let H = null, root = null, ctx = null;
const sheets = [];

function init(c) {
  ctx = c; const B = c.B, d = c.data;
  const debts = (d.debts && d.debts.length ? d.debts : [{ name: 'Chase', kind: 'Credit card', amt: 13300 }, { name: 'Bank of America', kind: 'Credit card', amt: 12500 }, { name: 'Wells Fargo', kind: 'Credit card', amt: 3000 }, { name: 'US Bank', kind: 'Credit card', amt: 10000 }])
    .map((x) => ({ name: x.name, kind: x.kind || 'Credit card', amt: M.num(x.amt), last: String(1000 + ((x.name.length * 977) % 9000)) })).sort((a, b) => a.amt - b.amt);
  const dq = window.DEX.test ? null : new URLSearchParams(location.search).get('debts'); // prototype test hook: ?debts=N renders N synthetic debts (0 to 40)
  if (dq != null && /^\d{1,2}$/.test(dq) && +dq <= 40) { const nm = ['Chase', 'Capital One', 'Discover', 'Citi', 'Wells Fargo', 'Bank of America', 'Barclays', 'Synchrony']; debts.length = 0; for (let i = 0; i < +dq; i++) debts.push({ name: nm[i % 8] + (i >= 8 ? ' ' + (Math.floor(i / 8) + 1) : ''), kind: 'Credit card', amt: 1500 + i * 700, last: String(1000 + ((i * 977) % 9000)) }); }
  const total = debts.reduce((a, x) => a + x.amt, 0);
  const offer = d.offer || M.program(total, M.recTerm(total));
  const bankStr = (d.plan && d.plan.bank) || 'Chase Checking ••4821';
  const m = bankStr.match(/^(.*) (Checking|Savings) ••(\d+)$/);
  const bank = m ? m[1] : 'Chase', last = m ? m[3] : '4821';
  H = {
    B, first: c.firstName(), goal: d.goal || 'Buy a home', why: d.why, after: d.after, commit: d.commit, b: d.b || { housing: '2000', transport: '400', food: '350', utilities: '250', misc: '0', income: '5000' },
    debts, total, offer, monthly: offer.monthly, term: offer.term, extra: 0, depositDate: d.plan && d.plan.date, paySched: d.plan && d.plan.payday ? { payday: d.plan.payday, freq: d.plan.freq } : null,
    tab: 'home', scen: 0, bank, last, bankType: m?.[2] || 'Checking', read: {}, todo: {}, docs: [], chat: [], notif: { sms: true, email: true, push: true, budget: true }, checkin: 'Every two weeks',
    accts: [{ id: 'fund', bank, name: m?.[2] || 'Checking', last, bal: window.DEX.test ? (() => { let s = 1234567; try { s = Number(sessionStorage.getItem('fdr-test-session-seed')) || s; } catch (_) {} const f = ((s * 48271) % 2147483647) / 2147483647; return Math.round(Math.max(1200, offer.monthly * (1.6 + f * 1.8)) * 100 + Math.floor(f * 97)) / 100; })() : 4218.37, type: (m?.[2] || 'Checking').toLowerCase() }],
    records: [], tx: [], seq: 1, auto: c.auto !== false, gen: 0, ph: 0,
  };
  seedTx();
}
const PEAK_FOR = { 'Buy a home': 'Buy a home', Travel: 'Celebrate', 'A new car': 'New car', Retirement: 'Retirement', 'Start a business': 'Career move' };
const SCEN = [['Day 1', 0], ['Early', 0.25], ['Midway', 0.5], ['Nearly there', 0.75], ['Debt free', 1]];
function calc() {
  const n = H.debts.length, f = H.camp == null ? SCEN[H.scen][1] : H.camp / (n || 1), settledN = Math.round(n * f);
  const e = H.scen === 0 ? 0 : Math.max(1, Math.min(H.term - (f < 1 ? 1 : 0), Math.round(H.term * f)));
  const debts = H.debts.map((x, i) => ({ ...x, status: i < settledN ? 'settled' : i === settledN && H.scen > 0 ? 'negotiating' : 'upcoming', paid: Math.round(x.amt * 0.68), fee: Math.round(x.amt * (M.SETTLE_RATE - 0.68)) }));
  const done = debts.filter((x) => x.status === 'settled'), resolved = done.reduce((a, x) => a + x.amt, 0);
  const spent = done.reduce((a, x) => a + x.paid + x.fee, 0), made = e * (H.monthly + H.extra);
  const next = debts.find((x) => x.status !== 'settled');
  const pct = n ? settledN / n : 0, free = n > 0 && settledN === n;
  const dm = H.depositDate && String(H.depositDate).match(/([A-Za-z]{3})[a-z]* (\d+)/), nextDep = H.scen === 0 && dm ? (esOn() ? dm[2] + ' de ' + MONES[Math.max(0, MON.indexOf(dm[1]))] : dm[1] + ' ' + dm[2]) : shortDate((H.paySched && PD.nextDraftFrom(H.paySched, new Date())) || addMonths(new Date(), 1));
  return { debts, settledN, n, e, resolved, bal: Math.max(0, made - spent + (H.resAdd || 0)), made, next, pct, free, saved: done.reduce((a, x) => a + (x.amt - x.paid - x.fee), 0), streak: e, nextDep, monthsLeft: Math.max(0, H.term - e) };
}
function seedTx() {
  const b = H.b, n = M.num, push = (acct, daysBack, desc, amt, cat, status) => H.tx.push({ id: H.seq++, acct, date: daysAgo(daysBack), desc, amt, cat, status: status || 'Posted' });
  push('fund', 1, 'Whole Foods Market', -(n(b.food) * 0.21 + 9.4), 'Groceries'); push('fund', 2, 'Shell Gas Station', -(n(b.transport) * 0.2 + 3.1), 'Transportation'); push('fund', 3, 'Direct deposit, employer', n(b.income) / 2, 'Income');
  push('fund', 5, 'Netflix', -15.49, 'Entertainment'); push('fund', 6, 'Smith\'s Fresh Market', -(n(b.food) * 0.17 + 4.2), 'Groceries'); push('fund', 8, 'Rocky Mountain Power', -(n(b.utilities) * 0.55), 'Utilities');
  push('fund', 9, 'Chevron', -(n(b.transport) * 0.25 + 1.8), 'Transportation'); push('fund', 11, 'Chick-fil-A', -(18.62), 'Dining'); push('fund', 13, 'Direct deposit, employer', n(b.income) / 2, 'Income');
  push('fund', 14, 'Rent payment', -n(b.housing), 'Housing'); push('fund', 16, 'Costco', -(n(b.food) * 0.31 + 6), 'Groceries'); push('fund', 19, 'Dominion Energy', -(n(b.utilities) * 0.25), 'Utilities'); push('fund', 22, 'Amazon', -(41.27), 'Shopping');
  push('fund', 24, 'Verizon', -(n(b.utilities) * 0.2), 'Utilities');
}
const acctName = (a) => a.type === 'resolution' ? 'Resolution account' : a.bank + ' ' + a.name + ' ••' + a.last;
const allAccts = (c) => { const r = { id: 'res', bank: H.B.short || H.B.name, name: 'Resolution account', last: '0037', bal: c.bal, type: 'resolution' }; return [r, ...H.accts]; };
const spendCats = () => {
  const cats = { Housing: 'housing', Groceries: 'food', Transportation: 'transport', Utilities: 'utilities' }, n = M.num, out = {};
  H.tx.filter((t) => t.amt < 0 && t.acct !== 'res' && (daysAgo(0) - t.date) / 864e5 <= 30 && !t.transfer).forEach((t) => { out[t.cat] = (out[t.cat] || 0) + -t.amt; });
  const budget = { Housing: n(H.b.housing), Groceries: n(H.b.food), Transportation: n(H.b.transport), Utilities: n(H.b.utilities), Dining: 120, Shopping: 100, Entertainment: 40 };
  return [...new Set([...Object.keys(budget),...Object.keys(out)])].map((k) => ({ k, spent: Math.round((out[k] || 0)*100)/100, budget: budget[k] || 0 })).filter((x) => x.budget > 0 || x.spent > 0);
};

/* ---------- mountain visual ---------- */
const DEFAULT_TRAIL = [[420, 676], [455, 664], [440, 646], [472, 630], [458, 612], [492, 604], [610, 598], [700, 582], [860, 552], [1000, 542], [1110, 520], [1210, 486], [1300, 448], [1240, 430], [1318, 408], [1255, 386], [1340, 368], [1378, 346], [1300, 290], [1235, 225], [1150, 165], [1058, 113]];
function trailAt(t, TRAIL = DEFAULT_TRAIL) {
  const segs = []; let L = 0;
  for (let i = 1; i < TRAIL.length; i++) { const d = Math.hypot(TRAIL[i][0] - TRAIL[i - 1][0], TRAIL[i][1] - TRAIL[i - 1][1]); segs.push(d); L += d; }
  let want = Math.max(0, Math.min(1, t)) * L;
  for (let i = 0; i < segs.length; i++) { if (want <= segs[i] || i === segs.length - 1) { const k = segs[i] ? want / segs[i] : 0; return [TRAIL[i][0] + (TRAIL[i + 1][0] - TRAIL[i][0]) * k, TRAIL[i][1] + (TRAIL[i + 1][1] - TRAIL[i][1]) * k, L]; } want -= segs[i]; }
  return [...TRAIL[TRAIL.length - 1], L];
}
function mountain(c, o) {
  o = o || {};
  const n = c.n, prog = c.fraction ?? (n ? c.settledN / n : 0);
  /* Mountain picker (7C): only the two climb heroes follow the person's chosen mountains; everything else keeps Everest. */
  const mts = (o.id === 'h' || o.id === 'c') && !ctx.product ? mtSlots() : null;
  const gFg = mts && MT.geoNow(mts[0]), TRAIL = gFg && gFg.route && gFg.route.length > 3 ? gFg.route : DEFAULT_TRAIL;
  const ownArt = !!mts && !(mts[0] === 'everest' && mts[1] === 'k2'), farOwn = ownArt; // the original composite and trail are reserved for the exact Everest + K2 default
  const fgM = mts && MT.byId(mts[0]), bgM = mts && MT.byId(mts[1]);
  const origArt = `<image href="${new URL('./mountain.jpg', import.meta.url).href}?v=${V}" x="0" y="0" width="2172" height="724" preserveAspectRatio="none"/>`;
  const heroArt = ownArt ? (MT.hasArt(mts[0]) && gFg ? `<image href="${MT.art(mts[0], 'hero')}" x="0" y="0" width="2172" height="724" preserveAspectRatio="none"/>` : mts[0] === 'everest' ? origArt : MT.ridgeWorld(TRAIL, fgM.name, fgM.summitM)) : origArt;
  const nextLabel = mts && mts[1] !== 'k2' && bgM ? esc(String(bgM.name).replace(/^Mount /, '')) : 'K2';
  const pl = TRAIL.map((p) => p.join(',')).join(' ');
  const L = trailAt(1, TRAIL)[2], [cx, cy] = trailAt(prog, TRAIL);
  const camps = Array.from({length:n+1}, (_,i)=>{
    const [x,y]=trailAt(i/(n || 1), TRAIL), done=i<=c.settledN;
    const r=n>12?(innerWidth<700?20:15):innerWidth<700?29:21; // many debts: smaller markers; numbers drop out above 16 (the milestone list carries the names)
    const hot = (o.id === 'h' || o.id === 'c') && !ctx.product;
    const nm = i === 0 ? '' : (c.debts && c.debts[i - 1] ? String(c.debts[i - 1].name).split('"').join('') : '');
    return `<g transform="translate(${x},${y})" class="waypoint${hot ? ' ms' : ''}"${hot ? ` data-ms="${i}" aria-hidden="true"` : ''}>
      ${hot ? `<circle class="ms-hit" r="${innerWidth < 700 ? 94 : 48}" fill="transparent" style="pointer-events:all"/>` : ''}
      <circle r="${r}" fill="${done?'#ce2031':'white'}" stroke="${done?'white':'#243b57'}" stroke-width="4"/>
      ${done?'<path d="M-10 0l7 7 14-15" stroke="white" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>':
      (n>16?'':`<text y="1" dominant-baseline="middle" text-anchor="middle" fill="#14263e" font-size="${r*1.25}" font-weight="700">${i}</text>`)}
    </g>`;
  }).join('');
  const [sx, sy] = trailAt(1, TRAIL);
  const narrow = innerWidth < 700 && !o.wide;
  const vb = narrow ? '330 0 1660 724' : '0 0 2172 724';
  /* after debt free the camera flies on to the next peak (K2) */
  const hero = o.id === 'h' || o.id === 'c';
  if (!c.free) H.flown = false;
  const fly = hero && c.free && !H.flown; if (fly) H.flown = true;
  const S = 2, p0 = narrow ? [1342, 100] : [1086, 100], v0 = narrow ? 330 : 0;
  const fin = `translate(${(v0 - S * p0[0]).toFixed(1)}px,${(-S * p0[1]).toFixed(1)}px) scale(${S})`, ini = 'translate(0px,0px) scale(1)';
  const post = c.free && !fly;
  const K2R = '1700,395 1740,372 1714,352 1768,330 1748,306 1806,288 1790,270 1832,256';
  const svg = `<svg class="mt mt2${post ? ' post still' : ''}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${isEs() ? `Tu ascenso. Has resuelto ${c.settledN} de ${n} ${ctx.product ? 'hitos' : 'deudas'}.` : `Your climb: ${c.settledN} of ${n} ${ctx.product ? 'milestones reached' : 'debts resolved'}`}">
    <defs><radialGradient id="fog${o.id}" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#eef4fc" stop-opacity=".9"/></radialGradient></defs>
    <g class="mt-world" style="transform-origin:0 0;transform:${post ? fin : ini}">
      ${heroArt}
      ${ownArt ? `<g class="mt-far" aria-hidden="true">${MT.farMarkup(mts[1])}</g>` : ''}
      <g class="mt-ev">
        <polyline points="${pl}" fill="none" stroke="#172a45" stroke-opacity=".6" stroke-width="18" stroke-linecap="round" stroke-dasharray=".1 25"/>
        <polyline points="${pl}" fill="none" stroke="white" stroke-width="12" stroke-linecap="round" stroke-dasharray=".1 25"/>
        <g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${prog*L} ${2*L}" class="route-fill">
          <polyline points="${pl}" stroke="white" stroke-width="20"/>
          <polyline points="${pl}" stroke="#db1f32" stroke-width="13"/>
        </g>
        <g class="mt-summit" transform="translate(${sx},${sy})"><path d="M0 0V-62" stroke="#2b2f3a" stroke-width="5" stroke-linecap="round"/><path class="mt-flag" style="fill:${summitGreen}" stroke="white" stroke-width="2" d="M2 -62C18 -74 36 -52 53 -64v31C36 -21 18 -43 2 -31Z"/></g>
        ${camps}
        <g class="route-head" transform="translate(${cx},${cy})">
          <circle r="36" fill="none" stroke="#db1f32" stroke-width="6"/>
          <circle class="pen" r="16" fill="#db1f32" stroke="white" stroke-width="6" visibility="hidden"/>
        </g>
      </g>
      ${farOwn ? '' : `<g class="mt-k2r"><polyline class="mt-trail" points="${K2R}"/><circle class="mt-k2s" cx="1700" cy="395" r="9"/><g transform="translate(1832,256)"><path class="mt-pole" d="M0 0V-40" stroke="#2b2f3a" stroke-width="3" stroke-linecap="round"/><path class="mt-flag" style="fill:${summitGreen}" stroke="white" stroke-width="1.4" d="M1 -40C11 -48 23 -34 34 -42v20C23 -14 11 -28 1 -20Z"/></g></g></g>`}
      ${o.next && farOwn ? `<g class="mt-next" style="transform:${post ? 'translate(1841px,128px) scale(.7)' : ownArt ? 'translate(1700px,96px) scale(1)' : 'translate(1841px,214px) scale(1)'}"><text x="0" y="0" text-anchor="middle" class="k">${nextLabel}</text><text x="0" y="32" text-anchor="middle">${post ? 'Your next peak: ' : ''}${esc(H.goal)}</text></g>` : ''}
    </g>
    <rect class="mt-fog" x="-400" y="-300" width="3200" height="1400" fill="url(#fog${o.id})"/>
  </svg>`;
  const wrap = h('div', { class: 'mt-wrap', html: svg });
  /* The next-peak label is one unscaled HTML element in the hero overlay. Its anchor is the rendered K2 flagpole tip, read from the
     screen every frame while the camera moves, so it stays on the peak at any width, crop or zoom (no separate easing). */
  let nlbl = null;
  if (o.next && !farOwn) {
    const k = h('b', { class: 'k' }), g = h('span', { class: 'g' }); k.innerHTML = nextLabel; g.innerHTML = (post ? 'Your next peak: ' : '') + esc(H.goal);
    const lead = h('i', { class: 'lead', 'aria-hidden': 'true' });
    nlbl = h('div', { class: 'mt-nextlbl' }, k, g, lead); wrap.append(nlbl);
  }
  const placeLbl = () => {
    if (!nlbl || !wrap.isConnected) return;
    const pole = wrap.querySelector('.mt-pole'); if (!pole) return;
    const wr = wrap.getBoundingClientRect(), pr = pole.getBoundingClientRect(); if (!wr.width || !pr.height) return;
    const tx = pr.left + pr.width / 2 - wr.left, ty = pr.top - wr.top, M = 12, gap = 8, w = nlbl.offsetWidth, hh = nlbl.offsetHeight;
    let left = tx, mode = 'above';
    if (ty - gap - hh < M) mode = tx + 14 + w + M <= wr.width ? 'right' : 'left';   // no room above: beside the flag on the clearer side
    const lead = nlbl.querySelector('.lead');
    if (mode === 'above') { const half = w / 2; left = Math.min(Math.max(tx, M + half), wr.width - M - half); nlbl.style.transform = 'translate(-50%, calc(-100% - ' + gap + 'px))'; nlbl.style.left = left + 'px'; nlbl.style.top = ty + 'px'; }
    else { nlbl.style.transform = mode === 'right' ? 'translate(14px, -50%)' : 'translate(calc(-100% - 14px), -50%)'; nlbl.style.left = tx + 'px'; nlbl.style.top = (ty + 20) + 'px'; }
    const shift = Math.abs(left - tx);
    lead.style.display = mode === 'above' && shift > 6 ? 'block' : 'none'; if (mode === 'above') lead.style.left = (w / 2 + (tx - left)) + 'px';
    nlbl.style.visibility = 'visible';
  };
  if (nlbl) {
    let raf = 0, until = 0;
    const loop = () => { placeLbl(); if (performance.now() < until && wrap.isConnected) raf = requestAnimationFrame(loop); else raf = 0; };
    wrap._follow = (ms) => { until = Math.max(until, performance.now() + ms); if (!raf) raf = requestAnimationFrame(loop); };
    requestAnimationFrame(() => { wrap._follow(800); });
    if (window.ResizeObserver) new ResizeObserver(() => placeLbl()).observe(wrap);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => placeLbl());
    window.addEventListener('resize', placeLbl);
  }
  const flight = () => {
    const sv = wrap.querySelector('svg'); if (!sv || !sv.isConnected) return;
    const rm = reduced(), t = (ms) => (rm ? 0 : ms);
    sv.classList.add('fly'); const w = sv.querySelector('.mt-world'), nx = sv.querySelector('.mt-next');
    w.style.transform = fin; if (wrap._follow) wrap._follow(t(4300) + 300); if (nlbl) { const g = nlbl.querySelector('.g'); setTimeout(() => { g.textContent = 'Your next peak: ' + H.goal; placeLbl(); }, t(2400)); }
    if (nx) { nx.style.transform = 'translate(1841px,128px) scale(.7)'; const tx = nx.querySelectorAll('text')[1]; setTimeout(() => { tx.textContent = 'Your next peak: ' + H.goal; }, t(2400)); }
    setTimeout(() => sv.classList.add('post'), t(200));
  };
  if (fly) {
    const es = (document.body.dataset.lang || (navigator.language || 'en').slice(0, 2)) === 'es';
    const note = es ? (c.n === 1 ? 'Resolviste 1 deuda y ahorraste ' + usd0(c.saved) + '.' : 'Resolviste ' + c.n + ' deudas y ahorraste ' + usd0(c.saved) + '.') : c.n + ' ' + (c.n === 1 ? 'debt' : 'debts') + ' resolved · ' + usd0(c.saved) + ' saved';
    requestAnimationFrame(() => {
      if (!wrap.isConnected) return;
      if (window.DEX && window.DEX.milestone) {
        // The Summit (R-022): the next-peak flight waits for an explicit Continue. Skip, Escape and a helpline interruption never start it.
        window.DEX.milestone('debt_free', '', note).then((r) => { if (r && r.continued) flight(); });
      } else { celebrate(wrap, 'You’re debt-free!', note); sleep(4750).then(flight); }
    });
  }
  return wrap;
}

/* ---------- mountain picker (spec 7C) ---------- */
const mtRanks = () => goalRanks(climbEnv());
function mtSlots() {
  const s = MT.slots(mtRanks());
  s.forEach((id) => { if (!(H.mtAsked || (H.mtAsked = {}))[id]) { H.mtAsked[id] = 1; MT.geometry(id).then((g) => { if (g && root && root.isConnected) render(); }); } });
  return s;
}
const mtName = (id) => (MT.byId(id) || { name: id }).name;
const mtT = (key, vars) => MT.t(isEs() ? 'es' : 'en', key, vars);
const mtSlotName = (i) => mtT(i === 0 ? 'slot_main' : 'slot_next').toLowerCase();
const artWrap = (art, row) => h('div', { class: 'hb-art' }, art, row);
/* Actions that belong to the artwork: Milestones (added by msList) and the mountain opener. */
const mkActRow = () => h('div', { class: 'hb-art-acts' }, mtPickBtn());
function mtPickBtn() {
  return h('button', { type: 'button', class: 'hb-mtpick', 'data-vo': 'mountain-picker', onclick: () => mtPicker(0) }, ic('mountain', 16, 2), mtT('open'));
}
/* Preview of a mountain with the person's own debts as markers (origin unnumbered, last debt at the summit) and the named landmarks as small independent dots. */
function mtPreviewSvg(m) {
  const c = calc(), n = c.n, g = MT.geoNow(m.id), T = g && g.route && g.route.length > 3 ? g.route : DEFAULT_TRAIL;
  const art = MT.hasArt(m.id) && g ? `<image href="${MT.art(m.id, 'hero')}" x="0" y="0" width="2172" height="724" preserveAspectRatio="none"/>` : m.id === 'everest' ? `<image href="${new URL('./mountain.jpg', import.meta.url).href}?v=${V}" x="0" y="0" width="2172" height="724" preserveAspectRatio="none"/>` : MT.ridgeWorld(T, m.name, m.summitM);
  const pl = T.map((p) => p.join(',')).join(' '), r = n > 12 ? 13 : 21;
  const marks = Array.from({ length: n + 1 }, (_, i) => { const [x, y] = trailAt(i / (n || 1), T), done = i <= c.settledN;
    return `<g transform="translate(${x},${y})"><circle r="${i === 0 ? 14 : r}" fill="${done ? '#ce2031' : '#fff'}" stroke="${done ? '#fff' : '#243b57'}" stroke-width="4"/>${i > 0 && n <= 12 ? `<text y="1" dominant-baseline="middle" text-anchor="middle" fill="${done ? '#fff' : '#14263e'}" font-size="${r * 1.2}" font-weight="700">${i}</text>` : ''}</g>`; }).join('');
  const lm = g && g.waypoints ? g.waypoints.map((w) => `<circle cx="${w.point[0]}" cy="${w.point[1]}" r="8" fill="#fff" fill-opacity=".55" stroke="#243b57" stroke-opacity=".6" stroke-width="3"/>`).join('') : '';
  const [sx, sy] = trailAt(1, T);
  return `<svg viewBox="0 0 2172 724" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${art}<polyline points="${pl}" fill="none" stroke="#172a45" stroke-opacity=".55" stroke-width="16" stroke-linecap="round" stroke-dasharray=".1 24"/><polyline points="${pl}" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-dasharray=".1 24"/>${lm}<path d="M${sx} ${sy}v-62" stroke="#2b2f3a" stroke-width="5" stroke-linecap="round"/><path d="M${sx + 2} ${sy - 62}c16-12 34 10 51-2v31c-17 12-35-10-51 2z" fill="#38aa3a" stroke="#fff" stroke-width="2"/>${marks}</svg>`;
}
function mtPicker(slot0) {
  let slot = slot0 || 0, sel = null, q = '', slotFocus = false;
  const ranks = mtRanks(), body = h('div', { class: 'hb-mt' });
  const sh = sheet(mtT('title'), body, { tall: true });
  const dlg = sh.el.matches('[role=dialog]') ? sh.el : sh.el.querySelector('[role=dialog]'); if (dlg) dlg.setAttribute('data-vo', 'mountain-picker');
  const dLabel = (d) => mtT('d_' + d);
  const cur = () => MT.slots(ranks);
  const goalOf = (i) => (ranks[i] ? ranks[i].name : '');
  const soon = (m) => !m.assets.hero;
  /* Custom peak: name + place (state or province required for the US and Canada) -> progress -> review -> use. Failures offer an upload of the person's own photo. */
  function customFlow(init) {
    const CU = MT.custom, f = Object.assign({ name: '', country: '', region: '' }, init || {});
    let busy = false, lastRefs = 0, draftId = null;
    const heading = (t) => h('h3', { tabindex: '-1', class: 'hb-mt-ch' }, t);
    const back = () => { if (draftId) { CU.discard(draftId); draftId = null; } sel = null; paint(); };
    const fileIn = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', class: 'sr-only', tabindex: '-1', 'aria-hidden': 'true', onchange: async () => { const file = fileIn.files && fileIn.files[0]; fileIn.value = ''; if (!file) return; try { run({ upload: await CU.prepareUpload(file) }); } catch (e) { fail('bad_upload'); } } });
    const pickFile = () => fileIn.click();
    function show(...kids) { body.replaceChildren(...kids, fileIn); const hd = body.querySelector('.hb-mt-ch'); if (hd) hd.focus({ preventScroll: true }); }
    function form(msg) {
      const kind = CU.regionKind(f.country), nm = h('input', { class: 'inp', id: 'mtcN', value: f.name, autocomplete: 'off', maxlength: '80', 'data-vo': 'custom-name', oninput: (e) => { f.name = e.target.value; } });
      const ct = h('input', { class: 'inp', id: 'mtcC', value: f.country, autocomplete: 'country-name', maxlength: '60', list: 'mtcCL', 'data-vo': 'custom-country', oninput: (e) => { f.country = e.target.value; const k = CU.regionKind(f.country); if (k !== kind) form(); } });
      const dl = h('datalist', { id: 'mtcCL' }, ['United States', 'Canada', 'Nepal', 'Switzerland', 'France', 'Italy', 'Peru', 'Chile', 'Argentina', 'New Zealand', 'Japan', 'Tanzania', 'Kenya', 'Morocco', 'Norway', 'Austria', 'Mexico', 'India'].map((c) => h('option', { value: c })));
      const rg = kind ? h('select', { class: 'inp', id: 'mtcR', 'data-vo': 'custom-region', onchange: (e) => { f.region = e.target.value; } }, h('option', { value: '' }, mtT('custom_pick')), ...CU.REGIONS[kind].map((r) => h('option', { value: r, selected: f.region === r ? '' : null }, r))) : null;
      const go = () => { const need = !f.name.trim() || !f.country.trim() || (kind && !f.region.trim()); if (need) { form(mtT('custom_need', { kind: mtT(kind === 'ca' ? 'custom_kind_ca' : 'custom_kind_us') })); return; } if (!kind) f.region = ''; run({}); };
      show(heading(mtT('custom_title')), h('p', { class: 'hb-fine' }, mtT('custom_intro')),
        msg ? h('p', { class: 'hb-err', role: 'alert' }, msg) : null,
        h('form', { class: 'hb-mt-form', novalidate: '', onsubmit: (e) => { e.preventDefault(); go(); } },
          h('label', { for: 'mtcN' }, mtT('custom_name')), nm, h('label', { for: 'mtcC' }, mtT('custom_country')), ct, dl,
          rg ? h('label', { for: 'mtcR' }, mtT(kind === 'ca' ? 'custom_ca' : 'custom_us')) : null, rg,
          h('div', { class: 'hb-mt-act' }, h('button', { type: 'submit', class: 'btn' }, mtT('custom_find')), h('button', { type: 'button', class: 'btn ghost', onclick: back }, mtT('custom_back')))));
      if (msg) (body.querySelector('.hb-err') || nm).scrollIntoView({ block: 'nearest' });
    }
    function progress(key) {
      const keys = ['check', 'photos', 'paint', 'route'], at = keys.indexOf(key);
      show(heading(f.name), h('p', { class: 'hb-fine' }, mtT('custom_working')),
        h('ol', { class: 'hb-mt-steps', role: 'status', 'aria-live': 'polite' }, keys.map((k, i) => h('li', { class: i < at ? 'done' : i === at ? 'now' : '', 'aria-current': i === at ? 'step' : null }, mtT('st_' + k)))));
    }
    function fail(status, code) {
      const map = { not_found: 'err_not_found', no_images: 'err_no_images', photos_busy: 'err_busy', rate_limited: 'err_rate', disabled: 'err_disabled', network: 'err_network', upstream: 'err_upstream', org_verification: 'err_verify', bad_upload: 'err_upload' };
      const canUpload = ['not_found', 'no_images', 'photos_busy', 'upstream', 'bad_upload'].includes(status), retry = ['network', 'upstream', 'rate_limited', 'photos_busy'].includes(status);
      show(heading(f.name || mtT('custom_title')), h('p', { role: 'alert' }, mtT(map[status] || 'err_upstream')), code ? h('p', { class: 'hb-fine' }, (isEs() ? 'Código: ' : 'Code: ') + code) : null,
        h('div', { class: 'hb-mt-act' }, canUpload ? h('button', { type: 'button', class: 'btn', onclick: pickFile }, mtT('custom_upload')) : null,
          retry && status !== 'rate_limited' ? h('button', { type: 'button', class: 'btn', onclick: () => run({}) }, mtT('custom_try')) : null,
          h('button', { type: 'button', class: 'btn ghost', onclick: () => form() }, mtT('custom_edit')), h('button', { type: 'button', class: 'btn ghost', onclick: back }, mtT('custom_back'))));
    }
    async function run(extra) {
      if (busy) return; busy = true; progress('check');
      let r; try { r = await CU.create(Object.assign({ name: f.name, country: f.country, region: f.region, lang: isEs() ? 'es' : 'en' }, extra), progress); } catch (e) { r = { status: 'upstream' }; }
      busy = false;
      if (r.status === 'region_required') return form(mtT('custom_need', { kind: mtT(CU.regionKind(f.country) === 'ca' ? 'custom_kind_ca' : 'custom_kind_us') }));
      if (r.status !== 'ok') return fail(r.status, r.code);
      draftId = r.id; lastRefs = r.refs ? r.refs.length : 0; review(r);
    }
    function review(r) {
      const m = MT.byId(r.id), cr = m.credit, cc = calc();
      const pic = h('div', { class: 'hb-mt-pic', role: 'img', 'aria-label': m.name + ', ' + m.route + '. ' + (isEs() ? 'Tu ruta con ' + cc.n + ' deudas como hitos.' : 'Your route with ' + cc.n + (cc.n === 1 ? ' debt' : ' debts') + ' as milestones.'), html: mtPreviewSvg(m) });
      show(heading(m.name), pic, h('p', null, h('b', null, m.route || ''), m.summitM ? ' · ' + m.summitM.toLocaleString('en-US') + ' m' : '', m.hikeTime ? ' · ' + m.hikeTime : ''), m.summary ? h('p', { class: 'hb-fine' }, m.summary) : null,
        h('ol', { class: 'hb-mt-ms', 'aria-label': mtT('milestones') }, m.milestones.map((x) => h('li', { 'data-vo': 'mountain-waypoint' }, x.name, x.elevM ? h('small', null, ' ' + x.elevM.toLocaleString('en-US') + ' m') : null))),
        h('p', { class: 'hb-fine' }, mtT('custom_ai') + '. ' + (cr && cr.upload ? mtT('custom_credit_up') : cr ? mtT('custom_credit', { author: cr.author, license: cr.license }) : '')),
        cr && cr.page ? h('p', { class: 'hb-fine' }, h('a', { href: cr.page, target: '_blank', rel: 'noopener noreferrer' }, cr.title)) : null,
        h('p', { class: 'hb-fine' }, mtT('custom_estimate')),
        h('div', { class: 'hb-mt-act' },
          h('button', { type: 'button', class: 'btn', onclick: async () => { const id = draftId; draftId = null; await CU.commit(id); const res = MT.setSlot(ranks, slot, id); sh.close(); if (res.ok) { render(); toast(mtT('toast', { name: m.name, slot: mtSlotName(slot) })); } } }, mtT('custom_use', { slot: mtSlotName(slot) })),
          !(cr && cr.upload) && r.refs && r.refIndex + 1 < r.refs.length ? h('button', { type: 'button', class: 'btn ghost', onclick: () => { CU.discard(draftId); draftId = null; run({ refIndex: r.refIndex + 1 }); } }, mtT('custom_other')) : null,
          h('button', { type: 'button', class: 'btn ghost', onclick: pickFile }, mtT('custom_upload')),
          h('button', { type: 'button', class: 'btn ghost', onclick: () => { CU.discard(draftId); draftId = null; form(); } }, mtT('custom_discard'))));
    }
    form();
  }
  function paint() {
    const now = cur(), used = now[slot], other = now[1 - slot];
    if (!sel) sel = used; // never an empty preview: start on the mountain already in this slot
    const radios = h('div', { class: 'hb-mt-tabs', role: 'radiogroup', 'aria-label': mtT('slots') }, [0, 1].filter((i) => ranks[i]).map((i) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(slot === i), class: slot === i ? 'on' : '', 'data-vo': 'mountain-slot-tab', onclick: () => { slot = i; sel = null; slotFocus = true; paint(); } }, mtT(i === 0 ? 'slot_main' : 'slot_next'), h('small', null, goalOf(i) + ' · ' + mtName(now[i])))));
    const search = h('input', { type: 'search', class: 'inp', 'data-vo': 'mountain-search', 'aria-label': mtT('search'), placeholder: mtT('search'), value: q, oninput: (e) => { q = e.target.value; grid(); } });
    const gridEl = h('div', { class: 'hb-mt-grid', role: 'list' });
    const status = h('p', { class: 'sr-only', 'data-vo': 'mountain-status', role: 'status', 'aria-live': 'polite' });
    const prev = h('div', { class: 'hb-mt-prev', 'data-vo': 'mountain-preview' });
    function grid() {
      const keep = gridEl.contains(document.activeElement) ? document.activeElement.getAttribute('data-id') : null;
      gridEl.replaceChildren(...MT.all().filter((m) => (!q || (m.name + ' ' + m.country).toLowerCase().includes(q.toLowerCase()))).map((m) => {
        const off = soon(m) && !MT.ALLOW_FALLBACK;
        return h('div', { role: 'listitem', class: 'hb-mt-item' }, h('button', { type: 'button', class: 'hb-mt-card' + (sel === m.id ? ' on' : '') + (used === m.id ? ' cur' : '') + (off ? ' off' : ''), 'data-vo': 'mountain-card', 'data-id': m.id, 'aria-pressed': String(sel === m.id), 'aria-disabled': off ? 'true' : null, onclick: () => { if (off) return; sel = m.id; grid(); preview(); if (innerWidth < 700) prev.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); } },
          m.assets.thumb ? h('img', { src: MT.art(m.id, 'thumb'), alt: '', loading: 'lazy' }) : h('span', { class: 'hb-mt-ph', 'aria-hidden': 'true' }, ic('mountain', 26, 1.6)),
          h('b', null, m.name), h('small', null, m.country + ' · ' + m.summitM.toLocaleString('en-US') + ' m'), h('em', null, dLabel(m.difficulty) + ' · ' + m.hikeTime),
          soon(m) ? h('i', { class: 'hb-mt-soon' }, mtT('soon')) : m.custom ? h('i', { class: 'hb-mt-soon' }, mtT('custom_badge')) : null));
      }));
      if (!gridEl.children.length) gridEl.append(h('p', { class: 'hb-fine' }, mtT('no_match')));
      if (keep) { const k = gridEl.querySelector('[data-id="' + keep + '"]'); if (k) k.focus({ preventScroll: true }); }
    }
    function preview() {
      const m = sel && MT.byId(sel); if (!m) { status.textContent = ''; prev.replaceChildren(h('p', { class: 'hb-fine' }, mtT('select_prompt'))); return; }
      status.textContent = mtT('status_preview', { name: m.name, slot: mtSlotName(slot) });
      const swap = other === m.id && used !== m.id;
      if (!MT.geoNow(m.id) && m.assets.geometry) MT.geometry(m.id).then((g2) => { if (g2 && sel === m.id) preview(); });
      const cc = calc(), pic = h('div', { class: 'hb-mt-pic', role: 'img', 'aria-label': m.name + ', ' + m.route + ', ' + m.summitM.toLocaleString('en-US') + ' m. ' + (isEs() ? 'Tu ruta con ' + cc.n + ' deudas como hitos.' : 'Your route with ' + cc.n + (cc.n === 1 ? ' debt' : ' debts') + ' as milestones.'), html: mtPreviewSvg(m) });
      prev.replaceChildren(pic, h('h4', null, m.name), h('p', null, h('b', null, m.route), ' · ' + m.summitM.toLocaleString('en-US') + ' m · ' + m.hikeTime), h('p', { class: 'hb-fine' }, m.summary),
        h('ol', { class: 'hb-mt-ms', 'aria-label': mtT('milestones') }, m.milestones.map((x) => h('li', { 'data-vo': 'mountain-waypoint' }, x.name, x.elevM ? h('small', null, ' ' + x.elevM.toLocaleString('en-US') + ' m') : null))),
        m.verify ? h('p', { class: 'hb-fine' }, mtT('verifying')) : null,
        m.custom ? h('p', { class: 'hb-fine' }, mtT('custom_ai') + '. ' + (m.credit && m.credit.upload ? mtT('custom_credit_up') : m.credit ? mtT('custom_credit', { author: m.credit.author, license: m.credit.license }) : '')) : null,
        m.custom ? h('button', { type: 'button', class: 'btn ghost sm', onclick: async () => { await MT.custom.remove(m.id); if (Object.values(cur()).includes(m.id)) render(); sel = null; paint(); } }, mtT('custom_remove')) : null,
        swap ? h('div', { class: 'hb-fine', 'data-vo': 'mountain-swap' }, h('p', null, mtT('swap_title')), h('ul', null, h('li', null, mtT('swap_line', { slot: mtT(slot === 0 ? 'slot_main' : 'slot_next'), name: m.name })), h('li', null, mtT('swap_line', { slot: mtT(slot === 0 ? 'slot_next' : 'slot_main'), name: mtName(used) })))) : null,
        h('div', { class: 'hb-mt-act' }, h('button', { type: 'button', class: 'btn', disabled: used === m.id, onclick: () => { const r = MT.setSlot(ranks, slot, m.id); sh.close(); if (r.ok) { render(); toast(r.swapped ? mtT('toast_swap', { name: m.name, slot: mtSlotName(slot), other: mtName(used), otherSlot: mtSlotName(1 - slot) }) : mtT('toast', { name: m.name, slot: mtSlotName(slot) })); } } }, used === m.id ? mtT('current') : mtT('use'))));
    }
    body.replaceChildren(radios, h('div', { class: 'hb-mt-bar' }, search, !MT.custom.enabled() ? null : h('button', { type: 'button', class: 'btn ghost sm hb-mt-add', 'data-vo': 'mountain-custom', onclick: () => customFlow() }, ic('mountain', 16, 2), mtT('custom_open'))), status, gridEl, prev);
    grid(); preview();
    if (slotFocus) { const r = body.querySelector('[role=radio][aria-checked="true"]'); if (r) r.focus({ preventScroll: true }); slotFocus = false; }
  }
  MT.ready.then(paint);
}
/* Voice tools: list_mountains and set_mountain (non-sensitive and reversible, so no confirmation card). */
const mtApi = () => ({
  list: () => ({ ok: true, main: mtName(MT.slots(mtRanks())[0]), next: mtName(MT.slots(mtRanks())[1]), mountains: MT.list() }),
  set: (name, slotName) => { const m = MT.find(name); if (!m) return { ok: false, error: 'no_such_mountain', hint: 'Call list_mountains for the choices.' }; const slot = /next|back|second|far/i.test(String(slotName || '')) ? 1 : 0; const r = MT.setSlot(mtRanks(), slot, m.id); if (r.ok) render(); return r.ok ? { ok: true, mountain: m.name, slot: slot ? 'next' : 'main', swapped: !!r.swapped } : r; },
});

/* R-035: milestone preview on hover or focus, pinned detail on click, tap or Enter */
function msInfo(i) {
  const c = calc(), d = i > 0 ? c.debts[i - 1] : null, done = i <= c.settledN, es = isEs();
  const state = done ? (es ? 'Alcanzado' : 'Reached') : i === c.settledN + 1 ? (es ? 'Próximo' : 'Up next') : (es ? 'Más adelante' : 'Ahead');
  const name = i === 0 ? (es ? 'Campamento base' : 'Base camp') : d ? d.name : (es ? 'Hito' : 'Milestone');
  const body = i === 0 ? (es ? 'Aquí empieza tu ascenso.' : 'Your climb starts here.') : !d ? '' : done ? (es ? `Resolviste esta deuda y ahorraste ${usd0(d.amt - d.paid - d.fee)}.` : `You resolved this debt and saved ${usd0(d.amt - d.paid - d.fee)}.`) : (es ? 'Cuando haya fondos suficientes, podremos presentar una oferta a tu acreedor.' : 'We will work on this debt once there are enough funds for a strong offer.');
  return { c, d, i, done, state, name, body, title: (i === 0 ? '' : (es ? 'Hito ' : 'Milestone ') + i + ' · ') + state };
}
const closeMs = () => $$('.hb-mscard', root).forEach((x) => x.remove());
let msTimer = 0, msQuiet = 0, msSheet = null;
const msClear = () => { clearTimeout(msTimer); };
const msLater = () => { msClear(); msTimer = setTimeout(closeMs, 220); };
const msRestore = (g) => { msQuiet = Date.now() + 400; if (g && g.isConnected) g.focus && g.focus(); };
const msGroup = (i) => $('.waypoint.ms[data-ms="' + i + '"]', root);
/* Ordered text alternative to the markers: one button per milestone, in route order. */
function sizeHits() {
  const hits = $$('.waypoint.ms .ms-hit', root);
  hits.forEach((e) => { const k = e.getScreenCTM && e.getScreenCTM(); if (k && k.a > 0) e.setAttribute('r', String(Math.ceil((23 / k.a) * 10) / 10)); });
  /* Dense route: when neighbouring 44px targets would overlap, the markers become visual only and the visible Milestones button is the way in. */
  const pts = hits.map((e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  const dense = pts.some((q, i) => i && Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) < 44);
  hits.forEach((e) => { e.style.pointerEvents = dense ? 'none' : 'all'; });
  $$('.waypoint.ms', root).forEach((g) => { g.style.pointerEvents = dense ? 'none' : ''; });
  root.classList.toggle('hb-ms-dense', dense);
}
function msList(c, row) {
  const items = [];
  for (let i = 0; i <= c.n; i++) { const m = msInfo(i); items.push(h('li', null, h('button', { type: 'button', class: 'ms-alt', 'data-ms-alt': String(i), 'aria-label': (i === 0 ? m.name : m.title + ', ' + m.name) }, i === 0 ? m.name : m.title + ' · ' + m.name))); }
  const open = !!H.msOpen, ol = h('ol', { id: 'msList', class: 'ms-list' + (open ? ' open' : ''), hidden: !open, 'aria-label': isEs() ? 'Hitos de tu ascenso' : 'Milestones on your climb' }, ...items);
  const tg = h('button', { type: 'button', class: 'ms-toggle', 'aria-expanded': String(open), 'aria-controls': 'msList', onclick: () => { H.msOpen = !H.msOpen; ol.classList.toggle('open', H.msOpen); ol.hidden = !H.msOpen; tg.setAttribute('aria-expanded', String(H.msOpen)); tg.lastChild.textContent = H.msOpen ? L2('Hide milestone list', 'Ocultar lista de hitos') : L2('Show milestone list', 'Mostrar lista de hitos'); } }, ic('flag', 16, 2), h('span', null, open ? L2('Hide milestone list', 'Ocultar lista de hitos') : L2('Show milestone list', 'Mostrar lista de hitos')));
  if (row) row.prepend(tg);
  return h('div', { class: 'ms-wrap' }, row ? null : tg, ol);
}
function msPreview(g, pinned) {
  closeMs(); msClear(); $$('.waypoint.ms.hl', root).forEach((x) => x.classList.remove('hl')); g.classList.add('hl');
  const i = Number(g.dataset.ms), m = msInfo(i), phone = matchMedia('(max-width: 899px)').matches;
  if (pinned && phone) {
    const sh = msSheet = sheet(m.name, h('div', { 'data-vo': 'milestone-card' }, h('small', { class: 'cl-rank' }, m.title), h('p', null, m.body), m.d ? h('button', { type: 'button', class: 'btn ghost', onclick: () => { sh.close(); debtSheet(m.d, i - 1, m.c); } }, isEs() ? 'Ver detalles' : 'See details') : null), { onClose: () => msRestore(altOf(g)) });
    return;
  }
  const card = h('div', { class: 'hb-mscard' + (pinned ? ' pinned' : ''), role: pinned ? 'dialog' : 'tooltip', 'data-vo': 'milestone-card', 'aria-label': m.name },
    h('small', { class: 'cl-rank' }, m.title), h('b', null, m.name), h('p', null, m.body),
    pinned ? h('div', { class: 'cl-acts' }, m.d ? h('button', { type: 'button', class: 'btn sm', onclick: () => { closeMs(); debtSheet(m.d, i - 1, m.c); } }, isEs() ? 'Ver detalles' : 'See details') : null, h('button', { type: 'button', class: 'btn sm ghost', onclick: () => { closeMs(); msRestore(altOf(g)); } }, isEs() ? 'Cerrar' : 'Close')) : null);
  root.append(card);
  const r = g.getBoundingClientRect(), R = root.getBoundingClientRect(), w = card.offsetWidth || 280;
  card.style.left = Math.max(8, Math.min(R.width - w - 8, r.left - R.left + r.width / 2 - w / 2)) + 'px';
  const below = r.top - R.top < 220; card.style.top = (below ? r.bottom - R.top + 10 : Math.max(8, r.top - R.top - card.offsetHeight - 10)) + 'px';
  if (pinned) { const f = card.querySelector('button'); if (f) f.focus(); card.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); closeMs(); msRestore(altOf(g)); } }); }
  else { card.addEventListener('pointerenter', msClear); card.addEventListener('pointerleave', msLater); }
  card.classList.add(below ? 'below' : 'above');
}
const altOf = (g) => { const a = $('.ms-alt[data-ms-alt="' + g.dataset.ms + '"]', root); return a && !a.closest('[hidden]') && a.offsetParent ? a : $('.ms-toggle', root) || g; };
function wireMilestones() {
  if (root.dataset.msWired) return; root.dataset.msWired = '1'; addEventListener('resize', () => requestAnimationFrame(sizeHits));
  const at = (e) => { const t = e.target; if (!t.closest) return null; const g = t.closest('.waypoint.ms'); if (g) return g; const a = t.closest('.ms-alt'); return a ? msGroup(a.dataset.msAlt) : null; };
  const pinned = () => $('.hb-mscard.pinned', root);
  root.addEventListener('pointerover', (e) => { const g = at(e); if (g && e.pointerType !== 'touch' && !pinned()) msPreview(g, false); });
  root.addEventListener('pointerout', (e) => { if (at(e) && !pinned()) msLater(); });
  root.addEventListener('focusin', (e) => { const g = at(e); if (g && Date.now() > msQuiet && !pinned()) msPreview(g, false); });
  root.addEventListener('focusout', (e) => { if (at(e) && !pinned()) { closeMs(); $$('.waypoint.ms.hl', root).forEach((x) => x.classList.remove('hl')); } });
  root.addEventListener('click', (e) => { const g = at(e); if (g) msPreview(g, true); });
  root.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (msSheet && $('.hb-sheet.on [data-vo="milestone-card"]', root)) { msSheet.close(); msSheet = null; return; } if ($('.hb-mscard', root) && !pinned()) closeMs(); });
}

/* ---------- shell ---------- */
const NAV = [['home', 'Home', 'home'], ['climb', 'My climb', 'mountain'], ['accounts', 'Accounts', 'bank']];
/* Grow is no longer a main destination. It opens from the avatar menu as Explore. */
const climbEnv = () => ({ ...journeyEnv(), ctx, openDebt: debtSheet, closeSheets, callSheet });
export async function openHub(c) {
  { const ql = new URLSearchParams(location.search).get('lang'); if (ql === 'es' || ql === 'en') document.body.dataset.lang = ql; } // QA path: ?lang=es shows the Spanish hub chrome
  ensureVoice(); // so the Summit and Liv voice are ready
  init(c); H.auto = window.DEX.test ? false : (c.product?c.auto:true); c.setAuto(H.auto);
<<<<<<< HEAD
  if (!document.getElementById('hb-css')) document.head.append(h('link', { id: 'hb-css', rel: 'stylesheet', href: new URL('./hub.css?v=fdrtest8', import.meta.url).href + '?v=fdrtest8' }));
=======
  if (!document.getElementById('hb-css')) document.head.append(h('link', { id: 'hb-css', rel: 'stylesheet', href: new URL('./hub.css?v=fdrtest4', import.meta.url).href + '?v=fdrtest4' }));
>>>>>>> 8a79b846472bbeb7a6ef9b1d370e46da2e7c17aa
  if (!document.getElementById('hb-mt-css')) document.head.append(h('link', { id: 'hb-mt-css', rel: 'stylesheet', href: new URL('./mountains/mountains.css', import.meta.url).href + '?v=mt2' }));
  await new Promise((r) => { const l = document.getElementById('hb-css'); if (l.sheet) r(); else { l.addEventListener('load', r); l.addEventListener('error', r); setTimeout(r, 1500); } });
  document.body.classList.add('modal-open');
  try { window.DexAnalytics && window.DexAnalytics.setStep('hub-open', 'hub'); } catch (_) {}
  root = h('div', { class: 'hb hb-intro', id: 'hb' }); document.body.append(root);
<<<<<<< HEAD
  if (isEs()) { document.documentElement.lang = 'es'; import('./hub-es.js?v=fdrtest8').then((m) => m.startEs(document.body, () => [H.goal, H.goal2 && H.goal2.name, ...(H.myGoals || []).map((x) => x.name), H.why && H.why.text, H.after && H.after.goal, H.first].filter(Boolean).map((x) => String(x).trim().toLowerCase()))); }
=======
  if (isEs()) { document.documentElement.lang = 'es'; import('./hub-es.js?v=fdrtest4').then((m) => m.startEs(document.body, () => [H.goal, H.goal2 && H.goal2.name, ...(H.myGoals || []).map((x) => x.name), H.why && H.why.text, H.after && H.after.goal, H.first].filter(Boolean).map((x) => String(x).trim().toLowerCase()))); }
>>>>>>> 8a79b846472bbeb7a6ef9b1d370e46da2e7c17aa
  root.addEventListener('pointerdown', (e) => { if (H.auto && e.isTrusted) setAuto(false); }, true);
  root.addEventListener('keydown', (e) => { if (H.auto && e.isTrusted && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) setAuto(false); }, true);
  if (window.DEX.test && window.DEX.startTab) { const k = window.DEX.startTab; if (k !== 'help') H.tab = k; shell(); if (k === 'help') helpSheet(); }
  else if(c.product){
    loadRelationship();shell();
    if(H.auto)runTour();
  }else await welcome();
}
export function closeHub() { if (!root) return; H.auto = false; H.gen++; root && root.remove(); root = null; sheets.length = 0; document.body.classList.remove('modal-open'); ctx.onExit && ctx.onExit(); }

/* ---------- welcome and onboarding ---------- */
async function welcome() {
  const wrap = h('div', { class: 'hbw' }); root.append(wrap);
  const brandLogo = h('img', { class: 'hbw-logo', src: H.B.logo, alt: H.B.name });
  const slides = [];
  const ids = ['hello', 'app', 'climb', 'bank', 'notif'];
  const dots = h('div', { class: 'hbw-bars' }); let idx = 0;
  const body = h('div', { class: 'hbw-body' });
  const skip = h('button', { type: 'button', class: 'hbw-skip', 'data-vo': 'go-home', onclick: () => finish() }, 'Go to Home');
  wrap.append(h('div', { class: 'hbw-top' }, brandLogo, skip), dots, body);
  const next = h('button', { type: 'button', class: 'btn cta-big hbw-next', id: 'hbNext' }, 'Continue');
  const foot = h('div', { class: 'hbw-foot' }, next); wrap.append(foot);

  /* 0 welcome */
  slides.push(() => h('div', { class: 'hbw-s hbw-hello' },
    h('div', { class: 'hbw-sun' }, ...Array.from({ length: 9 }, (_, i) => h('i', { style: `--r:${(i - 4) * 17}deg;--d:${(i * 0.07).toFixed(2)}s` }))),
    h('h1', null, `Welcome, ${esc(H.first)}.`), h('p', { class: 'hbw-lead' }, 'You just took the hardest step. This is your home for everything money, and the first thing it will help you do is get free of debt.'),
    h('div', { class: 'hbw-chips' }, ['Your climb', 'All your banks', 'Move money', 'Help any time'].map((t, i) => h('span', { style: `--d:${(0.5 + i * 0.12).toFixed(2)}s` }, t)))));
  /* 1 app */
  slides.push(appSlide);
  /* 2 climb */
  slides.push(() => { const c = calc(); return h('div', { class: 'hbw-s' }, h('div', { class: 'hbw-art' }, mountain(c, { id: 'w' })), h('h2', null, 'Your climb to freedom'), h('p', { class: 'hbw-lead' }, `${c.n} debts, ${c.n} milestones. As each one is resolved you move up the mountain, and we line up the next. Your monthly deposit of ${usd0(H.monthly)} into your resolution account is what powers every step.`)); });
  /* 2 banks */
  slides.push(() => {
    const list = h('div', { class: 'hbw-banks' });
    const draw = () => list.replaceChildren(...H.accts.map((a) => h('div', { class: 'hbw-bank' }, bankMark(a.bank), h('span', null, h('b', null, a.bank + ' ' + a.name), h('small', null, '••' + a.last)), h('span', { class: 'hbw-ok' }, ic('check', 14, 3)))));
    draw();
    const add = h('button', { type: 'button', class: 'btn ghost', id: 'hbAddBank', style: {width:'fit-content',maxWidth:'100%',marginInline:'auto',paddingInline:'20px'}, onclick: async () => { const r = await ctx.plaidLink(); if (r) { addLinked(r); draw(); $('#hbNext',root).textContent='Continue'; } } }, ic('plus', 18, 2.4), 'Connect another bank');
    return h('div', { class: 'hbw-s' }, h('div', { class: 'hbw-art hbw-art2' }, ic('bank', 56, 1.4)), h('h2', null, 'Bring all your banks together'), h('p', { class: 'hbw-lead' }, 'Connect every account you use, at any bank, to see the whole picture and move money between them. Your logins stay with your bank.'), list, add);
  });
  /* 3 notifications */
  slides.push(() => {
    const row = (k, t, d) => { const b = h('button', { type: 'button', class: 'hb-sw' + (H.notif[k] ? ' on' : ''), role: 'switch', 'aria-checked': String(!!H.notif[k]), 'aria-label': t, onclick: () => { H.notif[k] = !H.notif[k]; b.classList.toggle('on', H.notif[k]); b.setAttribute('aria-checked', String(H.notif[k])); } }, h('i')); return h('div', { class: 'hb-set' }, h('span', null, h('b', null, t), h('small', null, d)), b); };
    return h('div', { class: 'hbw-s' }, h('div', { class: 'hbw-art hbw-art2' }, ic('bell', 56, 1.4)), h('h2', null, 'How we will stay with you'), h('p', { class: 'hbw-lead' }, 'You will not be climbing alone. Choose how you want to hear from us while your debts are being resolved.'),
      h('div', { class: 'hb-card hbw-set' }, row('push', 'Push notifications', 'Deposits, offers and alerts on your phone'), row('sms', 'Text messages', H.B.phone), row('email', 'Email', 'Summaries and documents'), row('budget', 'Weekly budget check-in', 'A nudge to stay on track'),
        h('div', { class: 'hb-set col' }, h('span', null, h('b', null, 'Regular check-in call with your rep'), h('small', null, 'We will never settle anything without your approval.')), h('div', { class: 'hb-chips' }, ['Weekly', 'Every two weeks', 'Monthly', 'Only when needed'].map((t) => h('button', { type: 'button', class: H.checkin === t ? 'on' : '', 'data-checkin': t, onclick: (e) => { H.checkin = t; $$('button', e.currentTarget.parentNode).forEach((b) => b.classList.toggle('on', b === e.currentTarget)); } }, t))))));
  });
  const total = slides.length;
  const paint = () => {
    dots.replaceChildren(...slides.map((_, i) => h('i', { class: i < idx ? 'on' : i === idx ? 'cur' : '' })));
    const s = slides[idx](); s.classList.add('hbw-in'); body.replaceChildren(s);
    const id = ids[idx]; next.textContent = id === 'hello' ? "Let's take a look" : idx === total - 1 ? 'Take me to my home' : id === 'bank' ? (H.accts.length > 1 ? 'Continue' : 'Skip for now') : id === 'app' ? (H.todo.app ? 'Continue' : 'Maybe later') : 'Continue';
    skip.hidden = idx === total - 1;
  };
  const finish = () => { wrap.classList.add('out'); setTimeout(() => { if (wrap.isConnected) { wrap.remove(); shell(); } }, reduced() ? 0 : 450); };
  next.addEventListener('click', () => { if (idx === total - 1) finish(); else { idx++; paint(); } });
  let sx = null; body.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  body.addEventListener('touchend', (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (dx < -50 && idx < total - 1) { idx++; paint(); } else if (dx > 50 && idx > 0) { idx--; paint(); } });
  paint();
  if(window.DEX.intro)await window.DEX.intro;
  if (H.auto) setTimeout(() => { if (H.auto && root) runTour(); }, 300);
}
function qr() {
  let seed = 7; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const N = 21, cells = [], fin = (x, y) => (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let on = rnd() > 0.52;
    if (fin(x, y)) { const lx = x % 14, ly = y % 14, ex = x < 7 ? x : x - 14, ey = y < 7 ? y : y - 14; const d = Math.max(Math.abs(ex - 3), Math.abs(ey - 3)); on = d === 3 || d <= 1; }
    if (on) cells.push(`<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`);
  }
  return `<svg viewBox="0 0 21 21" width="132" height="132" fill="#1f2120" shape-rendering="crispEdges" role="img" aria-label="QR code to download the app">${cells.join('')}</svg>`;
}
function appSlide() {
  const mobile = window.matchMedia('(max-width: 899px)').matches;
  const store = (kind) => h('button', { type: 'button', class: 'hbw-store', style: 'display:block;position:relative;width:100%;padding:0;margin:0;border:0;background:none;line-height:0;cursor:pointer', 'data-store': kind, 'aria-label': kind === 'ios' ? 'Download on the App Store' : 'Get it on Google Play', onclick: (e) => { H.todo.app = 1; e.currentTarget.classList.add('got'); $('.hbw-got', e.currentTarget).hidden = false; const nx = $('#hbNext'); if (nx) nx.textContent = 'Continue'; } },
    h('img', { src: new URL(kind === 'ios' ? './badge-app-store.png' : './badge-google-play.png', import.meta.url).href + '?v=' + V, alt: '', width: 312, height: 92, style: 'display:block;width:100%;height:auto' }), h('span', { class: 'hbw-got', hidden: true }, ic('check', 16, 3)));
  const sent = h('div', { class: 'hbw-sent', hidden: true });
  const text = h('button', { type: 'button', class: 'hb-link', id: 'hbText', onclick: () => { sent.hidden = false; sent.textContent = 'Link sent to ' + (ctx.data.phone || 'your phone') + '.'; H.todo.app = 1; const nx = $('#hbNext'); if (nx) nx.textContent = 'Continue'; } }, ic('phone', 16, 2), 'Text me a download link');
  const phone = h('div', { class: 'hbw-phone', 'aria-hidden': 'true' }, h('i', { class: 'hbw-notch' }), h('div', { class: 'hbw-ph-top' }, h('b', null, 'Hi, ' + H.first), h('span')), h('div', { class: 'hbw-ph-card' }, mountain(calc(), { id: 'p' })), h('div', { class: 'hbw-ph-row' }, h('i'), h('i'), h('i')), h('div', { class: 'hbw-ph-bar' }, h('i'), h('i'), h('b'), h('i'), h('i')));
  return h('div', { class: 'hbw-s hbw-app' }, h('span', { class: 'hbw-star' }, ic('star', 14, 2), 'Most important step'), phone, h('h2', null, 'Get the app'), h('p', { class: 'hbw-lead' }, 'Your deposits, your climb, your messages and every settlement to approve, all in your pocket. Alerts come straight to your phone, and your chat with ' + H.B.assistant + ' picks up right where you left off.'),
    h('div', { class: 'hbw-stores' }, mobile ? [store('ios'), store('android')] : h('div', { class: 'hbw-qr' }, h('div', { class: 'hbw-qrb', html: qr() }), h('div', null, h('b', null, 'Scan with your phone'), h('small', null, 'Opens the app store for your device'), h('div', { class: 'hbw-stores' }, store('ios'), store('android'))))), text, sent);
}
function addLinked(r) {
  const m = r.match(/^(.*) (Checking|Savings) ••(\d+)$/); if (!m) return;
  if (H.accts.some((a) => a.bank === m[1] && a.last === m[3])) return;
  const seed = Number(m[3]) || 1000; const a = { id: 'a' + H.seq++, bank: m[1], name: m[2], last: m[3], bal: m[2] === 'Savings' ? 6000 + (seed % 9000) + 0.12 : 900 + (seed % 3200) + 0.46, type: m[2].toLowerCase(), ext: true };
  H.accts.push(a);
  const t = (d, desc, amt, cat) => H.tx.push({ id: H.seq++, acct: a.id, date: daysAgo(d), desc, amt, cat, status: 'Posted' });
  if (a.type === 'savings') { t(4, 'Interest paid', 8.42, 'Interest'); t(20, 'Transfer from checking', 250, 'Transfer'); } else { t(2, 'Target', -(52.18), 'Shopping'); t(6, 'Direct deposit', 1480, 'Income'); t(9, 'Lyft', -(14.9), 'Transportation'); }
}


/* ---------- auto-play (same pattern as the enrollment flow: plays on its own, stops when the viewer takes over, play/pause pill) ---------- */
const STOP = { stop: 1 };
/* the play/pause control is the same one the enrollment flow uses (the Prototype pill). The page's state is the source of truth. */
export const hubOpen = () => !!root && !!H;
export const hubScenes = () => ctx.product?NAV.map(([id,label])=>[label,H.tab===id]):SCEN.map(([l], i) => [l, i === H.scen]);
export function setScen(i) {
  if (!hubOpen() || !SCEN[i]) return;
  try { window.DexAnalytics && window.DexAnalytics.setStep('hub-scene-' + i, 'hub'); } catch (_) {}
  setAuto(false);
  closeSheets();
  if(ctx.product){H.ph=i;go(productTabs[i]);return}
  H.camp = null;
  H.scen = i;
  // Resume at welcome tasks, account tour, acceleration, final climb or savings.
  H.ph = [1, 5, 9, 10, 11][i];
  H.accountId = null;
  H.tab = 'home';
  $('#devBtn')?.setAttribute('aria-expanded','false');
  const welcomeScreen = $('.hbw', root);
  if (welcomeScreen) {
    welcomeScreen.remove();
    shell();
  } else render();
}
export function hubAuto(on) { if (!H || !root) return; H.auto = on; H.gen++; if (on) runTour(); }
function setAuto(on) { ctx.setAuto(on); }
async function runTour() {
  const g = ++H.gen; H.auto = true;
  const live = () => H && H.auto && g === H.gen && root;
  const w = async (ms) => { await sleep(ms*1.28); if (!live()) throw STOP; };
  const until = async (sel, n) => { for (let i = 0; i < (n || 50) && !$(sel, root); i++) await w(100); return $(sel, root); };
  const press=async el=>{
    const panel=el.closest('.hb-sh');
    if(panel&&!reduced()){
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
      await Promise.allSettled(panel.getAnimations().filter(a=>a.transitionProperty).map(a=>a.finished));
      if(!live())throw STOP;
    }
    if(!await preview(el,live)){if(live())ctx.setAuto(false);throw STOP}
    /* Normal: at least 5 s between account actions, counting cursor travel and the 1 s settled hold. */
    /* Normal: at least 5 s between activations. Cursor travel and its 1 s hold count inside that time. */
    if(speed()==='normal'&&H.lastAct){const gap=5000-(Date.now()-H.lastAct)-cursorPlan(el);if(gap>0)await w(gap/1.28)}
    await cursorTo(el,live);
    if(!live())throw STOP;
    H.lastAct=Date.now();
    cursorRing();
    el.classList.add('hb-tap');
    try{await w(220);el.click()}finally{setTimeout(()=>el.classList.remove('hb-tap'),400)}
  };
  const click = async (sel, ms) => { const el = await until(sel); if(!el)throw STOP; await press(el); await w(ms == null ? 700 : ms); return el; };
  const type = async (sel, text) => { const el = await until(sel); if (!el||!await preview(el,live,150)) return; for (const ch of text) { el.value += ch; el.dispatchEvent(new Event('input', { bubbles: true })); await w(70); } };
  const tab = async (id, dwell) => { const el = $$('[data-tab="' + id + '"]', root).find((e) => e.offsetParent); if (el) await press(el); else go(id); await w(dwell || 2200); };
  const closeSheet = async () => { await until('.hb-sheet.on .hb-sh-x'); const x = $$('.hb-sheet.on .hb-sh-x', root).pop(); if (x) await press(x); await w(500); };
  // Commit one settlement only after the pen arrives. A paused leg can restart.
  async function climbTo(target) {
    if(H.tab!=='home') await tab('home',950);
    if(scroller.scrollTop) {scroller.scrollTo({top:0,behavior:reduced()?'instant':'smooth'});await w(650)}
    while(calc().settledN<target) {
      const {settledN:i,n}=calc(), svg=$('.hb-hero .mt2',root);
      if(!svg) throw STOP;
      const route=$('.route-fill',svg), head=$('.route-head',svg), pen=$('.pen',head);
      const TR=($('.route-fill polyline',svg)?.getAttribute('points')||'').trim().split(/\s+/).map(q=>q.split(',').map(Number)).filter(q=>q.length===2&&q.every(Number.isFinite)),
        T=TR.length>3?TR:undefined, length=trailAt(1,T)[2];
      function draw(t){
        const fraction=(i+t)/n, [x,y]=trailAt(fraction,T);
        route.setAttribute('stroke-dasharray',fraction*length+' '+2*length);
        head.setAttribute('transform',`translate(${x},${y})`);
        pen.setAttribute('visibility',t?'visible':'hidden');
      }
      if(!reduced()){
        let last=performance.now(),elapsed=0;
        try {
          for(;;){
            await new Promise(requestAnimationFrame);
            if(!live()||!svg.isConnected)throw STOP;
            const now=performance.now();
            if(!isPaused())elapsed+=Math.min(64,now-last);
            last=now;
            const t=Math.min(1,elapsed/1650);
            draw(t*t*(3-2*t));
            if(t===1)break;
          }
        }catch(err){draw(0);throw err}
      }
      H.camp=i+1;
      H.scen=H.camp===n?4:Math.max(1,Math.min(3,Math.round(4*H.camp/n)));
      render();
      view.firstElementChild.style.animation="none";
      const ring=$('.hb-hero .route-head circle',root);
      if(ring&&!reduced())ring.animate([{r:'30px',opacity:1},{r:'83px',opacity:0}],{duration:850,easing:'ease-out'});
      await w(H.camp===n?7400:1450);
    }
  }
  const phases = [
    async () => {
      while ($('.hbw', root)) {
        const cur = $$('.hbw-bars i', root).findIndex((i) => i.classList.contains('cur')), id = ['hello', 'app', 'climb', 'bank', 'notif'][cur];
        await w(id === 'hello' ? 2600 : 2200);
        if (id === 'app') { const nx = $('#hbNext', root); if (nx) nx.textContent = 'Continue'; }
        if (id === 'bank' && H.accts.length < 2) { await click('#hbAddBank', 300);
          const search=document.querySelector('.pl-list')?.parentElement.querySelector('input[type=search]');
          if(search&&H.bank==='Chase'){
            search.value='Bank of America';
            search.dispatchEvent(new Event('input',{bubbles:true}));
          }
          await ctx.plaidAuto(w);
          await w(900);
          $('#hbNext',root).textContent='Continue'; }
        await click('#hbNext', 700);
      }
      await until('.hb-wrap'); await w(2600);
    },
    async () => {
      if(H.todo.sign)return;
      await click('#hbBell',1600);
      await click('[data-notice="sign"] .in-action',1600);
      await click('#signGo',1500);
      await click('.hb-ok .btn');
    },
    async () => {
      await tab('climb',1400);
      await click(matchMedia('(min-width:900px)').matches?'.hb-liv-side':'#hbLiv',1100);
      await click('[data-vo="liv-text"]',900);
      await type('#hbChatIn','When is my first settlement?');
      $('#hbChatIn',root)?.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
      await w(4700);
      await closeSheet();
    },
    async () => {
      if(calc().settledN||H.firstApproved)return;
      if(H.tab!=='climb')await tab('climb');
      await click('button.hb-camp',1700);
      await click('#sampleOffer',2600);
      await click('#acceptSample',1400);
      await click('.hb-ok .btn');
    },
    async () => {await climbTo(1)},
    async () => {
      await tab('accounts',1450);
      await click('[data-account="fund"]',1800);
      await click('button.ld-row',1900);
      await closeSheet();
      await click('.ledger nav button');
      await click('.hb-seg button:nth-child(2)',1800);
      await click('button.sp-row',1750);
      await click('.hb-seg button:first-child');
    },
    async () => {
      if(H.demoCheck)return;
      if(H.tab!=='accounts'||H.accountId)await tab('accounts');
      if(H.acctMode==='spending')await click('.hb-seg button:first-child');
      await click('.hb-net .hb-two button:last-child');
      await click('[data-side=front]');
      await click('[data-side=back]');
      await type('#chkAmt','250');
      await click('#chkGo',1600);
      await click('.hb-ok .btn');
    },
    async () => {
      if(H.demoTransfer)return;
      if(H.tab!=='accounts'||H.accountId)await tab('accounts',900);
      await click(matchMedia('(min-width:900px)').matches?'.hb-sidemove':'[data-vo="add-resolution"]',950);
      await type('#mvAmt','250');
      await click('#mvGo',1500);
      await click('#mvConfirm',1600);
      await click('.hb-ok .btn');
    },
    async () => {await climbTo(Math.max(1,Math.floor(H.debts.length/2)))},
    async () => {
      if(calc().free||H.extra)return;
      await tab('climb',1300);
      await click('.hb-accel',2400);
      await click('.hb-sheet.on .btn',1500);
    },
    async () => {
      await climbTo(H.debts.length);
      /* The Summit waits for an explicit "See what's next"; auto-play activates it so the next peaks appear, on both layouts. */
      let b=null;for(let i=0;i<80&&!b&&live();i++){b=document.querySelector('[data-vo="summit-continue"]');if(!b)await w(150)}
      if(b){await w(1800);if(!live())throw STOP;b.classList.add('hb-tap');await w(220);b.click();await w(5200)}
    },
    async () => {
      if(H.demoFund)return;
      if(H.records.some(r=>r.title===PRODUCTS.savings.t)){H.demoFund=H.accts.find(a=>a.type==='savings'&&a.own)?.id;return}
      await tab('grow',1800);
      await click('[data-prod=savings]',1300);
      const form='.hb-sheet.on form.ap-form';
      const advance=async()=>{
        const current=await until(form);
        if(!current)throw STOP;
        for(const box of current.querySelectorAll('input[type=checkbox]:not(:checked)')){
          await press(box);await w(280);
        }
        await click(form+' button[type=submit]',1550);
        if(current.isConnected)throw STOP;
      };
      await advance();
      await advance();
      await advance();
      await advance();
      H.demoFund=H.accts.at(-1).id;
      await click('.hb-sheet.on .ap-form button.btn',1400);
    },
    async () => {
      if(!H.demoFund)return;
      if(H.tab!=='accounts'||H.accountId)await tab('accounts');
      await click('[data-account="'+H.demoFund+'"]',2100);
      await tab('home',2600);
      const goal=$('[data-funded]',root);if(goal)await preview(goal,live,2200);
    }
  ];
  try {
    if(sheets.length){closeSheets();await w(400)}
    if(ctx.product){
      for(;H.ph<productTabs.length;H.ph++){
        await w(2700);
        if(H.tab!==productTabs[H.ph])await tab(productTabs[H.ph],1800);
      }
      H.ph=0;ctx.setAuto(false);return;
    }
    while(H.ph<phases.length){
      await phases[H.ph]();
      if(!live())throw STOP;
      H.ph++;
    }
    H.ph=0;ctx.setAuto(false);
  } catch(e){if(e!==STOP)throw e;if(live())ctx.setAuto(false)}
}
/* ---------- main shell ---------- */
let view = null, scroller = null, tabbar = null, side = null;
function shell() {
  root.classList.remove('hb-intro'); wireMilestones();
  /* Spanish pass already started on the document at open */
  side = h('aside', { class: 'hb-side', 'aria-label': 'Main' });
  const sideNav = () => {
    side.replaceChildren(
      h('div', { class: 'hb-slogo' }, h('img', { src: H.B.logo, alt: H.B.name })),
      h('button', { type: 'button', class: 'hb-liv-side', 'data-vo': 'liv-side', onclick: () => livStart() }, livImg('sm'), h('span', { class: 'hb-sn-t' }, isEs() ? `Pregúntale a ${H.B.assistant}` : `Ask ${H.B.assistant}`, h('small', { class: 'hb-ai' }, livT('ai')))),
      h('nav', null, h('button', { type: 'button', class: 'btn hb-sidemove', onclick: () => ctx.product?moveSheet('transfer'):moveSheet('resolution') }, ic('plus', 18, 2.4), ctx.product?'Transfer':'Add money'),
        ...NAV.map(([id, label, ico]) => h('button', { type: 'button', class: 'hb-sn' + (H.tab === id ? ' on' : ''), 'data-tab': id, onclick: () => go(id) }, ic(ico, 20), label))));
  };
  const menuItems = () => [['upload', 'Documents', 'docs'], ['lock', 'Vault', 'vault'], ['user', 'Profile and settings', 'profile'], ['chart', 'Explore', 'grow'], ['headset', 'Help and support', 'help']];
  const mq = () => matchMedia('(max-width: 899px)').matches;
  const closeMenu = (restore) => { const m = $('.hb-menu-wrap', root); if (m) m.remove(); const b = $('#hbAv', root); if (b) { b.setAttribute('aria-expanded', 'false'); if (restore) b.focus(); } document.removeEventListener('keydown', menuKeys, true); };
  const menuKeys = (e) => {
    const m = $('.hb-menu-pop', root); if (!m) return;
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); return; }
    if (e.key === 'Tab' && mq()) { const f = [...m.querySelectorAll('button')].filter((x) => !x.disabled); if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
  };
  const toggleMenu = () => {
    if ($('.hb-menu-wrap', root)) { closeMenu(true); return; }
    const phone = mq(), ES = isEs();
    const T = ES ? { title: 'Mi cuenta', close: 'Cerrar', Documents: 'Documentos', Vault: 'Bóveda', Profile: 'Perfil y ajustes', Explore: 'Explorar', Help: 'Ayuda y soporte', Out: 'Cerrar sesión' } : { title: 'My account', close: 'Close', Documents: 'Documents', Vault: 'Vault', Profile: 'Profile and settings', Explore: 'Explore', Help: 'Help and support', Out: 'Log out' };
    const names = { docs: T.Documents, vault: T.Vault, profile: T.Profile, grow: T.Explore, help: T.Help };
    const rowBtn = (i, t, id, fn, cls) => h('button', { type: 'button', class: 'hb-mrow' + (cls ? ' ' + cls : '') + (H.tab === id ? ' on' : ''), 'data-menu': id, onclick: fn }, h('span', { class: 'hb-mrow-i' }, ic(i, 20)), h('span', { class: 'hb-mrow-t' }, t), ic('chevR', 18, 2.2));
    const nav = (id) => () => { closeMenu(false); if (id === 'help') helpSheet(); else { go(id); const hd = $('.hb-page h1, .hb-page h2', root); if (hd) { hd.tabIndex = -1; hd.focus({ preventScroll: true }); } } };
    const title = h('h2', { class: 'hb-menu-title', id: 'hbMenuT', tabindex: '-1' }, T.title);
    const pop = h('div', { class: 'hb-menu-pop' + (phone ? ' sheet' : ''), role: 'dialog', 'aria-modal': phone ? 'true' : 'false', 'aria-labelledby': 'hbMenuT', 'data-vo': 'account-menu' },
      h('div', { class: 'hb-menu-h' }, h('span', { class: 'hb-menu-av', 'aria-hidden': 'true' }, (H.first[0] || 'J').toUpperCase()), h('div', { class: 'hb-menu-who' }, title, h('small', null, H.first)),
        h('button', { type: 'button', class: 'hb-menu-x', 'aria-label': T.close, onclick: () => closeMenu(true) }, ic('x', 20, 2.2))),
      h('div', { class: 'hb-menu-b' }, ...menuItems().map(([i, t, id]) => rowBtn(i, names[id] || t, id, nav(id))), rowBtn('x', T.Out, 'out', () => { closeMenu(false); closeSheets(); closeHub(); }, 'out')));
    const wrap = h('div', { class: 'hb-menu-wrap' + (phone ? ' phone' : '') }, h('div', { class: 'hb-menu-back', onclick: () => closeMenu(true) }), pop);
    root.append(wrap); const b = $('#hbAv', root); if (b) b.setAttribute('aria-expanded', 'true');
    if (phone) title.focus(); else { const f = pop.querySelector('.hb-menu-b button'); if (f) f.focus(); }
    document.addEventListener('keydown', menuKeys, true);
  };
  const top = h('header', { class: 'hb-top' },
    h('div', { class: 'hb-hi' }, h('small', null, greeting()), h('b', null, H.first)),
    h('div', { class: 'hb-top-r' }, h('button', { type: 'button', class: 'hb-ib', 'aria-label': 'Notifications', id: 'hbBell', onclick: () => go('notifs') }, ic('bell', 21), h('em', { class: 'hb-dot', hidden: !unread() })),
      h('button', { type: 'button', class: 'hb-av', id: 'hbAv', 'aria-label': 'Your account menu', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', onclick: toggleMenu }, (H.first[0] || 'J').toUpperCase())));
  scroller = h('main', { class: 'hb-scroll', id: 'hbScroll' }); view = h('div', { class: 'hb-wrap' }); scroller.append(view);
  tabbar = h('nav', { class: 'hb-tabs', 'aria-label': 'Main' });
  const tabs = () => tabbar.replaceChildren(...[NAV[0], NAV[1], NAV[2], null].map((t) => t ? h('button', { type: 'button', class: 'hb-tab' + (H.tab === t[0] ? ' on' : ''), 'data-tab': t[0], onclick: () => go(t[0]) }, ic(t[2], 23), h('span', null, t[1])) : h('button', { type: 'button', class: 'hb-fab hb-liv-fab', 'aria-label': livT('fab'), id: 'hbLiv', 'data-vo': 'liv-start', onclick: () => livStart() }, livImg('fab'), h('span', { class: 'hb-fab-t' }, (isEs() ? 'Pregúntale a ' : 'Ask ') + H.B.assistant))));
  shell.paint = () => { sideNav(); tabs(); };
  root.append(side, h('div', { class: 'hb-col' }, top, scroller, tabbar));
  shell.paint(); render(true);
}
const greeting = () => { const hr = new Date().getHours(), es = isEs(); return hr < 12 ? (es ? 'Buenos días' : 'Good morning') : hr < 18 ? (es ? 'Buenas tardes' : 'Good afternoon') : (es ? 'Buenas noches' : 'Good evening'); };
function go(tab) { const detail=H.accountId;H.accountId=null; if (!detail && tab === H.tab) { scroller.scrollTo({ top: 0, behavior: 'smooth' }); return; } H.tab = tab; shell.paint(); render(); }
/* /fdr/test: every account page has its own address (no reload). Pages: Home, My climb, Accounts, Notifications, Documents, Profile, Vault, Grow; Help opens as a sheet at .../help/. */
const TAB_PATH = { home: '', climb: 'climb/', accounts: 'accounts/', notifs: 'notifications/', docs: 'documents/', profile: 'profile/', vault: 'vault/', grow: 'grow/' };
const ACCT_BASE = '/fdr/test/account/';
const tabOf = (p) => { const r = p.slice(ACCT_BASE.length); for (const k in TAB_PATH) if (TAB_PATH[k] === r) return k; return r === 'help/' ? 'help' : null; };
function syncRoute() { if (!window.DEX.test || H.routing) return; const p = ACCT_BASE + (TAB_PATH[H.tab] ?? ''); if (location.pathname !== p) history.pushState({ acct: H.tab }, '', p); }
export function hubRoute(path) {
  if (!hubOpen()) return false; const k = tabOf(path); if (!k) return false;
  H.routing = true;
  try { if (k === 'help') { if (!sheets.length) helpSheet(); } else { closeSheets(); if (H.tab !== k || H.accountId) { H.accountId = null; H.tab = k; shell.paint && shell.paint(); render(); } } } finally { H.routing = false; }
  return true;
}
function render(first) {
  if(ctx.product)persistProduct();
  const c = calc(); const fns = { home: vHome, climb: vClimb, accounts: vAccounts, grow: vGrow, notifs: vNotifs, docs: vDocs, profile: vProfile, vault: vVault };
  const el = fns[H.tab](c); el.classList.add('hb-page'); view.replaceChildren(el); scroller.scrollTop = 0;
  const bell = $('#hbBell .hb-dot'); if (bell) bell.hidden = !unread();
  animateIn(el); requestAnimationFrame(sizeHits);
  shell.paint && shell.paint();
  syncRoute();
}
function animateIn(el) {
  $$('[data-bar]', el).forEach((b) => { const w = b.dataset.bar; if (reduced()) { b.style.width = w; return; } b.style.width = '0'; requestAnimationFrame(() => requestAnimationFrame(() => { b.style.width = w; })); });
}

/* ---------- notifications data ---------- */
function notifs() {
  if(ctx.product)return [{id:'ready',ic:'file',t:ctx.product.name+' · Agreement available',d:'View your account terms in Documents.',act:'View documents',on:()=>go('docs'),unreadAt:true}];
  const c = calc(), list = [];
  list.push({ id: 'sign', ic: 'file', t: 'Sign your welcome documents', d: 'Two short forms finish setting up your resolution account.', act: 'Review and sign', on: () => signSheet(), unreadAt: true });
  list.push({ id: 'dep', ic: 'card', t: `Your ${c.nextDep} deposit of ${usd0(H.monthly + H.extra)}`, d: 'Make sure the money is in your account. We will draw it automatically.', act: 'See my accounts', on: () => { closeSheets(); go('accounts'); }, unreadAt: true });
  list.push({ id: 'plan', ic: 'flag', t: 'Your plan: your next step is ready', d: 'Six stages to financial confidence, one small step at a time.', act: 'Open my plan', on: () => { closeSheets(); journeySheet(journeyEnv()); } });
  list.push({ id: 'chk', ic: 'heart', t: 'Monthly check-in', d: 'Three quick questions so ' + H.B.assistant + ' can tune your plan.', act: 'Start check-in', on: () => { closeSheets(); checkinSheet(journeyEnv()); } });
  list.push({ id: 'call', ic: 'phone', t: 'Book your welcome call', d: 'A 15 minute call with your success team to walk through your plan.', act: 'Pick a time', on: () => callSheet() });
  list.push({ id: 'new', ic: 'info', t: 'We may have found another debt', d: 'A new collection account showed up on your credit report. Add it to your climb if it is yours.', act: 'Take a look', on: () => newDebtSheet() });
  if (c.settledN > 0) list.push({ id: 'set', ic: 'trophy', t: `${c.debts[c.settledN - 1].name} is resolved`, d: `You saved ${usd0(c.debts[c.settledN - 1].amt - c.debts[c.settledN - 1].paid - c.debts[c.settledN - 1].fee)} on this one.`, act: 'See my climb', on: () => { closeSheets(); go('climb'); } });
  return list;
}
const unread = () => notifs().filter((n) => n.unreadAt && !H.read[n.id]).length;

/* ---------- sheets ---------- */
function sheet(title, body, o) {
  o = o || {};
  const isHelp = window.DEX.test && title === 'Help and support';
  if (isHelp && !H.routing && !location.pathname.endsWith('/account/help/')) history.pushState({ acct: 'help' }, '', ACCT_BASE + 'help/');
  const back = h('div', { class: 'hb-sh-back', onclick: () => close() });
  const x = h('button', { type: 'button', class: 'hb-sh-x', 'aria-label': o.closeLabel || 'Close', onclick: () => close() }, ic('x', 20, 2.2));
  const head = h('div', { class: 'hb-sh-h' }, h('i', { class: 'hb-grab' }), o.back ? h('button', { type: 'button', class: 'hb-sh-b', 'aria-label': 'Back', onclick: o.back }, ic('chevL', 20, 2.2)) : null, h('h3', null, title), x);
  const bodyEl = h('div', { class: 'hb-sh-body' }, body);
  const box = h('div', { class: 'hb-sh' + (o.tall ? ' tall' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, head, bodyEl);
  const wrap = h('div', { class: 'hb-sheet' }, back, box); root.append(wrap);
  if(reduced())wrap.classList.add('on');else requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('on')));
  function close() { wrap.classList.remove('on'); setTimeout(() => wrap.remove(), reduced() ? 0 : 280); const i = sheets.indexOf(api); if (i >= 0) sheets.splice(i, 1); o.onClose && o.onClose(); if (isHelp && !H.routing && location.pathname.endsWith('/account/help/')) history.back(); }
  /* drag down to dismiss on touch */
  let y0 = null; head.addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; }, { passive: true });
  head.addEventListener('touchmove', (e) => { if (y0 == null) return; const dy = Math.max(0, e.touches[0].clientY - y0); box.style.transform = `translateY(${dy}px)`; box.style.transition = 'none'; }, { passive: true });
  head.addEventListener('touchend', (e) => { if (y0 == null) return; const dy = e.changedTouches[0].clientY - y0; y0 = null; box.style.transition = ''; box.style.transform = ''; if (dy > 90) close(); });
  const api = { close, set(t, b, oo) { box.setAttribute('aria-label', t); $('h3', head).textContent = t; bodyEl.replaceChildren(b); bodyEl.scrollTop = 0; const bk = $('.hb-sh-b', head); if (bk) bk.remove(); if (oo && oo.back) head.insertBefore(h('button', { type: 'button', class: 'hb-sh-b', 'aria-label': 'Back', onclick: oo.back }, ic('chevL', 20, 2.2)), $('h3', head)); }, el: box, wrap };
  sheets.push(api); return api;
}
function closeSheets() { sheets.slice().forEach((s) => s.close()); }
function toast(msg) { const t = h('div', { class: 'hb-toast', role: 'status' }, ic('check', 16, 3), msg); root.append(t); requestAnimationFrame(() => t.classList.add('on')); setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 300); }, 2800); }
const row = (k, v, cls) => h('div', { class: 'hb-kv ' + (cls || '') }, h('span', null, k), h('b', null, v));
const ok = (title, sub, btnText, fn) => h('div', { class: 'hb-ok' }, h('div', { class: 'hb-ok-c' }, ic('check', 34, 3)), h('h4', null, title), h('p', null, sub), h('button', { type: 'button', class: 'btn', onclick: fn }, btnText || 'Done'));
const field = (label, input, hint) => h('label', { class: 'hb-f' }, h('span', null, label), input, hint ? h('small', null, hint) : null);
const sel = (opts, val) => { const s = h('select', { class: 'inp' }, opts.map(([v, t]) => h('option', { value: v }, t))); if (val != null) s.value = val; return s; };

/* ---------- guided goal journey ---------- */
const journeyEnv = () => ({ H, M, ic, sheet, toast, row, usd0, usd, calc, spendCats, accelSheet, go, chatSheet, render, livImg, nextPeaks: () => {},
  celebrate: (t, d) => celebrate($('.mt-wrap', root), t, d) });
/* A loan account gets the same plan; the payoff step is a loan payment. */
const loanJourneyEnv = () => { const s = ctx.product, free = !s.balance; return { ...journeyEnv(), loan: true, total: s.amount, monthly: s.payment, bank: s.bank, accelSheet: () => productAction('pay'),
  calc: () => ({ free, debts: [{ name: s.name, amt: s.amount }], settledN: free ? 1 : 0, n: 1, monthsLeft: Math.ceil(s.balance / Math.max(1, s.payment)), e: 0 }) }; };

/* ---------- views: Home ---------- */
// A lending or banking relationship in the same account shell.
const productTabs=['home','climb','accounts'];
function loadRelationship(){
 const s=ctx.product;
 const linked=s.bank.match(/^(.*) (Checking|Savings) ••(\d+)$/i);
 if(linked){H.accts[0].bank=H.bank=linked[1];H.accts[0].last=H.last=linked[3];H.accts[0].name=H.bankType=linked[2]}
 H.goal=ctx.goals[s.goals[1].k][0];
 H.tx=H.tx.filter(t=>t.acct!=='res'&&!/resolution account/i.test(t.desc));
 if(!s.loan){
  H.accts.unshift({id:'opened',name:s.name,bank:'Achieve',type:s.invest?'investment':'checking',brokerage:s.invest,own:true,bal:s.balance,last:'9031'});
  H.tx.unshift({id:H.seq++,date:new Date(),acct:'opened',desc:'Opening transfer',amt:s.amount,cat:'Deposit',status:'Posted'});
 }
}
function persistProduct(){
 const s=ctx.product;
 if(!s.loan)s.balance=findAcct('opened').bal;
 H.goal=ctx.goals[s.goals[1].k][0];
 sessionStorage.setItem('achieve-demo',JSON.stringify(s));
}
function productAction(mode){
 const s=ctx.product,g=s.goals[0],pay=mode==='pay',draw=mode==='draw';
 const max=pay?s.balance:draw?s.amount-s.balance:g.total-g.progress;
 const title=pay?'Make a payment':draw?'Draw funds':'Update goal progress';
 const input=h('input',{class:'inp',type:'number',min:0.01,max,step:0.01,required:true,value:Math.min(100,max)});
 const modal=sheet(title,h('div',null,h('p',{class:'hb-fine'},pay||draw?s.bank:'Track progress without moving money.'),field('Amount ($)',input),
 h('button',{class:'btn',onclick:()=>{
  if(!input.reportValidity())return;
  const v=+input.value, round=n=>Math.round(n*100)/100;
  if(pay||draw){
   s.balance=round(s.balance+(draw?v:-v));
   const payoff=s.goals.find(x=>x.k==='paydown');
   if(payoff)payoff.progress=round(s.amount-s.balance);
  }else g.progress=round(g.progress+v);
  s.activity.unshift((pay?'Principal payment':draw?'Draw':ctx.goals[g.k][0])+' · '+usd(v));
  const complete=s.goals.find(x=>x.progress>=x.total);
  if(complete){
   const k=Object.keys(ctx.goals).find(k=>k!=='paydown'&&!s.goals.some(x=>x.k===k));
   s.goals=s.goals.filter(x=>x!==complete);s.goals.push({k,total:ctx.goals[k][1],progress:0});
  }
  modal.close();persistProduct();render();
  if(complete||pay&&!s.balance)celebrate($('.mt-wrap',root),pay?'Loan paid off!':'You reached your goal!',pay?s.name:ctx.goals[g.k][0]);
  else toast('Progress saved');
 }},pay?'Make payment':draw?'Draw funds':'Save progress')));
}
function editPeaks(){
 const s=ctx.product;
 const options=Object.entries(ctx.goals).filter(([k])=>k!=='paydown'||s.balance>0).map(([k,[label]])=>[k,label]);
 const choices=s.goals.map(g=>sel(options,g.k)),error=h('p',{role:'alert'});
 const modal=sheet('Edit your peaks',h('div',null,choices.map((x,i)=>field('Peak '+(i+1),x)),error,h('button',{class:'btn',onclick:()=>{
  const keys=choices.map(x=>x.value);
  if(new Set(keys).size!==3){error.textContent='Choose three different goals.';return}
  s.goals=keys.map(k=>s.goals.find(x=>x.k===k)||{k,progress:k==='paydown'?s.amount-s.balance:0,total:ctx.goals[k][1]});
  modal.close();persistProduct();render();
 }},'Save goals')));
}
function relationshipCard(){
 const s=ctx.product;
 const button=(label,mode,disabled)=>h('button',{class:'btn',disabled,onclick:()=>productAction(mode)},label);
 return h('section',{class:'hb-sec'},h('div',{class:'hb-sec-h'},h('h3',null,s.name),h('small',null,'••9031')),
  h('div',{class:'hb-card'},h('div',{class:'hb-money'},h('small',null,s.loan?s.line?'Outstanding balance':'Principal remaining':s.invest?'Available cash':'Balance'),h('div',{class:'hb-big'},usd(s.balance))),
   s.line?row('Available credit',usd(s.amount-s.balance)):s.loan?row('Estimated payment',usd(Math.min(s.payment,s.balance))):null,
   row('Linked bank',s.bank),
   h('details',{style:'padding:14px 0'},h('summary',{style:'cursor:pointer;font-weight:650'},'Account details'),s.metrics.map(([a,b])=>row(a,b))),
   s.line?button('Draw funds','draw',s.balance>=s.amount):null,
   s.loan?button('Make a payment','pay',!s.balance):h('button',{class:'btn',onclick:()=>{H.accountId='opened';H.acctMode='accounts';H.tab='accounts';render()}},'View transactions')));
}
function productHome(){
 const s=ctx.product,g=s.goals[0],label=k=>ctx.goals[k][0],fraction=g.progress/g.total;
 const page=h('div',{class:'hb-grid'}),main=h('div',{class:'hb-c1'}),rail=h('div',{class:'hb-c2'});
 const hero=h('section',{class:'hb-hero'},mountain({n:4,settledN:Math.floor(fraction*4),fraction,free:false},{id:'h',next:true}),
  h('div',{class:'hb-hero-in'},h('div',{class:'hb-hero-t'},h('div',null,h('small',null,'Your climb'),h('h2',null,label(g.k))),h('button',{class:'hb-link',onclick:editPeaks},'Edit goals',ic('chevR',16))),
  h('div',{class:'hb-hero-s'},stat(usd0(g.progress),g.k==='paydown'?'paid off':'saved'),stat(usd0(g.total),'target'),stat(Math.floor(fraction*100)+'%','complete'))));
 const overlay=hero.querySelector('.hb-hero-in');
 overlay.style.gridTemplateColumns='minmax(0,1fr)';
 main.append(hero);
 if(ctx.product.loan&&H.tab==='home')main.append(journeyCard(loanJourneyEnv()));
 if(g.k!=='paydown')main.append(h('button',{class:'btn',onclick:()=>productAction('goal')},'Update goal progress'));
 const next=h('section',{class:'hb-sec hb-pks'},h('div',{class:'hb-pks-h'},h('h2',null,'Your next peaks')),
  h('div',{class:'hb-pks-g'},s.goals.slice(1).map(x=>h('button',{class:'hb-pk',onclick:editPeaks,style:"--img:url('"+(['reserve','paydown'].includes(x.k)?'/fdr/test/dex/summit.webp':peakUrl(x.k))+"')"},h('span',{class:'hb-pk-img'}),h('span',{class:'hb-pk-t'},h('b',null,label(x.k)),h('small',null,usd0(x.total)))))));
 if(H.tab==='climb'){
  main.append(h('section',{class:'hb-card'},[1,2,3,4].map(i=>row(i===4?label(g.k):'Milestone '+i,(fraction*4>=i?'✓ ':'')+usd(g.total*i/4)))));
  rail.append(next,relationshipCard());
 }else{
  if(g.k==='paydown'){main.append(relationshipCard());rail.append(moneyCard(calc()),next)}
  else{main.append(next);rail.append(relationshipCard(),moneyCard(calc()))}
 }
 main.append(h('section',{class:'hb-card'},h('h3',null,'Recent activity'),s.activity.slice(0,6).map(t=>h('p',{style:'padding-block:10px'},t))));
 page.append(main,rail);return page;
}

function vHome(c) {
  if(ctx.product)return productHome();
  const page = h('div', { class: 'hb-grid' });
  const main = h('div', { class: 'hb-c1' }), rail = h('div', { class: 'hb-c2' });
  /* climb hero */
  const actRow = mkActRow();
  const hero = h('section', { class: 'hb-hero' + (c.free ? ' free' : '') },
    artWrap(mountain(c, { id: 'h', next: true }), actRow),
    h('div', { class: 'hb-hero-in' },
      h('div', { class: 'hb-hero-t' }, h('div', null, h('small', null, c.free ? 'You made it' : 'Your climb'), h('h2', null, c.free ? 'You’re debt-free!' : c.settledN === 0 ? 'Base camp. Your climb starts here.' : `Milestone ${c.settledN} of ${c.n} reached`)), h('button', { type: 'button', class: 'hb-link', onclick: () => go('climb') }, 'Details', ic('chevR', 16, 2.4))),
      c.free ? null : h('p', { class: 'hb-hero-goal', 'data-vo': 'everest-goal' }, h('b', null, 'Everest: Debt freedom'), ' · about ' + c.monthsLeft + ' months to go', H.why ? h('span', { class: 'hb-hero-why' }, '“' + H.why.text + '”') : null),
      c.free ? null : msCallout(c),
      h('div', { class: 'hb-hero-s' }, stat(`${c.settledN} of ${c.n}`, 'debts resolved'), stat(usd0(c.resolved), 'resolved so far'), stat(c.free ? usd0(c.saved) : c.monthsLeft + ' mo', c.free ? 'saved' : 'estimated to go'))));
  if (c.free) {
    const fund=H.accts.find(a=>a.id===H.demoFund);
    if(fund)main.append(h('button',{type:'button',class:'hb-card hb-li','data-funded':'yes',style:{width:'100%',marginTop:'16px',padding:'18px'},onclick:()=>{H.accountId=fund.id;H.tab='accounts';H.acctMode='accounts';render()}},
      h('span',{class:'hb-li-i'},ic('piggy',20)),h('span',{class:'hb-li-b'},h('b',null,H.goal),h('small',null,'Saved toward your next peak')),h('b',null,usd(fund.bal)),ic('chevR',16)));
    main.append(nextPeaks());
  }
  /* resolution account */
  const enrolled = c.debts.reduce((sum, d) => sum + d.amt, 0);
  const res = h('section', { class: 'hb-card hb-res hb-summary' },
    h('div', { class: 'hb-res-h' }, h('div', null, h('small', null, 'Resolution account'), h('div', { class: 'hb-big' }, usd(c.bal))), h('button', { type: 'button', class: 'btn sm', onclick: () => ctx.product?moveSheet('transfer'):moveSheet('resolution') }, ic('plus', 16, 2.600), 'Add money')),
    h('dl', { class: 'hb-ledger' },
      ...[c.free ? ['Program', 'Complete'] : ['Next deposit', c.nextDep + ' · ' + usd(H.monthly + H.extra)],
          ['Enrolled debt', usd0(enrolled)],
          ['Debts remaining', String(c.n - c.settledN)]]
        .map(([label, value]) => h('div', null, h('dt', null, label), h('dd', null, value)))),
    h('div', { class: 'hb-streak' }, h('div', { class: 'hb-streak-h' }, h('b', null, c.streak === 0 ? 'Make your first deposit to start your streak' : `${c.streak} deposit${c.streak === 1 ? '' : 's'} in a row`)),
      h('div', { class: 'hb-pips' }, Array.from({ length: 12 }, (_, i) => { const start = Math.max(0, c.streak - 4), k = start + i; return h('i', { class: k < c.streak ? 'on' : k === c.streak && !c.free ? 'next' : '', title: 'Deposit ' + (k + 1) }); }))),
    h('div', { class: 'hb-res-f' }, h('button', { type: 'button', class: 'hb-link', onclick: () => { go('climb'); } }, 'Deposits and activity', ic('chevR', 16, 2.4)), h('button', { type: 'button', class: 'hb-link', onclick: () => accelSheet(c) }, ic('rocket', 16, 2), 'Finish sooner')));
  if (!ctx.product && !c.free) main.append(nextStepCard(c));
  if (!ctx.product) { main.append(journeyCard(journeyEnv())); if (!c.free) main.append(goalCard(journeyEnv())); main.append(myGoalsCard(journeyEnv())); }
  main.append(res);
  if (!c.free && c.next) main.append(nextDebtCard(c, c.next));
  /* quick actions */
  const qa = h('div', { class: 'hb-qa' }, [['swap', 'Transfer', () => moveSheet('transfer')], ['camera', 'Deposit a check', () => moveSheet('check')], ['bank', 'Add a bank', async () => { const r = await ctx.plaidLink(); if (r) { addLinked(r); render(); } }], ['upload', 'Upload a document', () => {go('docs');uploadDoc()}]].map(([i, t, fn]) => h('button', { type: 'button', class: 'hb-q', onclick: fn }, h('span', null, ic(i, 22)), t)));
  const wc = whyCard();
  rail.append(h('section', { class: 'hb-sec' }, h('div', { class: 'hb-sec-h' }, h('h3', null, 'Quick actions')), qa));
  if (wc) rail.append(wc);
  rail.append(todoCard());
  rail.append(moneyCard(c));
  { const pk = c.free ? null : peaksStrip(); if (pk) rail.append(pk); }
  rail.append(h('button', { type: 'button', class: 'hb-card hb-liv', onclick: () => chatSheet() }, h('span', { class: 'hb-liv-a' }, livImg()), h('span', null, h('b', null, `Ask ${H.B.assistant}`, h('em', { class: 'hb-aitag' }, 'AI assistant')), h('small', null, 'When is my first settlement? What happens if a creditor calls?')), ic('chevR', 18, 2.2)));
  page.append(main, rail); const pg = h('div', { class: 'hb-pg' }, hero, c.free ? null : msList(c, actRow), page); return pg;
}
const L2 = (en, es) => (isEs() ? es : en);
function msCallout(c) {
  const done = c.debts.filter((d) => d.status === 'settled'), last = done[done.length - 1];
  if (!last && !(c.e > 0)) return null;
  if (!last) return h('p', { class: 'hb-hero-ms', 'data-vo': 'milestone-callout' }, h('b', null, L2('First deposit received', 'Primer depósito recibido')));
  return h('p', { class: 'hb-hero-ms', 'data-vo': 'milestone-callout' }, h('b', null, L2(`Milestone ${done.length} · Reached`, `Hito ${done.length} · Alcanzado`)), ' ', last.name);
}
/* R-033: next peaks with Manage goals, from the ordered goals list */
function peaksStrip() {
  const ranks = goalRanks(climbEnv()).slice(1);
  if (!ranks.length) return null;
  return h('section', { class: 'hb-sec', 'data-vo': 'next-peaks' }, h('div', { class: 'hb-sec-h' }, h('h3', null, L2('Your next peaks', 'Tus próximas cumbres')), h('button', { type: 'button', class: 'hb-link', onclick: () => go('climb') }, L2('Manage goals', 'Administrar metas'), ic('chevR', 16, 2.4))),
    h('div', { class: 'hb-card hb-list tight' }, ranks.slice(0, 3).map((g, i) => h('div', { class: 'hb-act' }, h('span', null, g.name), h('small', { class: 'cl-rank' }, i === 0 ? L2('Up next', 'Próxima meta') : L2('On deck ', 'En espera ') + i)))));
}
function nextStepCard(c) {
  const skipped = (H.skipNext ||= []);
  const order = ['Sign your welcome documents', 'Book your welcome call', 'Connect your other banks', 'Download the app', 'Start budgeting', 'Upload any collection letters'];
  const open = todoItems().filter((i) => !i[3]).sort((a, b) => order.indexOf(a[1]) - order.indexOf(b[1]));
  const pick = open.find((i) => !skipped.includes(i[1])) || open[0];
  const ms = c.free ? '' : `Moves you toward Milestone ${c.settledN + 1}.`;
  if (!pick) return h('section', { class: 'hb-card cl-next', 'data-vo': 'next-step' }, h('small', null, L2('Your next step', 'Tu siguiente paso')), h('b', null, c.free ? 'You made it. Choose your next peak.' : L2('✓ You’re all caught up', '✓ Estás al día.')), h('p', null, c.free ? 'Pick what comes next and we will help you plan it.' : L2('See how an extra deposit could bring your finish date closer.', 'Descubre cómo un depósito adicional podría ayudarte a terminar antes.')),
    h('button', { type: 'button', class: 'btn', onclick: () => (c.free ? go('grow') : accelSheet(c)) }, c.free ? 'Pick my next peak' : L2('Finish sooner', 'Terminar antes')));
  return h('section', { class: 'hb-card cl-next', 'data-vo': 'next-step' }, h('small', null, 'Your next step'), h('b', null, pick[1]), h('p', null, pick[2] + '. ' + ms),
    h('div', { class: 'cl-acts' }, h('button', { type: 'button', class: 'btn', onclick: pick[4] }, ic(pick[0], 18), pick[1]), open.length > 1 ? h('button', { type: 'button', class: 'btn ghost', onclick: () => { skipped.push(pick[1]); render(); } }, 'Later') : null));
}
const stat = (v, l) => h('div', { class: 'hb-st' }, h('b', null, v), h('span', null, l));
function whyCard() {
  if (!H.why && !H.commit) return null;
  const goal = PK.find(k => k[0] === PEAK_FOR[H.after?.goal]);
  return h('section', { class: 'hb-card hb-why' },
    goal ? h('img', { class: 'hb-goal-art', alt: '', src: peakUrl(goal[3]) }) : null, h('small', null, 'Why you are climbing'), H.why ? h('p', { class: 'hb-why-q' }, '“' + H.why.text + '”') : null,
    H.after ? h('div', { class: 'hb-why-r' }, ic('flag', 16, 2), h('span', null, h('b', null, 'First thing after: '), H.after.goal)) : null,
    H.commit ? h('div', { class: 'hb-why-r' }, ic('shield', 16, 2), h('span', null, h('b', null, 'Your commitment: '), H.commit.kind)) : null);
}
function nextDebtCard(c, d) {
  const neg = d.status === 'negotiating';
  return h('section', { class: 'hb-card hb-next' }, h('div', { class: 'hb-next-i' }, bankMark(d.name)), h('div', { class: 'hb-next-b' }, h('small', null, 'Next up the mountain'), h('b', null, d.name + ' ••' + d.last), h('span', null, `${usd0(d.amt)} enrolled`)),
    h('span', { class: 'hb-pill ' + (neg ? 'go' : '') }, neg ? 'In negotiation' : 'Building funds'), h('p', null, neg ? 'We are talking with the creditor now. You approve any offer before money moves.' : c.e === 0 ? 'Your first deposit starts the clock. We begin once there are enough funds to make a strong offer.' : 'Funds are building. We will start talking with this creditor soon.'));
}
function todoItems() {
  const c = calc();
  return [['phone', 'Download the app', 'Your climb and alerts in your pocket', H.todo.app, appSheet], ['receipt', 'Start budgeting', 'See where your money goes each month', H.todo.budget, () => { H.todo.budget = 1; H.acctMode = 'spending'; go('accounts'); }], ['bank', 'Connect your other banks', 'See everything in one place', H.accts.length > 1, async () => { const r = await ctx.plaidLink(); if (r) { addLinked(r); H.todo.bank = 1; render(); } }], ['phone', 'Book your welcome call', '15 minutes with your success team', H.todo.call, callSheet], ['file', 'Sign your welcome documents', 'Two short forms', H.todo.sign, signSheet], ['upload', 'Upload any collection letters', 'If you have received any', H.todo.doc, () => {go('docs');uploadDoc('Collection letter')}]];
}
function todoCard() {
  const items = todoItems();
  const left = items.filter((i) => !i[3]).length;
  return h('section', { class: 'hb-sec' }, h('div', { class: 'hb-sec-h' }, h('h3', null, 'Your next steps'), h('span', { class: 'hb-cnt' }, left ? left + ' to go' : 'All done')),
    h('div', { class: 'hb-card hb-list' }, items.map(([i, t, d, done, fn]) => h('button', { type: 'button', class: 'hb-li' + (done ? ' done' : ''), onclick: fn }, h('span', { class: 'hb-li-i' }, done ? ic('check', 18, 3) : ic(i, 19)), h('span', { class: 'hb-li-b' }, h('b', null, t), h('small', null, d)), done ? null : ic('chevR', 18, 2.200)))));
}
function moneyCard(c) {
  const accts = allAccts(c), liquid = H.accts.reduce((a, x) => a + x.bal, 0);
  return h('section', { class: 'hb-sec' }, h('div', { class: 'hb-sec-h' }, h('h3', null, 'Your money'), h('button', { type: 'button', class: 'hb-link', onclick: () => go('accounts') }, 'All accounts', ic('chevR', 16, 2.4))),
    h('div', { class: 'hb-card' }, h('div', { class: 'hb-money' }, h('small', null, 'Across your accounts'), h('div', { class: 'hb-big' }, usd(liquid))),
      h('div', { class: 'hb-list tight' }, accts.slice(1).map((a) => acctRow(a)))));
}
const PK = [['Celebrate', 'Take a dream trip', 'vacation', 'trip'], ['New car', 'Save for your next ride', 'car', 'car'], ['Buy a home', 'Save for a down payment', 'home', 'home'], ['Career move', 'Learn a new skill', 'job', 'career'], ['Retirement', 'Plan for more free time', 'retire', 'retire']];
const peakUrl = f => new URL('./peaks/' + f + '.jpg', import.meta.url).href + '?v=' + V;
function peakBlock(title, sub) {
  const img = (f) => `--img:url('${peakUrl(f)}')`;
  const goal = PK.find(k => k[0] === PEAK_FOR[H.goal]) ||
    [H.goal,'Set aside money for this goal','save','trip'];
  const card = (k, big) => h('button', { type: 'button', class: 'hb-pk' + (big ? ' big' : ''), style: img(k[3]), onclick: () => peakSheet(k[2]) }, h('span', { class: 'hb-pk-img' }),
    h('span', { class: 'hb-pk-t' }, big ? h('span', { class: 'hb-pk-g' }, ic('check', 14, 3), 'Your goal') : null, h('b', null, k[0]), h('small', null, k[1]), big ? h('span', { class: 'hb-pk-go' }, 'Explore my plan', ic('arrow', 18, 2.4)) : null));
  return h('section', { class: 'hb-sec hb-pks' }, h('div', { class: 'hb-pks-h' }, h('h2', null, title), h('p', null, sub)), card(goal, true), h('div', { class: 'hb-pks-g' }, PK.filter((k) => k !== goal).map((k) => card(k))));
}
function nextPeaks() { return peakBlock('You are free. What is next?', 'Pick the next peak and we will help you plan it.'); }

/* ---------- views: Climb ---------- */
function vClimb(c) {
  if(ctx.product)return productHome();
  const page = h('div', { class: 'hb-grid' }), a = h('div', { class: 'hb-c1' }), b = h('div', { class: 'hb-c2' });
  const actRow = mkActRow();
  const hero = h('section', { class: 'hb-hero' + (c.free ? ' free' : '') }, artWrap(mountain(c, { id: 'c', next: true }), actRow),
    h('div', { class: 'hb-hero-in' }, h('div', { class: 'hb-hero-t' }, h('div', null, h('small', null, 'My climb'), h('h2', null, c.free ? 'Summit reached' : `${c.settledN} of ${c.n} milestones reached`))),
      h('div', { class: 'hb-prog' }, h('div', { class: 'hb-prog-t' }, h('span', null, usd0(c.resolved) + ' resolved'), h('span', null, usd0(H.total) + ' enrolled')), h('div', { class: 'hb-bar' }, h('i', { 'data-bar': Math.round((c.resolved / H.total) * 100) + '%' })))));
  /* debts as camps */
  const L = h('div', { class: 'hb-camps' });
  c.debts.forEach((d, i) => { const st = d.status; L.append(h('button', { type: 'button', class: 'hb-camp ' + st, onclick: () => debtSheet(d, i, c) }, h('span', { class: 'hb-camp-n' }, st === 'settled' ? ic('check', 16, 3) : i + 1), h('span', { class: 'hb-camp-b' }, h('b', null, d.name + ' ••' + d.last), h('small', null, st === 'settled' ? `Resolved, saved ${usd0(d.amt - d.paid - d.fee)}` : st === 'negotiating' ? 'In negotiation' : c.e === 0 ? 'Upcoming' : 'Building funds')), h('span', { class: 'hb-camp-a' }, usd0(d.amt)), ic('chevR', 16, 2.2))); });
  L.append(h('div', { class: 'hb-camp summit' }, h('span', { class: 'hb-camp-n', 'aria-hidden': 'true',
    style: { background: c.free ? summitGreen : '#e1f6ec', borderColor: c.free ? summitGreen : '#bde7d5', color: c.free ? '#fff' : summitGreen },
    html: I('finish', 21, 2) }), h('span', { class: 'hb-camp-b' }, h('b', null, 'Debt free'), h('small', null, c.free ? 'You are here' : `About ${c.monthsLeft} months to go. Timing depends on your creditors.`))));
  a.append(h('section', { class: 'hb-sec' }, h('div', { class: 'hb-sec-h' }, h('h3', null, 'Your milestones'), h('span', { class: 'hb-cnt' }, 'Best estimated order')), L));
  if (!ctx.product&&!c.free) a.append(accelCard(c));
  a.append(goalsSection(climbEnv(), c));
  /* resolution account detail */
  const act = [['Program deposits', c.made, H.monthly + H.extra], ['Paid to creditors', c.debts.filter((x) => x.status === 'settled').reduce((s, x) => s + x.paid, 0), 0], ['Program fees', c.debts.filter((x) => x.status === 'settled').reduce((s, x) => s + x.fee, 0), 0]];
  b.append(h('section', { class: 'hb-card hb-res' }, h('div', { class: 'hb-res-h' }, h('div', null, h('small', null, 'Resolution account'), h('div', { class: 'hb-big' }, usd(c.bal))), h('button', { type: 'button', class: 'btn sm', onclick: () => ctx.product?moveSheet('transfer'):moveSheet('resolution') }, ic('plus', 16, 2.6), 'Add money')),
    h('p', { class: 'hb-fine' }, `${H.bank} ••${H.last} funds this account. An FDIC-insured account in your name that you can watch any time.`),
    row('Monthly deposit', usd0(H.monthly + H.extra)), row('Next deposit', c.free ? 'None, you are done' : c.nextDep), row('Deposits made', String(c.e)), row('Total deposited', usd(c.made)),
    h('div', { class: 'hb-streak' }, h('div', { class: 'hb-streak-h' }, h('b', null, `${c.streak} deposit${c.streak === 1 ? '' : 's'} in a row`), h('small', null, 'Every deposit is a step up')), h('div', { class: 'hb-pips' }, Array.from({ length: 12 }, (_, i) => { const start = Math.max(0, c.streak - 4), k = start + i; return h('i', { class: k < c.streak ? 'on' : k === c.streak && !c.free ? 'next' : '' }); })))));
  b.append(activitySection(climbEnv(), c));
  { const wc = whyCard(); if (wc) b.append(wc); }
  b.append(h('button', { type: 'button', class: 'hb-card hb-liv', onclick: () => chatSheet('When is my first settlement?') }, h('span', { class: 'hb-liv-a' }, livImg()), h('span', null, h('b', null, 'When is my first settlement?'), h('small', null, `Ask ${H.B.assistant}, our AI assistant`)), ic('chevR', 18, 2.2)));
  page.append(a, b); return h('div', { class: 'hb-pg' }, hero, c.free ? null : msList(c, actRow), page);
}
function accelCard(c) {
  return h('button', { type: 'button', class: 'hb-card hb-accel', onclick: () => accelSheet(c) }, h('span', { class: 'hb-accel-i' }, ic('rocket', 26, 1.8)), h('span', { class: 'hb-accel-b' }, h('b', null, H.extra ? `You are adding ${usd0(H.extra)} a month` : 'Reach the summit sooner'), h('small', null, H.extra ? 'Nice. Tap to adjust.' : 'A little extra each month can take months off your climb.')), ic('chevR', 18, 2.2));
}
function accelSheet(c) {
  let extra = H.extra || 100; const left = M.num(H.offer.total) - c.made + (H.extra ? 0 : 0);
  const outv = h('div', { class: 'hb-accel-out' }), sl = h('input', { type: 'range', min: '0', max: '500', step: '25', value: String(extra), 'aria-label': 'Extra per month' }), big = h('div', { class: 'hb-big center' });
  const draw = () => { extra = Number(sl.value); big.textContent = usd0(extra) + ' extra a month'; const remain = Math.max(0, H.offer.total - c.made), per = H.monthly + extra, mo = Math.ceil(remain / per), base = Math.ceil(remain / H.monthly), sooner = Math.max(0, base - mo); outv.replaceChildren(row('New monthly deposit', usd0(per)), row('Months to go', String(mo)), row('Debt free about', longDate(addMonths(new Date(), mo))), h('div', { class: 'hb-win' }, sooner ? ic('rocket', 18) : null, sooner ? `${sooner} month${sooner === 1 ? '' : 's'} sooner` : 'Slide to add a little extra')); };
  sl.addEventListener('input', draw); draw();
  const s = sheet('Finish sooner', h('div', null, h('p', { class: 'hb-fine' }, 'Extra money goes straight into your resolution account, so we can settle debts faster. You can change or stop it any time.'), big, sl, outv, h('button', { type: 'button', class: 'btn', onclick: () => { H.extra = extra; s.close(); toast(extra ? `Adding ${usd0(extra)} a month` : 'Back to your regular deposit'); render(); } }, extra ? 'Add ' + usd0(extra) + ' a month' : 'Keep my regular deposit')));
}
function debtSheet(d, i, c) {
  const st = d.status, body = h('div', null, h('div', { class: 'hb-dh' }, bankMark(d.name), h('div', null, h('b', null, d.name), h('small', null, d.kind + ' ••' + d.last))), row('Enrolled debt', usd(d.amt)), row('Current balance', st === 'settled' ? '$0.00' : usd(d.amt)),
    row('Status', st === 'settled' ? 'Resolved' : st === 'negotiating' ? 'In negotiation' : 'Upcoming'),
    st === 'settled' ? h('div', null, row('Settled for', usd(d.paid)), row('Program fee', usd(d.fee)), h('div', { class: 'hb-win' }, ic('trophy', 18), `You saved ${usd0(d.amt - d.paid - d.fee)}`)) : h('div', null, row('Debt phase', st === 'negotiating' ? 'Negotiation' : 'Upcoming'), row('Order on your climb', `Milestone ${i + 1} of ${c.n}`), h('p', { class: 'hb-fine' }, st === 'negotiating' ? 'When we reach an offer you will see it here to approve. Nothing is paid until you say yes.' : 'This is our best estimated order and may change as funds build.')),
    h('button', { type: 'button', class: 'btn ghost', onclick: () => { chatSheet(`Tell me about ${d.name}`); } }, ic('chat', 18), `Ask ${H.B.assistant} about this debt`));
  const detail=sheet(d.name, body);
  if(H.auto&&i===0&&!c.settledN){
    const offer=h('button',{class:'btn',id:'sampleOffer',onclick:()=>{
      detail.set('First settlement offer',h('div',null,
        h('p',{class:'hb-fine'},'Your first offer is ready.'),
        row('Creditor',d.name),row('Enrolled balance',usd(d.amt)),row('Settlement',usd(d.paid)),
        row('Program fee',usd(d.fee)),row('Total cost',usd(d.paid+d.fee)),row('You save',usd(d.amt-d.paid-d.fee)),
        h('button',{class:'btn',id:'acceptSample',onclick:()=>{
          H.firstApproved=true;
          detail.set('Offer approved',ok('Your first agreement','The settlement is paid from your resolution account.','Done',detail.close));
        }},'Approve offer')));
    }},'Review offer');
    body.append(offer);
  }
}

/* ---------- views: Accounts ---------- */
function resolutionMark() {
  return h('span', { 'aria-hidden':'true', style:{display:'block',width:'100%',height:'100%',borderRadius:'50%',overflow:'hidden',background:'linear-gradient(155deg,var(--ind) 15%,#1689cf 100%)'},
    html:`<svg viewBox="0 0 48 48" width="100%" height="100%">
      <circle cx="33" cy="15" r="6" fill="#ffce67"/>
      <path fill="#92dfff" d="M0 28 10 18 23 30 34 19 48 30V48H0Z"/>
      <path fill="#fff" d="M0 39 21 10 43 38Z"/>
      <path fill="#b6eaff" d="M21 10 43 38H30L23 23 26 24Z"/>
      <path fill="#2765ad" d="M0 40 14 21 17 24 21 20 31 35Z"/>
      <path fill="#0d315f" d="M0 28Q10 30 19 35Q32 27 48 26V48H0Z"/>
      <path fill="#56dfdb" d="M4 46Q18 31 46 28Q24 33 16 48Z"/>
    </svg>` });
}
const acctRow = (a) => h('button', { type: 'button', class: 'hb-li', 'data-account':a.id, onclick: () => { H.accountId=a.id; H.acctMode='accounts'; H.tab='accounts'; render(); } }, h('span', { class: 'hb-li-i bank ' + a.type }, a.type === 'resolution' ? resolutionMark() : bankMark(a.bank)), h('span', { class: 'hb-li-b' }, h('b', null, a.type === 'resolution' ? 'Resolution account' : a.name), h('small', null, a.type === 'resolution' ? 'Set aside for your settlements' : a.bank + ' ••' + a.last)), h('span', { class: 'hb-li-a' }, usd(a.bal)));
function vAccounts(c) {
  if(H.accountId && findAcct(H.accountId))return ledger(findAcct(H.accountId),c);
  const page = h('div', { class: 'hb-grid' }), a = h('div', { class: 'hb-c1' }), b = h('div', { class: 'hb-c2' });
  if ((H.acctMode || '') === 'activity') return allTxView();
  const mode = H.acctMode || 'accounts';
  const seg = h('div', { class: 'hb-seg', role: 'tablist' }, [['accounts', 'Accounts'], ['spending', 'Spending']].map(([id, t]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(mode === id), class: mode === id ? 'on' : '', onclick: () => { H.acctMode = id; render(); } }, t)));
  a.append(seg);
  if (mode === 'spending') { a.append(spendView(b)); b.append(askLivCard()); b.append(h('section', { class: 'hb-card hb-tip' }, ic('sparkle', 22), h('div', null, h('b', null, 'Your budget, in one place'), h('p', null, `We started from the budget you gave us at enrollment. Staying near it is what keeps your ${usd0(H.monthly + H.extra)} deposit comfortable.`)))); page.append(a, b); return page; }
  const accts = allAccts(c), liquid = H.accts.reduce((s, x) => s + x.bal, 0);
  a.append(h('section', { class: 'hb-card hb-net' }, h('small', null, 'Total across accounts'), h('div', { class: 'hb-big' }, usd(liquid)), h('div', { class: 'hb-net-r' }, h('span', null, ic('bank', 16), `${H.accts.length} account${H.accts.length === 1 ? '' : 's'} at ${new Set(H.accts.map((x) => x.bank)).size} bank${new Set(H.accts.map((x) => x.bank)).size === 1 ? '' : 's'}`))));
  a.lastElementChild.append(h('div',{class:'hb-two',style:{margin:'18px 0 0',gridTemplateColumns:'minmax(0,1fr) minmax(0,1.25fr)',gap:'8px'}},
    ...[['transfer','swap',L2('Transfer','Transferir')],['check','camera',L2('Deposit a check','Depositar un cheque')]].map(([mode,icon,label])=>
      h('button',{type:'button',class:'btn sm'+(mode==='check'?' ghost':''),style:{padding:'0 5px',margin:0,minHeight:'46px',fontSize:'clamp(13px,1.5vw,16px)'},onclick:()=>moveSheet(mode)},ic(icon,18),label))));
  if (!ctx.product) a.lastElementChild.append(h('button', { type: 'button', class: 'btn ghost', 'data-vo': 'add-resolution', style: { marginTop: '8px', minHeight: '46px' }, onclick: () => moveSheet('resolution') }, ic('rocket', 18), L2('Add to resolution account', 'Depositar en la cuenta de resolución')));
  a.append(h('section', { class: 'hb-sec' }, h('div', { class: 'hb-sec-h' }, h('h3', null, 'Your accounts')), h('div', { class: 'hb-card hb-list' }, ctx.product?null:acctRow(accts[0]), ...H.accts.map(acctRow)), h('button', { type: 'button', class: 'btn ghost hb-addbank', onclick: async () => { const r = await ctx.plaidLink(); if (r) { addLinked(r); render(); } } }, ic('plus', 18, 2.4), L2('Connect a bank', 'Conectar un banco'))));
  if(ctx.product?.loan)a.append(relationshipCard());
  const loans=H.records.filter(r=>r.loan);
  if(loans.length) a.append(confirmations(loans,'Loans'));
  const recent = H.tx.filter((t) => t.acct !== 'res').sort((x, y) => y.date - x.date || y.id - x.id).slice(0, 6);
  b.append(h('section', { class: 'hb-sec' }, h('div', { class: 'hb-sec-h' }, h('h3', null, 'Recent activity'), h('button', { type: 'button', class: 'hb-link', 'data-vo': 'all-activity', onclick: () => { H.acctMode = 'activity'; render(); } }, 'See all', ic('chevR', 16, 2.4))), h('div', { class: 'hb-card hb-list tight' }, recent.map((t) => txRow(t, true)))));

  page.append(a, b); return page;
}
function allTxView() {
  const F = (H.txf ||= { acct: 'all', q: '' });
  const accts = [{ id: 'all', name: 'All accounts' }, ...H.accts.map((a) => ({ id: a.id, name: a.name || a.bank }))];
  const rows = H.tx.filter((t) => t.acct !== 'res').filter((t) => F.acct === 'all' || t.acct === F.acct).filter((t) => !F.q || (t.desc + ' ' + t.cat).toLowerCase().includes(F.q.toLowerCase())).sort((x, y) => y.date - x.date || y.id - x.id);
  const inp = h('input', { class: 'inp', type: 'search', placeholder: 'Search transactions', value: F.q, 'aria-label': 'Search transactions' });
  inp.addEventListener('input', () => { F.q = inp.value; const pos = inp.selectionStart; render(); const n = $('input[type=search]', view); if (n) { n.focus(); n.setSelectionRange(pos, pos); } });
  const exp = () => {
    const quote = (v) => '"' + String(v).replaceAll('"', '""') + '"', safe = (v) => (/^\s*[=+@-]/.test(v) ? "'" + v : v);
    const data = [['Account', 'Date', 'Description', 'Category', 'Amount (USD)'], ...rows.map((t) => { const a = findAcct(t.acct); return [safe(a ? acctName(a) : t.acct), ledgerDate(t.date), safe(t.desc), safe(t.cat), t.amt.toFixed(2)]; })];
    const href = URL.createObjectURL(new Blob(['\ufeff' + data.map((r) => r.map(quote).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const link = h('a', { href, download: 'transactions-' + ledgerDate(new Date()) + '.csv' }); document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(href), 30000);
  };
  return h('div', { class: 'hb-grid' }, h('div', { class: 'hb-c1', style: 'grid-column:1/-1' },
    h('button', { type: 'button', class: 'hb-link', onclick: () => { H.acctMode = 'accounts'; render(); } }, ic('chevL', 16, 2.4), 'Accounts'),
    h('div', { class: 'hb-sec-h' }, h('h3', null, 'All activity'), h('button', { type: 'button', class: 'btn sm ghost', onclick: exp }, ic('down', 16), 'Download CSV')),
    inp, h('div', { class: 'hb-chips', role: 'group', 'aria-label': 'Filter by account' }, accts.map((a) => h('button', { type: 'button', class: F.acct === a.id ? 'on' : '', 'aria-pressed': String(F.acct === a.id), onclick: () => { F.acct = a.id; render(); } }, a.name))),
    h('div', { class: 'hb-card hb-list tight' }, rows.length ? rows.map((t) => txRow(t, true)) : h('div', { class: 'hb-act soft' }, h('span', null, 'No transactions match')))));
}
const txRow = (t, showAcct) => { const a = findAcct(t.acct); return h('button', { type: 'button', class: 'hb-tx', onclick: () => txSheet(t) }, h('span', { class: 'hb-tx-i ' + (t.amt > 0 ? 'in' : '') }, ic(t.amt > 0 ? 'down' : t.cat === 'Groceries' ? 'bag' : t.cat === 'Transportation' ? 'car' : t.cat === 'Housing' ? 'home' : t.cat === 'Utilities' ? 'sparkle' : t.transfer ? 'swap' : 'tag', 18)), h('span', { class: 'hb-li-b' }, h('b', null, t.desc), h('small', null, shortDate(t.date) + (t.status !== 'Posted' ? ' · ' + t.status : '') + (showAcct && a ? ' · ' + (a.type === 'resolution' ? 'Resolution' : a.bank + ' ••' + a.last) : ''))), h('span', { class: 'hb-li-a' + (t.amt > 0 ? ' pos' : '') }, (t.amt > 0 ? '+' : '') + usd(t.amt))); };
function findAcct(id) { if (id === 'res') return { id: 'res', type: 'resolution', bank: H.B.short || H.B.name, name: 'Resolution account', last: '0037', bal: calc().bal }; return H.accts.find((a) => a.id === id); }
function askLivCard() {
  const saved = (H.reports ||= []), es = isEs(), A = H.B.assistant;
  const T = es
    ? { ph: 'Pregunta sobre tus gastos', al: `Pregúntale a ${A} sobre tus gastos`, title: `Pregúntale a ${A} sobre tus gastos`, sub: 'Haz una pregunta o pide que te armen un informe nuevo.', ask: 'Preguntar', save: 'Guardar pregunta', saved: 'Pregunta guardada', about: 'Sobre esta pregunta: ', discuss: `Hablar con ${A}`, askAbout: `Pregúntale a ${A} sobre este informe`, list: 'Tus preguntas guardadas', ai: 'Asistente de IA', chips: ['¿Dónde puedo gastar menos?', 'Compara este mes con el anterior', '¿Cuáles son mis cargos recurrentes?'] }
    : { ph: 'Ask about spending', al: 'Ask ' + A + ' about your spending', title: `Ask ${A} about your spending`, sub: 'Ask a question, or have a new report built for you.', ask: 'Ask', save: 'Save question', saved: 'Question saved', about: 'About this question: ', discuss: `Discuss with ${A}`, askAbout: `Ask ${A} about this report`, // askAbout is reserved for an actual report
    list: 'Your saved questions', ai: 'AI assistant', chips: ['Where can I cut back?', 'Compare this month to last month', 'What are my recurring charges?'] };
  const inp = h('input', { class: 'inp', placeholder: T.ph, 'aria-label': T.al, maxlength: 140 });
  const ask = (q) => { q = (q || '').trim(); if (q.length < 3) { inp.focus(); return; } H.reportReady = q; render(); chatSheet(q); };
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') ask(inp.value); });
  return h('section', { class: 'hb-card hb-ask', 'data-vo': 'spend-ask' }, h('div', { class: 'hb-ask-h' }, livImg('md'), h('span', null, h('b', null, T.title, h('em', { class: 'hb-aitag' }, T.ai)), h('small', null, T.sub))), inp,
    h('div', { class: 'cl-acts' }, h('button', { type: 'button', class: 'btn sm', onclick: () => ask(inp.value) }, T.ask), H.reportReady ? h('button', { type: 'button', class: 'btn sm ghost', 'data-vo': 'report-save', onclick: () => { const q = H.reportReady; if (!saved.includes(q)) saved.push(q); toast(T.saved); render(); } }, T.save) : null,
      H.reportReady ? h('button', { type: 'button', class: 'btn sm ghost', 'data-vo': 'report-ask', onclick: () => chatSheet(T.about + H.reportReady) }, T.discuss) : null),
    h('div', { class: 'hb-chips' }, T.chips.map((q) => h('button', { type: 'button', onclick: () => ask(q) }, q))),
    saved.length ? h('div', null, h('small', { class: 'hb-fine' }, T.list), h('div', { class: 'hb-chips' }, saved.map((q) => h('button', { type: 'button', onclick: () => ask(q) }, q)))) : null);
}
function spendView(side) {
  const cats=spendCats().sort((a,b)=>b.spent-a.spent);
  const total=cats.reduce((s,x)=>s+x.spent,0), budget=cats.reduce((s,x)=>s+x.budget,0);
  const colors=['#5074bd','#df7062','#34887f','#9373c8','#eeae43','#64b9d1','#a4b956','#ae527a','#537880','#bf783e','#7378aa','#607c42','#86625d'];
  const color=k=>colors[categories.indexOf(k)]||'#8394a5';
  const share=x=>!total||!x.spent?'0%':x.spent/total<.005?'<1%':Math.round(x.spent/total*100)+'%';
  const chart=h('div',{class:'sp-chart'});
  const point=t=>[110+102*Math.sin(t*2*Math.PI),110-102*Math.cos(t*2*Math.PI)].join(' ');
  let sum=0;
  const slices=cats.map((x,i)=>{
    if(!x.spent)return '';
    const start=sum/total;sum+=x.spent;
    const shape=x.spent===total?'circle cx="110" cy="110" r="102"':`path d="M110 110 L${point(start)} A102 102 0 ${x.spent>total/2?1:0} 1 ${point(sum/total)} Z"`;
    return `<${shape} data-piece="${i}" fill="${color(x.k)}" stroke="white" stroke-width="1.5"/>`;
  });
  chart.innerHTML=`<svg viewBox="0 0 220 220" role="img" aria-label="Spending by category over the last 30 days">${slices.join('')||'<circle cx="110" cy="110" r="102" fill="#eef1f6"/>'}</svg>`;
  const caption=h('div',{class:'sp-caption'});
  const list=h('div',{class:'hb-card sp-list'},h('h3',null,'By category'),
    h('div',{class:'sp-row sp-head'},['Category','Spent','Budget'].map(label=>h('span',null,label))));
  let selected=-1;
  function highlight(i){
    const x=cats[i];
    chart.querySelectorAll('[data-piece]').forEach(el=>el.classList.toggle('dim',!!x?.spent&&+el.dataset.piece!==i));
    list.querySelectorAll('button').forEach((el,j)=>{
      el.classList.toggle('active',i===j);el.setAttribute('aria-pressed',String(j===selected));
    });
    caption.textContent=x?x.k+' · '+usd(x.spent)+' ('+share(x)+')':total?'Select a category to see its share.':'No spending in this period.';
  }
  cats.forEach((x,i)=>{
    const row=h('button',{type:'button',class:'sp-row'},
      h('span',null,h('i',{style:{background:color(x.k)}}),x.k),
      h('b',null,usd(x.spent)),h('span',null,x.budget?usd0(x.budget):'—'));
    list.append(row);
    for(const target of [row,chart.querySelector('[data-piece="'+i+'"]')].filter(Boolean)){
      target.onclick=()=>{selected=selected===i?-1:i;highlight(selected)};
      target.onpointerenter=()=>highlight(i);
      target.onpointerleave=()=>highlight(selected);
      target.onfocus=()=>highlight(i);
      target.onblur=()=>highlight(selected);
    }
  });
  highlight(-1);
  side.append(list);
  return h('section',{class:'hb-card sp-summary'},
    h('style',null,`
.sp-summary,.sp-list{font-variant-numeric:tabular-nums}
.sp-summary{text-align:center;padding:24px}
.sp-summary .hb-big{margin:4px 0;font-size:32px;letter-spacing:-.035em}
.sp-summary small,.sp-caption,.sp-list .sp-head{color:#536179;font-size:14px}
.sp-chart{width:min(100%,310px);margin:12px auto}
.sp-chart svg{display:block;width:100%}
.sp-chart [data-piece]{cursor:pointer;transition:opacity .18s}
.sp-chart .dim{opacity:.32}
.sp-list.hb-card{padding:20px 14px 10px;container-type:inline-size}
.sp-list h3{font-size:18px;margin:0 6px 10px}
.sp-list .sp-row{display:grid;grid-template-columns:minmax(0,1fr) auto 68px;gap:10px;width:100%;align-items:center;border:0;border-top:1px solid var(--line);background:transparent;text-align:right;padding:15px 6px;color:var(--ink);font-size:14px}
.sp-list .sp-head{border:0;font-size:13px;color:var(--mut);padding-block:10px}
.sp-row span:first-child{display:flex;align-items:center;gap:9px;text-align:left;overflow-wrap:anywhere}
.sp-row i{width:11px;height:11px;border-radius:50%;flex:none}
.sp-row span:last-child{color:var(--mut)}
.sp-list button.active{background:var(--ind-t);border-radius:8px}
@container(max-width:310px){.sp-list .sp-row{font-size:13px;gap:6px;grid-template-columns:minmax(0,1fr) auto 50px;padding-inline:0}.sp-row span:first-child{gap:5px}}
@media(max-width:899px){.sp-chart{width:min(100%,220px);margin:4px auto}.sp-summary{padding:16px}}
@media(min-width:900px){.hb-grid:has(.sp-summary){grid-template-columns:1fr 1fr}}
`),
    h('small',null,'Spent in the last 30 days'),h('div',{class:'hb-big'},usd(total)),
    h('small',null,usd(Math.abs(budget-total))+(total>budget?' over budget':' left')+' · '+usd0(budget)+' budget'),
    chart,caption);
}
const categories=['Groceries','Dining','Housing','Utilities','Transportation','Shopping','Entertainment','Income','Transfer','Deposit','Settlement','Fee','Other'];
const ledgerDate=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function exportActivity(a,rows){
  const quote=v=>'"'+String(v).replaceAll('"','""')+'"';
  const safe=v=>/^\s*[=+@-]/.test(v)?"'"+v:v;
  const data=[['Account','Date','Description','Category','Status','Amount (USD)','Note','Reference'],
    ...rows.map(t=>[safe(acctName(a)),ledgerDate(t.date),safe(t.desc),safe(t.cat),t.status,t.amt.toFixed(2),safe(t.note||''),t.id])];
  const href=URL.createObjectURL(new Blob(['\ufeff'+data.map(r=>r.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const link=h('a',{href,download:'transactions-'+a.last+'-'+ledgerDate(new Date())+'.csv'});
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(href),30000);
}
function ledger(a,c){
  const isRes=a.id==='res', list=H.tx.filter(t=>t.acct===a.id);
  if(isRes){
    H.edits??={};
    function add(id,date,desc,amt,cat){
      const t={id,acct:'res',date,desc,amt,cat,status:'Posted',...H.edits[id]};
      list.push(t);
    }
    for(let i=0;i<c.e;i++){
      const d=new Date();d.setDate(Math.min(d.getDate(),new Date(d.getFullYear(),d.getMonth()-i+1,0).getDate()));
      add('D'+(c.e-i),addMonths(d,-i),'Program deposit',H.monthly+H.extra,'Deposit');
    }
    c.debts.slice(0,c.settledN).forEach((d,i)=>{
      const date=daysAgo(10+i*40);
      add('S'+i,date,'Settlement, '+d.name,-d.paid,'Settlement');
      add('F'+i,date,'Program fee',-d.fee,'Fee');
    });
  }
  const page=h('div',{class:'ledger'});
  const css=h('style',null,`
.ledger{--edge:1px solid #e2e7ee;font-variant-numeric:tabular-nums}
.ledger .ld-head,.ledger .ld-title,.ledger nav,.ledger .ld-totals{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.ledger .ld-head,.ledger .ld-title{justify-content:space-between}
.ledger nav{gap:8px;font-size:14px;color:var(--mut);margin-bottom:18px}
.ledger nav button,.ledger .ld-clear{color:var(--ind);font-weight:650;background:none;border:0;padding:6px 0;cursor:pointer}
.ledger .ld-head{padding:20px 24px;background:linear-gradient(105deg,#fff,var(--ind-t));margin-bottom:20px}
.ledger .hb-two{margin:0}.ledger .hb-dh{margin:0}.ledger .hb-big{font-size:32px;letter-spacing:-.04em}
.ledger .ld-main{padding:22px 24px;container-type:inline-size}
.ledger .ld-title h2{margin:0;font-size:22px;letter-spacing:-.03em}
.ledger .ld-title button{width:auto;margin:0;min-height:40px}
.ledger .ld-toggle{display:none}.ledger .ld-controls{display:grid;gap:12px;grid-template-columns:1.6fr repeat(4,1fr);margin:18px 0}
.ledger label{display:grid;gap:6px;font-size:13px;color:var(--mut);font-weight:600;min-width:0}
.ledger .inp{margin:0;min-width:0;width:100%;font-size:14px;height:44px;padding:0 10px;border-radius:10px;background-color:white}
.ledger .ld-totals{font-size:14px;color:var(--mut);margin:8px 0 16px;gap:8px 20px}
.ledger .ld-totals b{color:#15263e}.ledger .ld-clear{margin-left:auto}
.ledger .ld-row{display:grid;grid-template-columns:1fr 2fr 1.4fr .9fr 1fr;align-items:center;gap:12px;border:0;border-top:var(--edge);padding:16px 10px;color:#15263e;background:white;width:100%;text-align:left;font-size:15px;overflow-wrap:anywhere}
.ledger button.ld-row{cursor:pointer;transition:background-color 160ms ease-out}.ledger button.ld-row:hover{background:#f6f8fc}
.ledger button.ld-row:active{transform:none;opacity:1;background:var(--ind-t);transition-duration:60ms}
@media(prefers-reduced-motion:reduce){.ledger button.ld-row{transition:none}}
.ledger .ld-row>span:last-child{text-align:right;font-weight:650}
.ledger .ld-row>span:nth-child(2){font-weight:600}
.ledger .ld-cols{font-size:13px;color:var(--mut);background:#f6f8fc;padding-block:11px}
.ledger .ld-in{color:#087450}.ledger .ld-cat,.ledger .ld-date{color:var(--mut);font-size:14px}
.ledger .ld-status{font-size:13px}
@container (max-width:850px){.ledger .ld-controls{grid-template-columns:repeat(4,1fr)}.ledger label:first-child{grid-column:1/-1}}
@container (max-width:640px){
.ledger .ld-controls{grid-template-columns:1fr 1fr;gap:10px}
.ledger .ld-controls:not(.expanded){grid-template-columns:1fr auto}
.ledger .ld-controls:not(.expanded) label:not(:first-child){display:none}
.ledger .ld-controls label:first-child{grid-column:auto}
.ledger .ld-toggle{display:block;align-self:end;border:1px solid var(--ind);color:var(--ind);background:white;font-size:14px;border-radius:10px;padding:0 12px;min-height:44px}
.ledger .ld-controls.expanded .ld-toggle{background:var(--ind-t)}
.ledger .ld-controls.expanded label:first-child{grid-column:1/-1}
.ledger .ld-totals{margin-bottom:12px}.ledger .inp{font-size:16px;padding:0 6px}
.ledger .ld-cols{display:none}.ledger button.ld-row{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"name amt" "cat date" "status status";gap:4px;padding:14px 0}
.ledger .ld-row>span:nth-child(2){grid-area:name}.ledger .ld-row>span:last-child{grid-area:amt}
.ledger .ld-date{grid-area:date;text-align:right}.ledger .ld-cat{grid-area:cat}.ledger .ld-status{grid-area:status;color:var(--mut)}
.ledger .ld-totals{gap:8px 12px;font-size:13px}.ledger .ld-title h2{font-size:19px}.ledger .ld-title button{padding:0 10px;font-size:13px}
}
@media(max-width:700px){.ledger .ld-head,.ledger .ld-main{padding:16px}.ledger .hb-two{width:100%;gap:6px;grid-template-columns:1fr 1.35fr}.ledger .hb-two button{padding:0 4px;font-size:13px}.ledger .ld-title{gap:6px}}
`);
  const search=h('input',{class:'inp',type:'search',placeholder:'Description or note'});
  const from=h('input',{class:'inp',type:'date'}),to=h('input',{class:'inp',type:'date'});
  const cats=sel([['','All categories'],...[...new Set([...categories,...list.map(t=>t.cat)])].sort().map(x=>[x,x])]);
  const flow=sel([['','All activity'],['in','Money in'],['out','Money out']]);
  const sort=sel([['new','Newest first'],['old','Oldest first'],['high','Highest amount'],['low','Lowest amount']],'new');
  sort.setAttribute('aria-label','Sort transactions');sort.style.width='auto';sort.style.marginLeft='auto';
  const controls=[search,from,to,flow,cats,sort], rows=h('div'), summary=h('div',{class:'ld-totals','aria-live':'polite'});
  let matches=[];
  const download=h('button',{class:'btn sm ghost',onclick:()=>exportActivity(a,matches)},ic('down',16),'Download CSV');
  const toggle=h('button',{class:'ld-toggle','aria-expanded':'false',onclick:()=>{
    toggle.setAttribute('aria-expanded',String(toggle.parentNode.classList.toggle('expanded')));
  }},'Filters');
  const reset=h('button',{class:'ld-clear',onclick:()=>{controls.forEach(el=>el.value='');sort.value='new';draw()}},'Reset filters');
  function draw(){
    const q=search.value.trim().toLowerCase(),invalid=from.value&&to.value&&from.value>to.value;
    matches=list.filter(t=>{
      const d=ledgerDate(t.date);
      return (!from.value||d>=from.value)&&(!to.value||d<=to.value)&&(!cats.value||t.cat===cats.value)&&
        (!flow.value||(flow.value==='in'?t.amt>0:t.amt<0))&&[t.desc,t.note,t.id].join(' ').toLowerCase().includes(q);
    }).sort((x,y)=>sort.value==='old'?x.date-y.date:sort.value==='high'?y.amt-x.amt:sort.value==='low'?x.amt-y.amt:y.date-x.date);
    const active=controls.slice(1,5).filter(x=>x.value).length;
    toggle.textContent=active?'Filters ('+active+')':'Filters';
    reset.hidden=!active&&!q&&sort.value==='new';
    download.disabled=!matches.length;
    const total=sign=>usd(matches.reduce((sum,t)=>sum+Math.max(0,sign*t.amt),0));
    summary.replaceChildren(h('b',null,matches.length+' transaction'+(matches.length===1?'':'s')),h('span',null,'In ',h('b',null,total(1))),h('span',null,'Out ',h('b',null,total(-1))),reset,sort);
    rows.replaceChildren(...matches.map(t=>h('button',{class:'ld-row',onclick:()=>txSheet(t,draw)},
      h('span',{class:'ld-date'},longDate(t.date)),h('span',null,t.desc),h('span',{class:'ld-cat'},t.cat),h('span',{class:'ld-status'},t.status),
      h('span',{class:t.amt>0?'ld-in':''},(t.amt>0?'+':'')+usd(t.amt)))));
    if(!matches.length)rows.append(h('p',{class:'hb-empty'},invalid?'Choose an end date on or after the start date.':list.length?'No transactions match these filters.':'No transactions yet.'));
  }
  controls.forEach(el=>el.addEventListener('input',draw));
  page.append(css,h('nav',{'aria-label':'Breadcrumb'},h('button',{onclick:()=>go('accounts')},'All accounts'),ic('chevR',14),a.name+' ••'+a.last),
    h('section',{class:'hb-card ld-head'},h('div', { class: 'hb-dh' }, h('span', { class: 'hb-li-i bank ' + a.type }, isRes ? resolutionMark() : bankMark(a.bank)), h('div', null, h('small', null, isRes ? 'Set aside for your settlements' : a.bank + ' ••' + a.last), h('div', { class: 'hb-big' }, usd(a.bal)))),
    a.brokerage ? h('p',{class:'hb-fine'},'Uninvested cash · Available for investment.') :
    h('div', { class: 'hb-two' }, h('button', { type: 'button', class: 'btn sm', onclick: () => moveSheet(isRes ? 'resolution' : 'transfer', a.id) }, ic(isRes ? 'plus' : 'swap', 16, 2.4), isRes ? 'Add money' : 'Transfer'), h('button', { type: 'button', class: 'btn sm ghost', onclick: () => moveSheet('check', a.id) }, ic('camera', 16), 'Deposit a check'))),
    h('section',{class:'hb-card ld-main'},h('div',{class:'ld-title'},h('h2',null,'Transactions'),download),
      h('div',{class:'ld-controls'},['Search','From','Through','Direction','Category'].map((title,i)=>h('label',null,title,controls[i])),toggle),
      summary,h('div',{class:'ld-row ld-cols','aria-hidden':'true',style:{marginTop:'14px'}},['Date','Description','Category','Status','Amount'].map(x=>h('span',null,x))),rows));
  draw();return page;
}
function txSheet(t,refresh) {
  const a=findAcct(t.acct),cat=sel([...new Set([...categories,t.cat])].map(x=>[x,x]),t.cat);
  cat.setAttribute('aria-label','Category');
  function sync(){
    if(t.acct==='res'&&typeof t.id==='string')H.edits[t.id]={cat:t.cat,note:t.note};
    if(refresh)refresh();
    else if(H.tab==='accounts')render();
  }
  cat.addEventListener('change',()=>{t.cat=cat.value;sync();toast('Category updated')});
  const note = h('input', { class: 'inp', placeholder: 'Add a note', value: t.note || '' }); note.addEventListener('change', () => { t.note = note.value;sync(); });
  sheet('Transaction', h('div', null, h('div', { class: 'hb-txd' }, h('span', { class: 'hb-tx-i big ' + (t.amt > 0 ? 'in' : '') }, ic(t.amt > 0 ? 'down' : 'tag', 26)), h('b', null, t.desc), h('div', { class: 'hb-big center' + (t.amt > 0 ? ' pos' : '') }, (t.amt > 0 ? '+' : '') + usd(t.amt)), h('span', { class: 'hb-pill ' + (t.status === 'Posted' ? 'go' : '') }, t.status)),
    row('Date', longDate(t.date)), row('Account', a ? (a.type === 'resolution' ? 'Resolution account' : a.bank + ' ••' + a.last) : '-'), row('Reference', String(t.id)), field('Category', cat), field('Note', note),
    h('button', { type: 'button', class: 'btn ghost', onclick: () => { closeSheets(); chatSheet(`I have a question about ${t.desc}`); } }, ic('headset', 18), 'Something look wrong?')));
}

/* ---------- Move money ---------- */
function moveSheet(mode, acctId) {
  const s = sheet('Move money', h('div'));
  const menu = () => {
    s.set('Move money', h('div', { class: 'hb-menu' }, [['swap', 'Transfer between accounts', 'Between your banks, today or on a date', 'transfer'], ['camera', 'Deposit a check', 'Snap a photo, no trip to the bank', 'check'], ['rocket', 'Add to resolution account', 'Extra money to finish your climb sooner', 'resolution'], ['bank', 'Connect a bank', 'Bring another account in', 'bank']].filter(x=>!ctx.product||x[3]!=='resolution').map(([i, t, d, m]) => h('button', { type: 'button', class: 'hb-mi', onclick: () => go2(m) }, h('span', { class: 'hb-li-i' }, ic(i, 21)), h('span', { class: 'hb-li-b' }, h('b', null, t), h('small', null, d)), ic('chevR', 18, 2.2)))));
  };
  const go2 = async (m) => { if (m === 'bank') { const r = await ctx.plaidLink(); if (r) { addLinked(r); s.close(); render(); } return; } (m === 'check' ? check : transfer)(m); };
  const doneScreen = (title, sub) => { s.set(title, ok(title, sub, 'Done', () => { s.close(); render(); })); };
  function transfer(m) {
    const c = calc(), accts = H.accts.filter(a=>!a.brokerage), toRes = m === 'resolution';
    if(ctx.product&&accts.length<2){s.set('Transfer',h('div',null,h('p',null,'Connect another account to transfer money.'),h('button',{class:'btn',onclick:()=>go2('bank')},'Connect a bank')));return}
    const from = sel(accts.map((a) => [a.id, acctName(a) + '  ' + usd(a.bal)]), acctId && accts.some((a) => a.id === acctId) ? acctId : accts[0].id);
    const to = sel(toRes ? [['res', 'Resolution account']] : [...accts.map((a) => [a.id, acctName(a)]), ...(ctx.product?[]:[['res', 'Resolution account']])], acctId && !toRes ? undefined : undefined);
    if (!toRes) { const other = accts.find((a) => a.id !== from.value); to.value = other ? other.id : 'res'; }
    const amt = h('input', { class: 'inp amt', inputmode: 'decimal', placeholder: '0.00', 'aria-label': 'Amount', id: 'mvAmt' }), err = h('div', { class: 'err' });
    const when = sel([['now', 'Today'], ['tom', 'Tomorrow'], ['week', 'Next week']], 'now');
    const chips = h('div', { class: 'hb-chips' }, [25, 100, 250, 500].map((v) => h('button', { type: 'button', onclick: () => { amt.value = v.toFixed(2); } }, usd0(v))));
    const go = h('button', { type: 'button', class: 'btn', id: 'mvGo', onclick: () => {
      const v = Math.round(parseFloat(amt.value.replace(/[^0-9.]/g, '')) * 100) / 100, src = accts.find((a) => a.id === from.value);
      if (!v || v <= 0) { err.textContent = 'Enter an amount to move.'; return; } if (v > src.bal) { err.textContent = `That is more than the ${usd(src.bal)} in this account.`; return; } if (from.value === to.value) { err.textContent = 'Choose two different accounts.'; return; }
      err.textContent = ''; const dst = to.value === 'res' ? null : accts.find((a) => a.id === to.value);
      s.set('Review', h('div', null, h('div', { class: 'hb-big center' }, usd(v)), row('From', acctName(src)), row('To', dst ? acctName(dst) : 'Resolution account'), row('When', when.value === 'now' ? 'Today' : when.value === 'tom' ? 'Tomorrow' : 'Next week'), row('Fee', '$0.00'), dst && dst.bank !== src.bank ? h('p', { class: 'hb-fine' }, 'Moving between different banks usually takes one business day.') : null, to.value === 'res' ? h('div', { class: 'hb-win' }, ic('rocket', 18), 'This helps you reach the summit sooner') : null,
        h('button', { type: 'button', class: 'btn', id: 'mvConfirm', onclick: () => { if (when.value === 'now') { src.bal -= v; if (dst) dst.bal += v; else H.extra = H.extra; } const st = when.value === 'now' ? 'Posted' : 'Scheduled'; H.tx.push({ id: H.seq++, acct: src.id, date: new Date(), desc: 'Transfer to ' + (dst ? dst.name : 'Resolution account'), amt: -v, cat: 'Transfer', status: st, transfer: true }); if (dst) H.tx.push({ id: H.seq++, acct: dst.id, date: new Date(), desc: 'Transfer from ' + src.name, amt: v, cat: 'Transfer', status: st, transfer: true }); if (!dst) {
          H.tx.push({id:H.seq++,acct:'res',date:new Date(),desc:'Transfer from '+src.name,amt:v,cat:'Transfer',status:st,transfer:true});
          if(st==='Posted')H.resAdd=(H.resAdd||0)+v;
        } if(H.auto)H.demoTransfer=true; doneScreen(when.value === 'now' ? 'Transfer sent' : 'Transfer scheduled', `${usd(v)} ${when.value === 'now' ? 'is on its way' : 'will go out ' + (when.value === 'tom' ? 'tomorrow' : 'next week')}.`); } }, 'Confirm transfer'),
        h('button', { type: 'button', class: 'btn ghost', onclick: () => transfer(m) }, 'Edit')), { back: () => transfer(m) });
    } }, 'Review');
    s.set(toRes ? 'Add to resolution account' : 'Transfer', h('div', null, toRes ? h('p', { class: 'hb-fine' }, 'Extra money here goes toward settling your debts sooner.') : null, field('From', from, 'Funds in your resolution account are set aside for settlements, so it is not listed here.'), field('To', to), field('Amount', h('div', { class: 'hb-amt' }, h('span', null, '$'), amt)), chips, field('When', when), err, go), { back: menu });
  }
  function check(m) {
    const to = sel(H.accts.filter(a=>!a.brokerage).map((a) => [a.id, acctName(a)]), acctId && H.accts.some((a) => !a.brokerage && a.id === acctId) ? acctId : H.accts[0].id);
    let front = false, back = false; const amt = h('input', { class: 'inp amt', inputmode: 'decimal', placeholder: '0.00', 'aria-label': 'Check amount', id: 'chkAmt' }), err = h('div', { class: 'err' });
    const cam = (lbl, key) => { const b = h('button', { type: 'button', class: 'hb-cam', 'data-side': key, onclick: () => { b.classList.add('shot'); b.replaceChildren(h('div', { class: 'hb-chk' }, h('i'), h('i'), h('i')), h('span', { class: 'hb-cam-ok' }, ic('check', 14, 3), lbl + ' captured')); if (key === 'front') front = true; else back = true; } }, ic('camera', 26), h('b', null, 'Take photo of the ' + lbl), h('small', null, 'Place the check on a dark surface')); return b; };
    s.set('Deposit a check', h('div', null, h('div', { class: 'hb-cams' }, cam('front', 'front'), cam('back', 'back')), field('Amount', h('div', { class: 'hb-amt' }, h('span', null, '$'), amt)), field('Deposit to', to), err,
      h('button', { type: 'button', class: 'btn', id: 'chkGo', onclick: () => { const v = Math.round(parseFloat(amt.value.replace(/[^0-9.]/g, '')) * 100) / 100; if (!front || !back) { err.textContent = 'Take a photo of the front and back of the check.'; return; } if (!v) { err.textContent = 'Enter the amount written on the check.'; return; } H.tx.push({ id: H.seq++, acct: to.value, date: new Date(), desc: 'Mobile check deposit', amt: v, cat: 'Deposit', status: 'Pending' }); if(H.auto)H.demoCheck=true; doneScreen('Check received', `${usd(v)} will be available by tomorrow. Keep the check for 14 days, then shred it.`); } }, 'Deposit check')), { back: menu });
  }
  if (mode === 'transfer' || mode === 'resolution') transfer(mode); else if (mode === 'check') check(mode); else menu();
  return s;
}

/* ---------- Grow ---------- */
const PCOL = { checking: 'blue', savings: 'purple', invest: 'green', ira: 'pink', personal: 'purple', auto: 'blue', home: 'gold' };
const PRODUCTS = {
  checking: { i: 'card', t: 'Everyday checking', d: 'No monthly fee, free debit card, early direct deposit.', kind: 'account', bullets: ['No monthly fees', 'Free debit card and mobile check deposit', 'Early direct deposit'] },
  savings: { i: 'piggy', t: 'High-yield savings', d: 'Earn more on what you set aside.', kind: 'account', bullets: ['4.00% APY', 'No minimum balance', 'Set goals and automatic transfers'] },
  invest: { i: 'chart', t: 'Investing', d: 'Open an individual cash brokerage account.', kind: 'account', bullets: ['Start with as little as $5', 'Diversified, low-cost portfolios', 'Automatic monthly investing'] },
  ira: { i: 'heart', t: 'Retirement (IRA)', d: 'Tax-advantaged savings for later.', kind: 'account', bullets: ['Traditional or Roth', 'Automatic contributions', 'Plan with a free retirement estimate'] },
  personal: { i: 'tag', t: 'Personal loan', d: 'Compare fixed payments before applying.', kind: 'loan', bullets: ['See your rate in minutes', 'Fixed monthly payment', 'Soft credit check to look'] },
  auto: { i: 'car', t: 'Auto loan', d: 'Compare terms and finance a new or used car.', kind: 'loan', bullets: ['Pre-approval before you shop', 'New and used', 'Soft credit check to look'] },
  home: { i: 'key', t: 'Home loan', d: 'Estimate costs and apply for a purchase loan.', kind: 'loan', bullets: ['Estimate what you can afford', 'Compare fixed payments', 'Prepare while you build credit'] },
};
function vGrow(c) {
  const page = h('div', { class: 'hb-grid' }), a = h('div', { class: 'hb-c1' }), b = h('div', { class: 'hb-c2' });
  if (!ctx.product&&!c.free) a.append(h('section', { class: 'hb-card hb-tip' }, ic('mountain', 24), h('div', null, h('b', null, 'Keep your plan on track'), h('p', null, 'You can open accounts now. Before borrowing, check how a new payment fits alongside your resolution deposit.'))));
  a.append(peakBlock('Your next peaks', ctx.product?'What would you like to achieve next?':'What are you looking forward to after debt?'));
  const grp = (title, keys) => h('section', { class: 'hb-sec' }, h('div', { class: 'hb-sec-h' }, h('h3', null, title)), h('div', { class: 'hb-card hb-list' }, keys.map((k) => { const p = PRODUCTS[k]; return h('button', { type: 'button', class: 'hb-li', 'data-prod': k, 'data-c': PCOL[k], onclick: () => productSheet(k) }, h('span', { class: 'hb-li-i' }, ic(p.i, 20)), h('span', { class: 'hb-li-b' }, h('b', null, p.t), h('small', null, p.d)), ic('chevR', 18, 2.2)); })));
  b.append(grp('Open an account', ['checking', 'savings', 'invest', 'ira']), grp('Borrow', ['personal', 'auto', 'home']));
  page.append(a, b); return page;
}
function peakSheet(id) {
  if (id === 'save') return productSheet('savings',H.goal);
  if (id === 'retire') return productSheet('ira');
  if (id === 'vacation') return productSheet('savings','Vacation fund');
  const [title, copy, choices] = {
    home: ['Your next home','Build your down payment or apply for a purchase loan.',[['Apply for a home loan','home'],['Save for a down payment','savings','Home fund']]],
    car: ['Your next car','Compare financing or put money aside for a car.',[['Apply for an auto loan','auto'],['Start a car fund','savings','Car fund']]],
    job: ['Your career','Save for training or compare a personal loan for eligible non-tuition expenses.',[['Start a career fund','savings','Career fund'],['Explore a personal loan','personal'],['Get career help','coach']]]
  }[id];
  const s=sheet(title,h('div',null,h('p',{class:'hb-lead'},copy),choices.map(([label,key,goal],i)=>
    h('button',{type:'button',class:i?'btn ghost':'btn',onclick:()=>{
      if(key==='coach') return s.set(title,ok('Career help requested','Your career coach will follow up.','Done',s.close));
      s.close(); productSheet(key,goal);
    }},label))));
}
function productSheet(k,goal) {
  const demo=H.auto&&H.ph===11&&k==='savings';
  const data=demo?{...ctx.data,phone:ctx.data.phone||'2025550148',email:ctx.data.email||'jordan@example.com',addr:ctx.data.addr||'120 Maple Lane',city:ctx.data.city||'Lehi',state:ctx.data.state||'UT',zip:ctx.data.zip||'84043'}:ctx.data;
  apply(k,demo?H.goal:goal,{H,data,product:PRODUCTS[k],sheet,field,row,usd,acctName,active:!ctx.product&&!calc().free,
    done:()=>{H.acctMode='accounts'; go('accounts');}});
}
function confirmations(records,title) {
  return h('section',{class:'hb-sec'},h('div',{class:'hb-sec-h'},h('h3',null,title)),
    h('div',{class:'hb-card hb-list'},records.map(r=>h('button',{type:'button',class:'hb-li',onclick:()=>
      sheet(r.title,h('div',{class:'ap-form'},h('div',{class:'ap-meta'},'Confirmation · '+r.ref),h('p',null,r.message),
        r.details.map(([label,value])=>row(label,String(value)))))},
      h('span',{class:'hb-li-b'},h('b',null,r.title),h('small',null,r.status+' · '+r.ref)),
      h('span',{class:'hb-li-a'},r.loan?r.details.find(([key])=>key==='Amount financed')[1]:'View'),ic('chevR',18)))));
}

/* ---------- Inbox, documents, help, profile, chat ---------- */
function vNotifs() {
  const page=h('div',{class:'inbox'}), feed=h('div',{class:'in-feed'}), side=h('aside',{class:'in-side'});
  const messages=notifs(), fresh=n=>n.unreadAt&&!H.read[n.id], need=messages.filter(fresh);
  const action=(label,fn,cls='')=>h('button',{class:'in-action '+cls,type:'button',onclick:fn},label,cls==='read'?null:ic('chevR',15,2.3));
  function group(title,items,priority){
    if(!items.length)return;
    feed.append(h('section',{class:'hb-card in-group'+(priority?' priority':'')},
      h('h3',null,title,priority?h('span',null,items.length):null),
      items.map(n=>h('article',{'data-notice':n.id},
        h('span',{class:'in-icon'},ic(n.ic,20)),
        h('div',null,h('h4',null,n.t),h('p',null,n.d),
          h('div',{class:'in-actions'},
            action(n.act,()=>{H.read[n.id]=true;n.on();}),
            priority?action('Mark as read',()=>{H.read[n.id]=true;render()},'read'):null))))));
  }
  group('Needs your attention',need,true);
  group(need.length?'Earlier':'All notifications',messages.filter(n=>!fresh(n)),false);
  const channels=[['push','Push notifications'],['sms','Text messages'],['email','Email'],['budget','Weekly budget check-in']];
  side.append(h('section',{class:'hb-card in-prefs'},h('h3',null,'Delivery settings'),
    channels.map(([k,label])=>h('div',null,label,h('span',{class:H.notif[k]?'enabled':''},H.notif[k]?'On':'Off'))),
    action('Manage notifications',()=>go('profile'))),
    h('button',{type:'button',class:'hb-card hb-liv',onclick:()=>chatSheet()},
      h('span',{class:'hb-liv-a'},livImg()),h('span',null,h('b',null,'Ask '+H.B.assistant,h('em',{class:'hb-aitag'},'AI assistant')),h('small',null,'Get help with a notification.')),ic('chevR',16)));
  page.append(h('style',null,`
.hb-wrap>.hb-page.inbox:not(.hb-pg){max-width:1280px;padding-top:30px}
.inbox h2,.inbox h3,.inbox h4,.inbox p{margin:0}
.inbox h2{font-size:29px;letter-spacing:-.035em;line-height:1.2}
.inbox .in-layout{display:grid;grid-template-columns:minmax(0,1fr) clamp(292px,26vw,340px);align-items:start;gap:24px;margin-top:22px}
.inbox .in-feed,.inbox .in-side{display:grid;gap:20px;min-width:0}
.inbox .hb-card{border:1px solid #e1e6ee;border-radius:16px;box-shadow:0 2px 5px #17284604;margin:0}
.inbox .in-group{padding:0;overflow:hidden}
.inbox h3{font-size:17px;font-weight:700;letter-spacing:-.015em;display:flex;align-items:center;gap:10px}
.in-group h3{padding:17px 22px;border-bottom:1px solid #e9edf3}
.in-group h3 span{display:inline-grid;place-items:center;background:var(--ind-t);color:var(--ind);font-size:13px;border-radius:20px;min-width:24px;height:24px}
.inbox article{margin:0 22px;padding:19px 0 12px;display:grid;grid-template-columns:38px 1fr;gap:14px}
.inbox article+article{border-top:1px solid #e9edf3}
.in-icon{display:grid;place-items:center;background:#f3f5f9;color:#57667d;border-radius:12px;width:38px;height:38px}
.priority .in-icon{background:var(--ind-t);color:var(--ind)}
.inbox h4{font-size:16px;font-weight:650;line-height:1.4;letter-spacing:-.01em}
.inbox article p{font-size:14px;color:#526078;line-height:1.5;margin:4px 0 3px}
.in-actions{display:flex;align-items:center;gap:4px 22px;flex-wrap:wrap}
.inbox .in-action{display:inline-flex;align-items:center;gap:4px;min-height:36px;font-size:14px;font-weight:650;color:var(--ind);border:0;background:none;padding:0;cursor:pointer}
.inbox .in-action.read{font-weight:500;color:#536177}
.inbox .in-action:hover{text-decoration:underline;text-underline-offset:3px}
.inbox .in-prefs{padding:18px 20px 12px}
.in-prefs h3{margin-bottom:14px}
.in-prefs>div{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 0;font-size:14px}
.in-prefs>div>span{color:var(--mut);font-size:13px;display:flex;align-items:center;gap:7px}
.in-prefs>div>span:before{content:'';width:7px;height:7px;border-radius:50%;background:#a4adba}
.in-prefs .enabled:before{background:#16836a}
.inbox .in-prefs button{border-top:1px solid #e9edf3;width:100%;margin-top:10px;padding-top:10px;min-height:44px;justify-content:space-between}
.inbox .hb-liv{padding:17px;gap:10px}
.inbox .hb-liv small{font-size:13px;color:#526078}
@media(max-width:1140px){.inbox .in-layout{grid-template-columns:1fr}.inbox .in-side{grid-template-columns:1fr 1fr;align-items:start}}
@media(max-width:700px){
.hb-wrap>.hb-page.inbox:not(.hb-pg){padding-top:18px}
.inbox h2{font-size:24px}.inbox .in-layout,.inbox .in-side,.inbox .in-feed{grid-template-columns:minmax(0,1fr);gap:16px}
.inbox .in-layout{margin-top:16px}.in-group h3{padding:15px 16px;font-size:16px}
.inbox article{margin:0 15px;grid-template-columns:30px 1fr;gap:10px;padding:16px 0 8px}
.inbox .in-icon{width:30px;height:30px;border-radius:9px}
.inbox .in-actions{gap:0 14px;padding-top:4px}
.inbox .in-action{min-height:44px;font-size:13.5px}
@media(max-width:374px){.inbox .in-actions{margin-left:-40px;gap:0 10px}.inbox .in-action{font-size:13px}}
}
`),h('h2',null,'Notifications'),need.length?'':h('p',{class:'hb-fine'},"You’re all caught up."),h('div',{class:'in-layout'},feed,side));
  return page;
}
function signSheet() {
  const s = sheet('Sign your documents', h('div', null, h('p', { class: 'hb-fine' }, 'Two short forms finish setting up your resolution account.'), ['Resolution account agreement', 'Authorization to settle on your behalf'].map((t) => h('div', { class: 'hb-doc' }, ic('file', 20), h('span', null, t), h('em', null, 'Ready'))), h('button', { type: 'button', class: 'btn', id: 'signGo', onclick: () => { H.todo.sign = 1; H.read.sign = true; s.set('Signed', ok('You are all signed', 'Copies are saved in your documents.', 'Done', () => { s.close(); render(); })); } }, 'Sign both documents')));
}
function appSheet() {
  const mobile = window.matchMedia('(max-width: 899px)').matches;
  const badge = (kind) => h('button', { type: 'button', class: 'hbw-store', style: 'display:block;position:relative;width:100%;padding:0;margin:0;border:0;background:none;line-height:0;cursor:pointer', 'data-store': kind, 'aria-label': kind === 'ios' ? 'Download on the App Store' : 'Get it on Google Play', onclick: () => { H.todo.app = 1; s.set('Opening the store', ok('Opening the store', 'Your climb, deposits and alerts will be waiting in the app.', 'Done', () => { s.close(); render(); })); } }, h('img', { src: new URL(kind === 'ios' ? './badge-app-store.png' : './badge-google-play.png', import.meta.url).href + '?v=' + V, alt: '', width: 312, height: 92, style: 'display:block;width:100%;height:auto' }));
  const s = sheet('Get the app', h('div', null, h('div', { class: 'hb-art3' }, ic('phone', 44, 1.4)), h('p', { class: 'hb-lead' }, 'Deposits, your climb, chat and settlements to approve, in your pocket. Your chat and alerts stay in sync with the web.'),
    mobile ? h('div', { class: 'hbw-stores' }, badge('ios'), badge('android')) : h('div', { class: 'hbw-qrb center', html: qr() }),
    h('button', { type: 'button', class: 'btn ' + (mobile ? 'ghost' : ''), id: 'appGo', onclick: () => { H.todo.app = 1; s.set('Link sent', ok('Link sent', 'We texted a download link to ' + (ctx.data.phone || 'your phone') + '.', 'Done', () => { s.close(); render(); })); } }, 'Text me a download link')));
}
function callSheet() {
  const slots = ['Tomorrow, 10:00 AM', 'Tomorrow, 2:30 PM', 'Friday, 9:00 AM', 'Friday, 4:00 PM']; let pick = null;
  const s = sheet('Book your welcome call', h('div', null, h('p', { class: 'hb-fine' }, 'A friendly 15 minute walk through your plan with your success team.'), h('div', { class: 'choice' }, slots.map((t) => h('button', { type: 'button', class: 'opt', onclick: (e) => { pick = t; $$('.opt', e.currentTarget.parentNode).forEach((x) => x.classList.remove('on')); e.currentTarget.classList.add('on'); } }, t))), h('button', { type: 'button', class: 'btn', id: 'callGo', onclick: () => { if (!pick) return; H.todo.call = 1; H.read.call = true; s.set('Booked', ok('You are booked', pick + '. We will call ' + (ctx.data.phone || 'you') + '.', 'Done', () => { s.close(); render(); })); } }, 'Book this time')));
}
function newDebtSheet() {
  const s = sheet('A possible new debt', h('div', null, h('div', { class: 'hb-dh' }, h('span', { class: 'pl-logo big' }, 'P'), h('div', null, h('b', null, 'Portfolio Recovery'), h('small', null, 'Collection account'))), row('Reported balance', '$1,246.00'), row('Opened', 'Aug 2024'), h('p', { class: 'hb-fine' }, 'This showed up on your latest credit report. Is it yours? If so, we can add it to your climb.'), h('button', { type: 'button', class: 'btn', onclick: () => { H.read.new = true; s.set('Added', ok('Added to your climb', 'We will fold it into your plan and update your timeline.', 'Done', () => s.close())); } }, 'Yes, add it'), h('button', { type: 'button', class: 'btn ghost', onclick: () => { H.read.new = true; s.close(); } }, 'Not mine')));
}
/* ---------- Documents area ---------- */
function uploadDoc(initial='') {
  const types=['Account statement','Past due notice','Collection letter','Legal document','Other document'];
  const kind=sel([['','Choose a type'],...types.map(t=>[t,t])],initial);
  const picker=h('input',{type:'file',hidden:true,accept:'.pdf,.png,.jpg,.jpeg,.heic,.heif,.webp'});
  const camera=h('input',{type:'file',hidden:true,accept:'image/*',capture:'environment'});
  const error=h('div',{role:'alert',style:{color:'#ac2435',fontSize:'14px'}});
  const name=h('strong',{'aria-live':'polite',style:{overflowWrap:'anywhere',maxWidth:'100%'}},'Drop a file here');
  const browse=h('button',{type:'button',class:'hb-link',onclick:()=>picker.click()},'Choose a file');
  const zone=h('div',{style:{display:'flex',flexDirection:'column',alignItems:'center',gap:'8px',textAlign:'center',margin:'18px 0 12px',padding:'24px 14px',border:'2px dashed #b9c5d9',borderRadius:'16px',background:'var(--tint)',color:'var(--ink)'}},
    ic('upload',26),name,browse,h('small',{class:'hb-fine'},'PDF, JPG, PNG, HEIC or WebP · Up to 10 MB'));
  let file;
  const submit=h('button',{type:'button',class:'btn',onclick:()=>{
    if(!kind.value||!file)return;
    H.docs.unshift({n:file.name,d:kind.value+''});
    H.todo.doc=1;
    s.close();render();toast('Added to your uploads');
    $('#addDoc',root)?.focus({preventScroll:true});
  }},'Upload document');
  function sync(){
    submit.disabled=!file||!kind.value;
    submit.classList.toggle('is-off',submit.disabled);
  }
  function choose(files){
    file=null;
    const f=files[0];
    error.textContent=files.length!==1?'Choose one file at a time.':!f.size?'This file is empty.':f.size>10*1024*1024?'Choose a file under 10 MB.':!/[.](pdf|png|jpe?g|heic|heif|webp)$/i.test(f.name)?'Choose a PDF or a supported image.':'';
    if(!error.textContent)file=f;
    name.textContent=file?file.name:'Drop a file here';
    browse.textContent=file?'Choose another file':'Choose a file';
    sync();
  }
  for(const input of [picker,camera])input.onchange=()=>{if(input.files.length)choose(input.files);input.value=''};
  zone.ondragover=e=>{e.preventDefault();zone.style.borderColor='var(--ind)';zone.style.background='var(--ind-t)'};
  zone.ondragleave=()=>{zone.style.borderColor='#b9c5d9';zone.style.background='var(--tint)'};
  zone.ondrop=e=>{e.preventDefault();zone.ondragleave();choose(e.dataTransfer.files)};
  kind.onchange=sync;sync();
  const opener=document.activeElement;
  const s=sheet('Upload a document',h('div',null,field('Document type',kind),picker,camera,zone,error,
    matchMedia('(pointer:coarse)').matches?h('button',{class:'hb-link',onclick:()=>camera.click()},ic('camera',18),'Take a photo'):null,
    h('p',{class:'hb-fine',style:{margin:'14px 0 4px'}},'Only the file name and type appear here. Avoid sensitive documents.'),submit),
    {onClose:()=>opener?.focus({preventScroll:true})});
  s.el.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();s.close()}
    if(e.key==='Tab'){
      const targets=[...s.el.querySelectorAll('button:enabled,select')];
      const first=targets[0],last=targets.at(-1);
      if(e.shiftKey&&e.target===first){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&e.target===last){e.preventDefault();first.focus()}
    }
  };
  kind.focus({preventScroll:true});
}
function vDocs(c) {
  const a=h('div',{class:'hb-c1',style:{maxWidth:'1040px'}});
  const dl = (n) => toast('Downloading ' + n + '');
  const row = (n, d, kind, extra) => h('div', { class: 'hb-li hb-dr' }, h('span', { class: 'hb-li-i' }, ic(kind || 'file', 19)), h('span', { class: 'hb-li-b',style:{overflowWrap:'anywhere',minWidth:0} }, h('b', null, n), h('small', null, d)), extra || h('button', { type: 'button', class: 'btn ghost sm', onclick: () => dl(n) }, ic('download', 16, 2.2), 'Download'));
  const signed = !!H.todo.sign;
  const prog = [row('Program agreement.pdf', 'Signed today'), signed ? row('Resolution account agreement.pdf', 'Signed just now') : row('Resolution account agreement', 'Needs your signature', 'file', h('button', { type: 'button', class: 'btn sm', onclick: () => signSheet() }, 'Review and sign')), signed ? row('Authorization to settle.pdf', 'Signed just now') : row('Authorization to settle on your behalf', 'Needs your signature', 'file', h('button', { type: 'button', class: 'btn sm', onclick: () => signSheet() }, 'Review and sign')), row('Welcome letter.pdf', 'Sent at enrollment')];
  const stm = c.e > 0 ? Array.from({ length: Math.min(3, c.e) }, (_, i) => row('Resolution account statement, month ' + (c.e - i) + '.pdf', 'Monthly statement')) : [];
  a.append(h('div',{style:{display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:'14px'}},
    h('div',{class:'hb-pks-h'},h('h2',null,'Documents')),
    h('button',{id:'addDoc',type:'button',class:'btn sm',style:{width:'auto',margin:0},onclick:()=>uploadDoc()},ic('upload',18),'Upload a document')));
  if(H.records.length) a.append(confirmations(H.records,'Applications and agreements'));
  if(!ctx.product)a.append(h('div', { class: 'hb-warn' }, ic('info', 20), h('span', null, h('b', null, 'Served with legal papers? '), `Upload them here and call ${H.B.dc.phone} right away.`)));
  if(ctx.product)a.append(h('details',{class:'hb-card'},h('summary',null,ctx.product.name+' agreement'),ctx.product.metrics.map(([a,b])=>h('p',null,a+' · '+b))));
  else a.append(h('section', { class: 'hb-sec' }, h('div', { class: 'hb-sec-h' }, h('h3', null, 'Program documents')), h('div', { class: 'hb-card hb-list' }, prog)));
  if (stm.length) a.append(h('section', { class: 'hb-sec' }, h('div', { class: 'hb-sec-h' }, h('h3', null, 'Statements')), h('div', { class: 'hb-card hb-list' }, stm)));
  a.append(h('section', { class: 'hb-sec' }, h('div', { class: 'hb-sec-h' }, h('h3', null, 'Your uploads'), h('span', { class: 'hb-cnt' }, H.docs.length ? String(H.docs.length) : '')), H.docs.length ? h('div', { class: 'hb-card hb-list' }, H.docs.map((x) => row(x.n, x.d,'file',h('span',{class:'hb-fine'},'Added')))) : h('div', { class: 'hb-card hb-empty' }, 'Your uploaded documents will appear here.')));
  return a;
}
function helpSheet() {
  const dc = H.B.dc;
  sheet('Help and support', h('div', null, h('div', { class: 'hb-card hb-list' }, h('button', { type: 'button', class: 'hb-li', onclick: () => chatSheet() }, h('span', { class: 'hb-li-i liv' }, livImg()), h('span', { class: 'hb-li-b' }, h('b', null, `Chat with ${H.B.assistant}`), h('small', null, 'AI assistant. Answers any time, and a person is one tap away.')), ic('chevR', 18, 2.2)), h('a', { class: 'hb-li', href: 'tel:' + dc.href }, h('span', { class: 'hb-li-i' }, ic('phone', 19)), h('span', { class: 'hb-li-b' }, h('b', null, 'Call ' + dc.phone), h('small', null, dc.hours ? (isEs() ? esHours(dc.hours[0][0]) + ', ' + esHours(dc.hours[0][1]) : dc.hours[0][0] + ', ' + dc.hours[0][1]) : 'Your success team')), ic('chevR', 18, 2.2)), h('button', { type: 'button', class: 'hb-li', onclick: callSheet }, h('span', { class: 'hb-li-i' }, ic('headset', 19)), h('span', { class: 'hb-li-b' }, h('b', null, 'Book an orientation call'), h('small', null, 'Walk through your plan together')), ic('chevR', 18, 2.2))),
    h('section', { class: 'hb-sec' }, h('div', { class: 'hb-sec-h' }, h('h3', null, 'Learn')), h('div', { class: 'hb-card hb-list' }, [['book', 'How it works', 'Your program, step by step'], ['play', 'Helpful videos', 'Short and friendly'], ['info', 'FAQ', 'Quick answers'], ['heart', 'Community', 'Stories from people like you'], ['chart', 'Money basics', 'Budgeting and building credit']].map(([i, t, d]) => h('div', { class: 'hb-li' }, h('span', { class: 'hb-li-i' }, ic(i, 19)), h('span', { class: 'hb-li-b' }, h('b', null, t), h('small', null, d))))))), { tall: true });
}
/* ---------- Profile and settings area ---------- */
function formSheet(title, fields, save) {
  const inputs = fields.map(([k, label, val, type, opts]) => { const el = opts ? sel(opts, val) : h('input', { class: 'inp', type: type || 'text', value: val || '', id: 'pf_' + k }); return [k, label, el]; });
  const s = sheet(title, h('div', null, inputs.map(([k, label, el]) => h('label', { class: 'hb-f' }, h('span', null, label), el)), h('button', { type: 'button', class: 'btn', id: 'pfSave', onclick: () => { const o = {}; inputs.forEach(([k, , el]) => { o[k] = el.value.trim(); }); save(o); s.close(); toast('Saved'); render(); } }, 'Save changes')));
}
function vVault() {
  const wrap = h('div', { class: 'hb-grid' }, h('div', { class: 'hb-c1' }));
  import('./voice/vault.js?v=voice59').then((m) => wrap.firstChild.append(m.vaultPage()));
  return wrap;
}
/* Deposits run the first business day after payday (Dennis Harrison, 2026-12-23). */
function depSchedule(P) {
  const nd = H.paySched && PD.nextDraftFrom(H.paySched, new Date());
  return usd0(H.monthly + H.extra) + L2(' a month, the first business day after your payday', ' al mes, el primer día hábil después de tu día de pago') + (nd ? L2('. Next: ', '. Próximo: ') + PD.fmtShort(nd, esOn() ? 'es' : 'en') : '');
}
function vProfile(c) {
  const d = ctx.data, P = H.prof || (H.prof = { phone: d.phone || '', email: d.email || '', addr: d.addr || '', city: d.city || '', zip: d.zip || '', state: d.state || '', best: 'Afternoon', paperless: true, offers: false, face: true, twofa: true, lang: 'English', trusted: '' });
  const page = h('div', { class: 'hb-grid' }), a = h('div', { class: 'hb-c1' }), b = h('div', { class: 'hb-c2' });
  const name = `${d.first || ''} ${d.last || ''}`.trim();
  const sw = (store, k, t, sub) => { const bt = h('button', { type: 'button', class: 'hb-sw' + (store[k] ? ' on' : ''), role: 'switch', 'aria-checked': String(!!store[k]), 'aria-label': t, onclick: () => { store[k] = !store[k]; bt.classList.toggle('on', !!store[k]); bt.setAttribute('aria-checked', String(!!store[k])); } }, h('i')); return h('div', { class: 'hb-set' }, h('span', null, h('b', null, t), sub ? h('small', null, sub) : null), bt); };
  const rw = (i, t, v, fn) => h('button', { type: 'button', class: 'hb-li', onclick: fn }, h('span', { class: 'hb-li-i' }, ic(i, 19)), h('span', { class: 'hb-li-b' }, h('b', null, t), h('small', null, v || 'Not set')), h('em', { class: 'hb-edit' }, fn ? 'Edit' : ''));
  const chips = (store, k, opts) => h('div', { class: 'hb-chips' }, opts.map((t) => h('button', { type: 'button', class: store[k] === t ? 'on' : '', onclick: (e) => { store[k] = t; $$('button', e.currentTarget.parentNode).forEach((x) => x.classList.toggle('on', x === e.currentTarget)); } }, t)));
  a.append(h('div', { class: 'hb-dh big' }, h('span', { class: 'hb-av lg' }, (H.first[0] || 'J').toUpperCase()), h('div', null, h('b', null, name), h('small', null, P.email))));
  a.append(h('section', { class: 'hb-sec' }, h('div', { class: 'hb-sec-h' }, h('h3', null, 'Personal info')), h('div', { class: 'hb-card hb-list' },
    rw('user', 'Name', name + ' (contact us to change a legal name)', null),
    rw('phone', 'Mobile phone', P.phone, () => formSheet('Mobile phone', [['phone', 'Mobile phone', P.phone, 'tel']], (o) => { P.phone = o.phone; })),
    rw('mail', 'Email', P.email, () => formSheet('Email', [['email', 'Email', P.email, 'email']], (o) => { P.email = o.email; })),
    rw('home', 'Mailing address', [P.addr, P.city, P.state, P.zip].filter(Boolean).join(', '), () => formSheet('Mailing address', [['addr', 'Street address', P.addr], ['city', 'City', P.city], ['state', 'State', P.state], ['zip', 'ZIP code', P.zip]], (o) => Object.assign(P, o))),
    rw('user', 'Best time to reach you', P.best, () => formSheet('Best time to reach you', [['best', 'Best time', P.best, null, [['Morning', 'Morning'], ['Afternoon', 'Afternoon'], ['Evening', 'Evening']]]], (o) => { P.best = o.best; })))));
  a.append(h('section', { class: 'hb-sec' }, h('div', { class: 'hb-sec-h' }, h('h3', null, 'Deposits and banks')), h('div', { class: 'hb-card hb-list' },
    h('div', { class: 'hb-li' }, h('span', { class: 'hb-li-i bank' }, bankMark(H.bank)), h('span', { class: 'hb-li-b' }, h('b', null, H.bank + ' ' + H.bankType), h('small', null, '••' + H.last + ' · deposits come from here')), h('button', { type: 'button', class: 'btn ghost sm', onclick: async () => { const r = await ctx.plaidLink('change'); if (r) {
      const match=r.match(/^(.*) (Checking|Savings) ••(\d+)$/);
      if(!match) return;
      addLinked(r); H.bank=match[1]; H.bankType=match[2]; H.last=match[3]; render();
    } } }, 'Change bank')),
    ctx.product?null:rw('swap', L2('Deposit schedule', 'Calendario de depósitos'), depSchedule(P), () => formSheet(L2('Deposit schedule', 'Calendario de depósitos'), [['freq', L2('How often are you paid?', '¿Con qué frecuencia te pagan?'), (H.paySched && H.paySched.freq) || P.payFreq || 'monthly', null, PD.FREQS.map((f) => [f.id, esOn() ? f.es : f.label])], ['payday', L2('Next payday (we draw the next business day)', 'Próximo día de pago (retiramos el siguiente día hábil)'), (H.paySched && H.paySched.payday) || P.payday || '', 'date']], (o) => { const d = PD.parseIso(o.payday); if (d && !PD.checkPayday(d)) { P.payFreq = o.freq; P.payday = o.payday; H.paySched = { payday: o.payday, freq: o.freq }; } else if (!H.paySched || o.freq !== H.paySched.freq) { P.payFreq = o.freq; if (H.paySched) H.paySched = { payday: H.paySched.payday, freq: o.freq }; } })),
    rw('bank', 'Linked banks', H.accts.length + ' connected', () => go('accounts')))));
  a.append(h('section', { class: 'hb-sec' }, h('div', { class: 'hb-sec-h' }, h('h3', null, 'People')), h('div', { class: 'hb-card hb-list' },
    rw('heart', 'Trusted contact', P.trusted || 'Someone we can reach if we cannot reach you', () => formSheet('Trusted contact', [['trusted', 'Name and phone', P.trusted]], (o) => { P.trusted = o.trusted; })),
    rw('headset', 'Your success team', 'Book a call or change how we check in', () => callSheet()))));
  b.append(h('section', { class: 'hb-card' }, h('small', { class: 'hb-fine' }, 'Notifications'), h('div', { class: 'hb-setcard flat' }, sw(H.notif, 'push', 'Push notifications', 'Deposits, offers and your climb'), sw(H.notif, 'sms', 'Text messages', 'Time-sensitive alerts'), sw(H.notif, 'email', 'Email', 'Statements and updates'), sw(H.notif, 'budget', 'Weekly budget check-in', 'A short summary each week')), h('small', { class: 'hb-fine' }, 'Check-in call with your rep'), chips(H, 'checkin', ['Weekly', 'Every two weeks', 'Monthly', 'Only when needed'])));
  b.append(h('section', { class: 'hb-card' }, h('small', { class: 'hb-fine' }, 'Security'), h('div', { class: 'hb-setcard flat' }, sw(P, 'twofa', 'Two-step verification', 'A code by text when you sign in'), sw(P, 'face', 'Face ID or fingerprint', 'Sign in on your phone faster')), h('button', { type: 'button', class: 'btn ghost sm', onclick: () => formSheet('Change password', [['cur', 'Current password', '', 'password'], ['neu', 'New password', '', 'password']], () => {}) }, 'Change password')));
  b.append(h('section', { class: 'hb-card' }, h('small', { class: 'hb-fine' }, 'Preferences'), h('div', { class: 'hb-setcard flat' }, sw(P, 'paperless', 'Paperless statements', 'Get documents here instead of by mail'), sw(P, 'offers', 'Offers and tips', 'Optional product news')), h('div', { class: 'hb-set' }, h('b', null, 'Language'), h('span', { class: 'hb-muted' }, 'English'))));
  b.append(h('section', { class: 'hb-card hb-list' }, rw('lock', 'Your private vault', 'Saved details, Face ID protected', () => go('vault')), rw('shield', 'Clear Liv’s notes', 'Choose what to forget', () => import('./voice/vault.js?v=voice59').then((m) => m.forgetMe()))));
  b.append(h('section', { class: 'hb-card hb-list' }, rw('file', 'Terms of use', 'How the program works', () => toast('Opening terms')), rw('shield', 'Privacy notice', 'How we use your information', () => toast('Opening privacy notice')), rw('phone', 'Communication consent', 'Review what you agreed to', () => toast('Opening consent')), rw('pause', 'Change or pause my program', 'Talk with a specialist', () => callSheet())));
  b.append(h('button', { type: 'button', class: 'btn ghost', id: 'hbLogout', onclick: () => { closeSheets(); closeHub(); } }, 'Log out'));
  page.append(a, b); return page;
}
const CHAT_KB = [
  [/\b(make|move|put)\b.*\b(next goal|goal next|first goal|top goal|up)\b/i, (t) => reorderByText(climbEnv(), t)],
  [/first settlement|when.*settle/i, () => { const c = calc(); return c.e === 0 ? `Your first settlement is usually estimated within 1 to 3 months of your first deposit. That is an estimate, not a guaranteed date, because it depends on building up funds in your resolution account and on negotiating with your creditors.` : `Right now we are working on ${c.next ? c.next.name : 'your last debt'}. You will see any offer here to approve before money moves.`; }],
  [/\b(my plan|six peaks|next step|check-?in|cushion|budget plan)\b/i, () => 'Your plan has six stages, from seeing your debts clearly to choosing your next goal. Open Your plan on Home to see your next step. I can also run a quick monthly check-in.'],
  [/personal loan|home loan|auto loan|mortgage|apply for a loan/i, () => 'Go to Grow, then Borrow. Choose a loan to compare payments and complete an application online.'],
  [/open.*(checking|saving|investment|brokerage|ira)/i, () => 'In Grow, choose Open an account. Review your saved details, select funding and sign online.'],
  [/creditor|collector|call|calling|lawsuit|sued|served/i, () => `If a creditor or collector contacts you, you can tell them you are enrolled in a program. If you receive any legal papers, upload them under Documents and call ${H.B.dc.phone} right away.`],
  [/deposit|streak|miss/i, () => `Your deposit is ${usd0(H.monthly + H.extra)} a month. Every one in a row builds your streak and moves you up the mountain. If a deposit will be late, tell us before it happens and we can help.`],
  [/faster|sooner|accelerat|extra/i, () => `You can add a little extra each month. Tap "Finish sooner" on your home, slide to an amount, and you will see how many months it takes off.`],
  [/bank|connect|account/i, () => `You can connect banks from Accounts, then move money between them. Your logins stay with your bank.`],
  [/fee|cost/i, () => `There are no upfront fees. Fees are taken only when a debt is settled and you have approved it.`],
];
/* ---------- Start with Liv: one prominent door, text or voice (Adam, 2026-12-20) ---------- */
const LIVT = {
  en: { fab: 'Start a conversation with Liv', title: 'Talk with Liv', ask: 'How would you like to start?', text: 'Type a message', textSub: 'Ask or tell Liv in writing', voice: 'Use voice', voiceSub: 'Speak, and Liv speaks back', person: 'Talk to a person', noVoice: 'Voice isn’t available in this browser. You can still type to Liv.', hint: 'Say what you need. Say “goodbye” when you’re done.', close: 'Close', ai: 'AI assistant', ctx: 'The person is in their account (sample data, no real bank connection). They are on the' },
  es: { fab: 'Empezar una conversación con Liv', title: 'Habla con Liv', ask: '¿Cómo quieres empezar?', text: 'Escribirle a Liv', textSub: 'Pregunta o cuéntale por escrito', voice: 'Hablar con Liv', voiceSub: 'Habla y Liv te responde en voz alta', person: 'Hablar con una persona', noVoice: 'La voz no está disponible en este navegador. Aún puedes escribirle a Liv.', hint: 'Di lo que necesitas. Di “adiós” cuando termines.', close: 'Cerrar', ai: 'Asistente de IA', ctx: 'La persona está en su cuenta (datos de muestra, sin conexión bancaria real). Está en la pantalla' },
};
const isEs = () => (document.body.dataset.lang || (navigator.language || 'en').slice(0, 2)) === 'es';
const esHours = (s) => s.replace('Monday','Lunes').replace('Tuesday','Martes').replace('Wednesday','Miércoles').replace('Thursday','jueves').replace('Friday','Viernes').replace('Saturday','Sábado').replace('Sunday','domingo').replace(/(\d+) AM/g,'$1 a. m.').replace(/(\d+) PM/g,'$1 p. m.');
const livT = (k) => (LIVT[(document.body.dataset.lang || (navigator.language || 'en').slice(0, 2)) === 'es' ? 'es' : 'en'])[k];
function livStart() {
  document.body.dataset.liv = 'open';
  const canVoice = !!(navigator.mediaDevices && window.RTCPeerConnection);
  const card = (cls, icn, t, sub, fn, ph) => h('button', { type: 'button', class: 'hb-livopt ' + cls, 'data-vo': ph, onclick: fn }, h('span', { class: 'hb-livopt-i' }, ic(icn, 28, 1.8)), h('span', null, h('b', null, t), h('small', null, sub)));
  const body = h('div', { class: 'hb-livstart' },
    h('div', { class: 'hb-chat-h' }, livImg('md'), h('div', null, h('b', null, H.B.assistant), h('small', { class: 'hb-ai' }, livT('ai')))),
    h('p', { class: 'hb-lead' }, livT('ask')),
    canVoice ? card('voice', 'mic', livT('voice'), livT('voiceSub'), () => { s.__moved = true; s.close(); setTimeout(livVoice, reduced() ? 0 : 250); }, 'liv-voice') : h('p', { class: 'hb-fine' }, livT('noVoice')),
    card('text' + (canVoice ? '' : ' primary'), 'chat', livT('text'), livT('textSub'), () => { s.__moved = true; s.close(); setTimeout(() => chatSheet(), reduced() ? 0 : 250); }, 'liv-text'),
    h('button', { type: 'button', class: 'lnk', 'data-vo': 'human', onclick: () => { s.__moved = true; s.close(); setTimeout(helpSheet, reduced() ? 0 : 250); } }, livT('person')));
  const opener = document.activeElement;
  const s = sheet(livT('title'), body, { closeLabel: livT('close'), onClose: () => { if (opener && opener.isConnected && typeof opener.focus === 'function' && !s.__moved) opener.focus({ preventScroll: true }); } });
  // Focus containment: Tab cycles inside the sheet, Escape closes, focus starts on the first option.
  const foc = () => [...s.el.querySelectorAll('button:not([disabled]),a[href]')].filter((e) => e.offsetParent !== null);
  s.el.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); s.close(); return; }
    if (e.key !== 'Tab') return;
    const f = foc(); if (!f.length) return; const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  setTimeout(() => { const f = s.el.querySelector('.hb-livopt'); (f || foc()[0]) && (f || foc()[0]).focus({ preventScroll: true }); }, reduced() ? 0 : 60);
}
/* Voice in the account: the Liv dock (mic, indicator, captions) moves into a contextual layer. Account mode tells Liv there is no form and no live account data. */
const VQ = '?v=voice59';
function ensureVoice() {
  if (window.__voLoad !== undefined) return window.__voLoad;
  if (new URLSearchParams(location.search).get('voice') === 'off') return (window.__voLoad = Promise.resolve(null));
  const base = new URL('./voice/', import.meta.url).href;
  ['voice-base.css', 'voice-ui.css'].forEach((f) => { if (!document.querySelector(`link[href^="${base}${f}"]`)) document.head.append(h('link', { rel: 'stylesheet', href: base + f + VQ })); });
  return (window.__voLoad = import(base + 'voice.js' + VQ).catch(() => null));
}
async function livVoice() {
  const V = await ensureVoice(); if (!V) return chatSheet();
  let created = false;
  if (!document.querySelector('.dock')) { document.body.append(h('div', { class: 'dock', hidden: '', 'data-hub-dock': '' }, h('div', { class: 'dock-in' }, h('div', { class: 'dock-row' })))); created = true; }
  await V.mountVoice();
  if (!document.querySelector('[data-vo="mic"]')) return chatSheet();
  const L = await import('./voice/layer.js' + VQ);
  window.DEX.voiceMode = 'account';
  window.DEX.voiceContext = () => `${livT('ctx')} ${H.tab} tab. Primary goal: ${H.goal || 'not set'}. Goals in order: ${goalOrderList(climbEnv()).join('; ') || 'none'}. Debt relief and the plan goal stay first; only the person's other goals can be reordered.`;
  window.DEX.goalOrder = { list: () => goalOrderList(climbEnv()), apply: (n) => applyGoalOrder(climbEnv(), n) };
  window.DEX.mountains = mtApi();
  document.body.dataset.mode = 'account';
  L.openLayer({ title: livT('title'), content: 'info', extra: h('p', { class: 'hb-fine' }, livT('hint')), backLabel: livT('close') });
  const dk = document.querySelector('[data-hub-dock]'); if (dk) dk.hidden = false;
  document.addEventListener('vo:layer-closed', () => {
    delete window.DEX.voiceMode; delete window.DEX.voiceContext; delete window.DEX.goalOrder; delete window.DEX.mountains; delete document.body.dataset.mode;
    const dk2 = document.querySelector('[data-hub-dock]'); if (dk2) dk2.hidden = true;
    const mic = document.querySelector('[data-vo="mic"]'); if (mic && !['off', 'prompting', 'denied', 'error'].includes(document.body.dataset.voice)) mic.click(); // stop voice with the layer
  }, { once: true });
  const mic = document.querySelector('[data-vo="mic"]'); if (mic) mic.click();
}
function chatSheet(seed) {
  const log = h('div', { class: 'hb-chat', style: `--liv:url('${LIV}')` }), inp = h('input', { class: 'inp', placeholder: 'Ask me anything', 'aria-label': 'Message', id: 'hbChatIn' });
  if (!H.chat.length) H.chat.push({ me: false, t: `Hi ${H.first}, I am ${H.B.assistant}. I can answer questions about your program, your accounts or anything money. What is on your mind?` });
  const draw = () => { log.replaceChildren(...H.chat.map((m) => h('div', { class: 'hb-msg' + (m.me ? ' me' : '') }, m.t))); log.scrollTop = log.scrollHeight; };
  const say = async (t) => { H.chat.push({ me: true, t }); draw();
    const pending=h('div',{class:'hb-msg'}, h('span',{class:'dots'},h('i'),h('i'),h('i')));
    log.append(pending);log.scrollTop=log.scrollHeight;
    await sleep(reduced()?0:1380);pending.firstChild.classList.add('out');await sleep(reduced()?0:160);
    const hit = ctx.product&&/goal/i.test(t)?[null,()=> 'Open My climb and select Edit goals to update your three peaks.']:CHAT_KB.find(([re]) => re.test(t)); H.chat.push({ me: false, t: hit ? hit[1](t) : `Good question. I will bring in a specialist to help with that. You can also call ${H.B.dc.phone}.` }); draw(); log.lastElementChild.classList.add('liv-arrive'); };
  const send = () => { const v = inp.value.trim(); if (!v) return; inp.value = ''; say(v); };
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
  const chips = h('div', { class: 'hb-chips' }, (ctx.product?['Where are my goals?','How do I open an account?']:['When is my first settlement?', 'Can I pay extra?', 'What if a creditor calls?']).map((t) => h('button', { type: 'button', onclick: () => say(t) }, t)));
  sheet(`Chat with ${H.B.assistant}`, h('div', { class: 'hb-chatw' }, h('div', { class: 'hb-chat-h' }, livImg('md'), h('div', null, h('b', null, H.B.assistant), h('small', { class: 'hb-ai' }, 'AI assistant. A person is one tap away.'))), log, chips, h('div', { class: 'hb-chat-in' }, inp, h('button', { type: 'button', class: 'hb-send', 'aria-label': 'Send', onclick: send }, ic('send', 20)))), { tall: true });
  draw(); if (seed) say(seed);
}
