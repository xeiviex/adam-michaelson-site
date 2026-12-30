<<<<<<< HEAD
import './track-tags.js?v=fdrtest8';
import { cursorTo, cursorRing, cursorMove } from './cursor.js?v=fdrtest8';
import { speedGroup, menuMotion } from './devmenu.js?v=fdrtest8';
import {preview} from './preview.js?v=fdrtest8';
import {mobileHelp} from './mobile.js?v=fdrtest8';
import {playback} from './playback.js?v=fdrtest8';
import { plaidLink, plaidAuto } from './connect.js?v=fdrtest8';
import { bankMark } from './banks.js?v=fdrtest8';
/* Digital enrollment prototype ("DEX"). One engine, two brands: /achieve1 and /fdr set window.DEX and load this file.
   The flow is a consolidation of the current FDR enrollment (LX intake, then the AI assistant, then enrollment), with its
   duplicate steps merged and its dead ends fixed. Everything here is sample data and stays in the browser. */
import { h, $, $$, sleep, reduced, typeInto, tween, icon, esc, setFF, bumpEpoch, isFF } from './dom.js?v=fdrtest8';
import * as PD from './payday.js?v=fdrtest8';
import { REALITY } from './reality.js?v=fdrtest8';
import { asDexStages, programMeaning, comparisonMeaning, honestPartMeaning, OPTIONS, PARTNER, LOAN_PATH, HUMAN, humanReply, humanTopics, personLabel } from './core/index.js?v=fdrtest8';
import * as M from './model.js?v=fdrtest8';
import * as FEES from './fees.js?v=fdrtest8';
import { BRANDS } from './brands.js';
import { openHub, closeHub, hubAuto, hubOpen, hubScenes, setScen, hubRoute } from './hub.js?v=fdrtest8';
=======
import './track-tags.js?v=fdrtest4';
import { cursorTo, cursorRing, cursorMove } from './cursor.js?v=fdrtest4';
import { speedGroup, menuMotion } from './devmenu.js?v=fdrtest4';
import {preview} from './preview.js?v=fdrtest4';
import {mobileHelp} from './mobile.js?v=fdrtest4';
import {playback} from './playback.js?v=fdrtest4';
import { plaidLink, plaidAuto } from './connect.js?v=fdrtest4';
import { bankMark } from './banks.js?v=fdrtest4';
/* Digital enrollment prototype ("DEX"). One engine, two brands: /achieve1 and /fdr set window.DEX and load this file.
   The flow is a consolidation of the current FDR enrollment (LX intake, then the AI assistant, then enrollment), with its
   duplicate steps merged and its dead ends fixed. Everything here is sample data and stays in the browser. */
import { h, $, $$, sleep, reduced, typeInto, tween, icon, esc, setFF, bumpEpoch, isFF } from './dom.js?v=fdrtest4';
import * as PD from './payday.js?v=fdrtest4';
import { REALITY } from './reality.js?v=fdrtest4';
import { asDexStages, programMeaning, comparisonMeaning, honestPartMeaning, OPTIONS, PARTNER, LOAN_PATH, HUMAN, humanReply, humanTopics, personLabel } from './core/index.js?v=fdrtest4';
import * as M from './model.js?v=fdrtest4';
import { BRANDS } from './brands.js';
import { openHub, closeHub, hubAuto, hubOpen, hubScenes, setScen, hubRoute } from './hub.js?v=fdrtest4';
>>>>>>> 8a79b846472bbeb7a6ef9b1d370e46da2e7c17aa
const TK = (e, p) => { try { window.DexAnalytics && window.DexAnalytics.track(e, p); } catch (_) {} };

const B = BRANDS[window.DEX && window.DEX.brand] || BRANDS.achieve1;
const L = B.legal;
const root = document.documentElement.style;
root.setProperty('--ind', B.color); root.setProperty('--acc', B.accent);
document.title = B.title;
const { money } = M;

const STATES = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');

/* ---------- the journey, defined once ---------- */
/* The step order comes from the shared core (public/dex/core/steps.js); the old literal is kept in git history to revert to. */
const STAGES = asDexStages();
const SAMPLE = {
  debt: 25000, state: 'UT', first: 'Jordan', last: 'Rivera', phone: '(801) 555-0142', email: 'jordan.rivera@example.com',
  addr: '1420 Willow Creek Dr', city: 'Lehi', zip: '84043', dob: '03/14/1984',
  goal: 'Buy a home', income: '5000', other: '0', employ: 'Full-time', housing: '2000', transport: '400', food: '350', utilities: '250', misc: '0', otherdebt: '0',
};
const FOUND = [
  { name: 'Chase', kind: 'Credit card', amt: 13300, found: true },
  { name: 'Bank of America', kind: 'Credit card', amt: 12500, found: true },
  { name: 'Wells Fargo', kind: 'Credit card', amt: 3000, found: true },
  { name: 'US Bank', kind: 'Credit card', amt: 10000, found: true },
];

const KEY = 'dex-' + B.id;
/* ---------- /fdr/test: nothing is pre-filled for a tester ---------- */
const TKEY = 'fdr-test-session';
const tRand = (() => { let s = 0; try { s = Number(sessionStorage.getItem(TKEY + '-seed')) || 0; if (!s) { s = 1 + Math.floor(Math.random() * 2147483000); sessionStorage.setItem(TKEY + '-seed', String(s)); } } catch (_) { s = 1234567; } return () => { s = (s * 48271) % 2147483647; return s / 2147483647; }; })();
const TPOOL = ['Chase', 'Capital One', 'Discover', 'Citi', 'Bank of America', 'Wells Fargo', 'Synchrony', 'Barclays', 'US Bank', 'American Express'];
/* A believable credit report that adds up to the amount the tester said they owe. */
function foundFor(total) {
  total = Math.max(1000, Math.round(Number(total) || 0));
  const n = total <= 8000 ? 2 : total <= 20000 ? 3 : total <= 45000 ? 4 : total <= 75000 ? 5 : 6;
  const names = TPOOL.slice(); for (let i = names.length - 1; i > 0; i--) { const j = Math.floor(tRand() * (i + 1)); [names[i], names[j]] = [names[j], names[i]]; }
  const w = Array.from({ length: n }, () => 0.6 + tRand()), sw = w.reduce((a, x) => a + x, 0);
  const rows = w.map((x, i) => ({ name: names[i], kind: n >= 4 && i === n - 1 ? 'Personal loan' : 'Credit card', amt: Math.max(100, Math.round(total * x / sw / 100) * 100), found: true }));
  const diff = total - rows.reduce((a, r) => a + r.amt, 0); rows[0].amt = Math.max(100, rows[0].amt + diff);
  return rows;
}
const foundList = () => { if (!T) return FOUND; if (!S.data._found) S.data._found = foundFor(S.data.debt); return S.data._found; };
const T_KEEP = ['debt', 'state', 'first', 'last', 'phone', 'email', 'addr', 'city', 'zip', 'goal', 'why', 'after', 'commit', 'hardship', 'bills', 'b', 'term', 'offer', 'plan', 'debts', 'total', 'income', 'employ', '_found'];
const saveTest = () => { if (!T) return; try { const o = {}; T_KEEP.forEach((k) => { if (S.data[k] !== undefined) o[k] = S.data[k]; }); sessionStorage.setItem(TKEY, JSON.stringify(o)); } catch (_) {} };
/* One address per enrollment step. The address follows progress, never scrolling. Value: [index in the flow, first sub-step of that flow step]. */
const ROUTES = { 'debt-amount': [0, 'debt'], state: [1, 'state'], contact: [2, 'contact'], estimate: [3, 'first'], 'about-you': [4, 'about'], identity: [5, 'id'], accounts: [6, 'review'], situation: [7, 'hardship'], bills: [8, 'why'], options: [8, 'why'], motivation: [8, 'why'], 'after-debt': [8, 'why'], budget: [9, 'budget'], 'budget-summary': [9, 'budget'], plan: [10, 'offer'], fees: [11, 'fees'], expectations: [12, 'expect'], commitment: [12, 'expect'], 'confirm-identity': [13, 'ssn'], 'honest-part': [14, 'real'], agreement: [15, 'sign'], 'bank-and-payday': [16, 'bank'], enrolled: [17, 'welcome'] };
let curRoute = null;
function setRoute(r) { if (!T) return; saveTest(); curRoute = r; const p = '/fdr/test/' + r + '/'; if (location.pathname !== p) history[isFF() ? 'replaceState' : 'pushState']({ r }, '', p); }
const routeOf = () => location.pathname.replace(/^\/fdr\/test\//, '').replace(/\/$/, '');
const loadTest = () => { try { return JSON.parse(sessionStorage.getItem(TKEY) || 'null'); } catch (_) { return null; } };
const S = { data: {}, stageDone: [], subDone: [], auto: true, stage: 0, liv: false, gen: 0 };
const params = new URLSearchParams(location.search);
/* Notes about what is still a placeholder are for the team: they show only with ?notes=1. */
const DEV_NOTES = params.has('notes');
const T = !!window.DEX.test; /* /fdr/test: no prototype controls, no auto-play, no test hooks */
if (T || params.get('auto') === '0') S.auto = false;
/* Variant under test: ?deposit=now asks for a small first deposit during enrollment (default $1; ?amt=N, 1 to 100). The default flow is unchanged without it. */
const NOW = !T && params.get('deposit') === 'now' ? Math.min(100, Math.max(1, Math.round(Number(params.get('amt')) || 1))) : 0;

/* ---------- page shell ---------- */
document.body.className = 'dex';
document.body.innerHTML = `
<header class="top">
  <a class="brand" href="${location.pathname}" aria-label="${esc(B.name)} home"><img src="${B.logo}" alt="${esc(B.name)}"></a>
  <div class="top-r"><span class="mins" aria-live="polite"></span>
    <a class="tel" href="tel:${B.phoneHref}"><span class="ico" id="telIc"></span><span class="tel-t">${B.phone}</span></a></div>
  <div class="bar" role="progressbar" aria-label="Your progress"><i id="barFill"></i></div>
</header>
<button class="strip" id="strip" type="button" aria-label="Show your path">
  <span class="strip-l"><b id="stripPct"></b><span class="sep"> &middot; </span><b id="stripStep"></b></span>
  <span class="strip-r"><span>Your path</span><span class="ico" id="stripIc"></span></span>
</button>
<div class="shell">
  <main class="col" aria-label="Your enrollment">
    <div class="hbar" id="hBar" hidden><span class="hbar-av" id="hBarAv" aria-hidden="true"></span><span class="hbar-t"><b id="hBarT"></b><small id="hBarL"></small></span><button class="hbar-b" id="hBarBack" type="button">${HUMAN.ui.backButton}</button></div>
    <div class="stream" id="stream" tabindex="0"><div class="tail" id="tail"></div></div>
    <div class="dock"><div class="dock-in">
      <div class="sugg-row" id="sugg"></div>
      <div class="dock-row">
        <form class="ask" id="askForm" autocomplete="off"><input id="askInput" type="text" maxlength="400" placeholder="Ask a question..." aria-label="Ask a question"><button type="submit" aria-label="Send" id="sendBtn"></button></form>
      </div>
      <button class="lnk vo-human" id="humanLink" data-vo="human" type="button" hidden>Talk to a person</button>
      <p class="aiNote">AI can make mistakes. Check important info.</p>
    </div></div>
  </main>
  <aside class="road" id="road" aria-label="Your path">
    <button class="road-x" id="roadClose" type="button" aria-label="Close"><span class="ico" id="xIc"></span></button>
    <div class="road-head"><div class="road-t">Your path to a debt solution</div>
      <div class="road-pct"><b id="pct">0%</b> <span>of the way there</span></div>
      <div class="rbar"><i id="roadFill"></i></div><div class="mins"></div></div>
    <nav id="roadInner" aria-label="Stages"></nav>
  </aside>
</div>
<div class="road-back" id="roadBack"></div>
<div class="dev" id="dev"><div class="dev-menu" id="devMenu" hidden></div><button class="dev-main dev-play" id="devPlay" type="button" aria-label="Pause auto-play"><span class="ico" id="devPlayIc"></span></button><button class="dev-main dev-lbl" id="devBtn" type="button" aria-expanded="false"><span class="ico" id="devIc"></span><span>Prototype</span></button></div>
<div class="modal" id="humanModal" hidden><div class="modal-box" id="humanBox"></div></div>
`;
const put = (id, n, s, w) => { const e = document.getElementById(id); if (e) e.innerHTML = icon(n, s, w); };
put('telIc', 'phone', 18); put('stripIc', 'chevD', 20, 2.5); put('xIc', 'x', 20); put('sendBtn', 'send', 18, 2); put('devIc', 'list', 16);

const stream = $('#stream'), tail = $('#tail'), roadEl = $('#roadInner');
const mobile = window.matchMedia('(max-width: 899px)');
const cancelled = (g) => () => g !== S.gen;
const stageIdx = (id) => STAGES.findIndex((s) => s.id === id);

/* ---------- path nav ---------- */
let lastPct = 0;
function renderRoad() {
  const cur = STAGES[Math.min(S.stage, STAGES.length - 1)];
  const doneSubs = cur.subs.filter(([id]) => S.subDone.includes(id)).length;
  const frac = cur.subs.length ? doneSubs / cur.subs.length : 0;
  const all = S.stageDone.length >= STAGES.length;
  const pct = all ? 100 : Math.round(((S.stageDone.length + frac) / STAGES.length) * 100);
  tween(lastPct, pct, 700, (v) => { $('#pct').textContent = v + '%'; });
  lastPct = pct;
  $('#barFill').style.width = Math.max(4, pct) + '%';
  $('#roadFill').style.width = pct + '%';
  const label = all ? 'All steps complete' : cur.label + ': ' + doneSubs + ' of ' + cur.subs.length + (cur.subs.length===1?' step':' steps');
  $$('.mins').forEach((e) => { e.textContent = label; });
  $('#stripStep').textContent = all ? 'Done' : 'Stage ' + (S.stage + 1) + ' of ' + STAGES.length;
  $('#stripPct').textContent = pct + '%';
  roadEl.innerHTML = '<ol class="stages">' + STAGES.map((s, i) => {
    const done = S.stageDone.includes(s.id), on = i === S.stage && !done;
    const subs = on ? '<ul class="subs">' + s.subs.map(([id, l]) => `<li class="${S.subDone.includes(id) ? 'done' : ''}">${l}</li>`).join('') + '</ul>' : '';
    return `<li class="st ${done ? 'done' : ''} ${on ? 'cur' : ''}"><span class="dot">${done ? icon('check', 13, 3) : i + 1}</span><span class="stx"><b>${s.label}</b><em>${s.goal}</em>${subs}</span></li>`;
  }).join('') + '</ol>';
}
const sheet = $('#road');
$('#strip').setAttribute('aria-controls','road');
$('#strip').setAttribute('aria-expanded','false');
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet.classList.contains('open'))closeSheet()});
const openSheet = () => { sheet.classList.add('open'); $('#strip').setAttribute('aria-expanded','true'); $('#roadClose').focus(); $('#roadBack').classList.add('on'); };
const closeSheet = () => { sheet.classList.remove('open'); $('#strip').setAttribute('aria-expanded','false'); $('#strip').focus(); $('#roadBack').classList.remove('on'); };
$('#strip').addEventListener('click', openSheet); $('#roadBack').addEventListener('click', closeSheet); $('#roadClose').addEventListener('click', closeSheet);
const subDone = (id) => { if (!S.subDone.includes(id)) S.subDone.push(id); renderRoad(); };

/* ---------- scrolling ---------- */
const smooth = () => (reduced() ? 'auto' : 'smooth');
function scrollToEl(el, frac) {
  const top = Math.max(0, el.getBoundingClientRect().top - stream.getBoundingClientRect().top + stream.scrollTop - stream.clientHeight * (frac == null ? 0.14 : frac));
  stream.scrollTo({ top, behavior: smooth() });
}
// Anchor to layout positions, independent of the entry transforms.
let followFrame=0;
function stopFollow(){cancelAnimationFrame(followFrame);followFrame=0}
for(const event of ['wheel','touchstart','pointerdown','keydown'])stream.addEventListener(event,stopFollow,{passive:true});
function follow(){
 stopFollow();
 let anchor=tail.previousElementSibling;
 if(anchor?.matches('.turn:not(.folded)')&&anchor.previousElementSibling?.matches('.msg.bot'))anchor=anchor.previousElementSibling;
 if(!anchor)return;
 const from=stream.scrollTop,start=performance.now();
 function step(now){
  if(!anchor.isConnected)return;
  const target=Math.max(0,anchor.offsetTop-Math.max(68,Math.min(116,stream.clientHeight*.16)));
  const t=reduced()?1:Math.min(1,Math.max(0,(now-start)/520));
  stream.scrollTop=from+(target-from)*t*t*(3-2*t);
  if(t<1)followFrame=requestAnimationFrame(step);
 }
 followFrame=requestAnimationFrame(step);
}

/* ---------- change an earlier answer ----------
   Every answered step is kept in EDIT.log (what it asked, what was answered, the field values). "Change" rewinds the stream to the start of that step and
   replays forward: earlier asks fill themselves in, the edited step reopens with the old answer in place, and later steps fill themselves in again and move on
   by themselves, stopping only where what the step shows has changed (a new number, a new agreement) so the person decides again. With no change, the replay
   ends exactly where they were. */
const EDIT = { on: false, locked: false, log: new Map(), marks: new Map(), snaps: new Map(), fi: 0, n: 0, replay: false, target: null, seen: false };
try { const qs = new URLSearchParams(location.search); EDIT.on = !window.DEX.product && qs.get('edit') !== '0' && window.DEX.edit !== false; } catch (_) {}
if (EDIT.on) { try { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('./answer-edit.css', import.meta.url).href + '?v=fdrtest8'; document.head.append(l); } catch (_) {} }
/* strings: design studio copy.en.json / copy.es.json (Change-an-answer-v1) */
const EDS = {
  en: { change: 'Change', changeLabel: (f) => 'Change answer: ' + f, later: 'Later steps will update when you save.', save: 'Save changes', cancel: 'Cancel', saved: 'Answer saved', updatedEstimate: 'Your updated estimate', monthlyDeposit: 'Estimated monthly deposit', delta: (f, a, b) => `${f} changed from ${a} to ${b}.`, beforeSign: 'If your plan changes, you’ll need to sign again.', beforePay: 'If your payment details change, you’ll need to confirm your payments again.', beforeBoth: 'If your plan changes, you’ll need to sign again and confirm your payments.', sign: 'You’ll need to sign again.', pay: 'You’ll need to confirm your payments again.', both: 'You’ll need to sign again and confirm your payments.', noPayment: 'Saving this answer didn’t authorize a payment.', discard: 'Discard changes?', keep: 'Keep editing', discardAction: 'Discard changes' },
  es: { change: 'Cambiar', changeLabel: (f) => 'Cambiar la respuesta sobre ' + f, later: 'Los pasos siguientes se actualizarán cuando guardes los cambios.', save: 'Guardar cambios', cancel: 'Cancelar', saved: 'Respuesta guardada', updatedEstimate: 'Tu estimación actualizada', monthlyDeposit: 'Depósito mensual estimado', delta: (f, a, b) => `${f} cambió de ${a} a ${b}.`, beforeSign: 'Si cambia tu plan, tendrás que volver a firmar.', beforePay: 'Si cambian los datos de pago, tendrás que volver a confirmar tus pagos.', beforeBoth: 'Si cambia tu plan, tendrás que volver a firmar y confirmar tus pagos.', sign: 'Tendrás que volver a firmar.', pay: 'Tendrás que volver a confirmar tus pagos.', both: 'Tendrás que volver a firmar y confirmar tus pagos.', noPayment: 'Guardar esta respuesta no autorizó ningún pago.', discard: '¿Descartar los cambios?', keep: 'Seguir editando', discardAction: 'Descartar cambios' },
};
const ES = () => EDS[document.body && document.body.dataset.lang === 'es' ? 'es' : 'en'];
const needsSign = (q) => /sign|agree/i.test(q || ''), needsPay = (q) => /bank|deposit|payment|payday|paid/i.test(q || '');
const sigOf = (spec, built) => [spec.q || '', spec.sub || '', ...[].concat(built.nodes || []).map((n) => (n && n.textContent != null ? n.textContent : String(n == null ? '' : n)))].join('|').replace(/\s+/g, ' ').trim();
const isOn = (b) => b.classList.contains('on') || b.classList.contains('sel') || b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-checked') === 'true';
/* protected fields (Social Security number, date of birth, bank numbers) are never put back on screen when an answer reopens: the person types them again */
const isProtected = (e) => e.type === 'password' || /ssn|social|dob|birth|routing|acct|account|card|pin|passw/i.test((e.id || '') + ' ' + (e.name || '') + ' ' + (e.getAttribute('autocomplete') || ''));
const snapCard = (card) => ({
  f: $$('input,select,textarea', card).map((e) => (isProtected(e) ? { p: 1 } : e.type === 'checkbox' || e.type === 'radio' ? { c: e.checked } : { v: e.value })),
  o: $$('.opt,.chip', card).map(isOn),
});
function restoreSnap(card, s) {
  if (!s) return;
  $$('input,select,textarea', card).forEach((e, i) => { const x = s.f[i]; if (!x || x.p || e.type === 'hidden') return;
    if ('c' in x) { if (e.checked !== x.c) e.click(); } else if (e.value !== x.v) { e.value = x.v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); } });
  $$('.opt,.chip', card).forEach((b, i) => { if (s.o[i] && !isOn(b)) b.click(); });
}
function editFrom(key) {
  const rec = EDIT.log.get(key); if (!EDIT.on || EDIT.locked || !rec) return false;
  if (S.auto) userPause();
  EDIT.interrupt = null; EDIT.noticed = false; try { const c = S.cur && S.cur.card; if (c && c._key) EDIT.interrupt = { key: c._key, snap: snapCard(c) }; } catch (_) {}
  const fi = Number(key.split(':')[0]), sc = EDIT.snaps.get(fi), mark = EDIT.marks.get(fi);
  try { S.cur && S.cur.card && S.cur.card._cancel && S.cur.card._cancel(); } catch (_) {}
  S.gen++; S.cur = null; bumpEpoch();
  const rv = $('.review-answers', stream); if (rv) { Array.from(rv.children).filter((n) => n.tagName !== 'SUMMARY').forEach((n) => stream.insertBefore(n, rv)); rv.remove(); }
  let go = !mark;
  for (const el of Array.from(stream.children)) { if (el === tail) continue; if (el === mark) { go = true; continue; } if (go && el.matches('.turn,.msg,.stage-banner,.hand-banner')) el.remove(); }
  if (sc) { S.stage = sc.stage; S.stageDone = sc.done.slice(); S.subDone = sc.subs.slice(); S.liv = sc.liv; renderRoad(); }
  EDIT.fi_target = () => fi; EDIT.replay = true; EDIT.target = key; EDIT.seen = false; setFF(true); run(fi);
  return true;
}
window.DEX_editFrom = editFrom; window.DEX_EDIT = EDIT;
window.DEX_editRoute = (route) => { for (const [k, r] of EDIT.log) if (r.route === route) return editFrom(k); return false; };
const editBtn = (key, spec) => h('button', { type: 'button', 'data-edit': 'answer', 'aria-label': ES().changeLabel(String((spec && spec.q) || '').replace(/[?.:]+$/, '').toLowerCase() || '…'), onclick: () => editFrom(key) }, ES().change);

/* ---------- conversation primitives ---------- */
const turnEl = (cls) => { const t = h('section', { class: 'turn ' + (cls || '') }); stream.insertBefore(t, tail); return t; };
const LIV = new URL('./liv.webp', import.meta.url).href + '?v=20261219n';
const avatar = () => h('span', { class: 'mav', 'aria-hidden': 'true' }, h('img', { src: LIV, alt: '' }));
async function livSay(parts, extra) {
  const g = S.gen; const list = Array.isArray(parts) ? parts : [parts];
  const m = h('div', { class: 'msg bot' }, avatar(), h('div', { class: 'mb' }));
  const face=m.querySelector('.mav');
  face.style.visibility='hidden';
  stream.insertBefore(m, tail);
  const mb = m.querySelector('.mb');
  mb.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>';
  requestAnimationFrame(() => m.classList.add('in')); follow();
  await sleep(reduced() ? 0 : 1380);
  mb.querySelector('.dots')?.classList.add('out');
  await sleep(reduced() ? 0 : 160);
  if (g !== S.gen) return m;
  mb.innerHTML = list.map((p) => '<p>' + p + '</p>').join('');
  if(extra instanceof Node)mb.append(extra);
  face.style.visibility='';
  if(!reduced()) face.animate?.([{opacity:0},{opacity:1}], {
    duration:500, easing:'cubic-bezier(.2,.8,.24,1)'
  });
  mb.classList.add('liv-arrive');
  follow(); await sleep(reduced() ? 0 : 650 + Math.min(1250,mb.textContent.length*4));
  return m;
}
function userSay(text) {
  const m = h('div', { class: 'msg user' }, h('div', { class: 'mb' }, text));
  stream.insertBefore(m, tail); requestAnimationFrame(() => m.classList.add('in')); follow();
}
async function say(text, cls) {
  const g = S.gen; const t = turnEl('intro lead ' + (cls || ''));
  const q = h('div', { class: 'q' }, h('span', { class: 'qt' })); t.append(q);
  follow(); await typeInto(q.firstChild, text, { cancelled: cancelled(g) });
  return t;
}
const banner = (text) => { const b = h('div', { class: 'stage-banner' }, h('span', { class: 'ico', html: icon('check', 18, 3) }), text); stream.insertBefore(b, tail); requestAnimationFrame(() => b.classList.add('in')); follow(); };

/* ask(): the assistant's question, a card, wait for it to be submitted, fold it into an answer bubble.
   spec: { q, sub, lead, build(api) -> { nodes, get(), sample(), btn, secondary }, summary(values) } */
/* a superseded ask never returns, so the step that called it cannot carry on into the next ask */
const stale = () => (EDIT.on ? new Promise(() => {}) : null);
async function ask(spec) {
  const g = S.gen;
  if(window.DEX.intro){await window.DEX.intro;if (g !== S.gen) return stale()}
  const key = EDIT.fi + ':' + (EDIT.n++); const rec = EDIT.log.get(key); let mode = 'live';
  if (EDIT.on && EDIT.replay) {
    if (!rec) { if (EDIT.seen) EDIT.replay = false; mode = 'live'; }
    else if (key === EDIT.target) mode = 'edit';
    else if (!EDIT.seen) mode = 'fast';
    else { let sig = ''; try { sig = sigOf(spec, spec.build({ turn: h('div') })); } catch (_) {} mode = sig && sig === rec.sig ? 'fast' : 'stop'; }
    setFF(mode === 'fast');
  }
  if (T && spec.route) setRoute(spec.route);
  let t = null, qEl = null;
  if (spec.q) {
    if (S.liv) { await livSay(spec.q); }
    else {
      t = turnEl(spec.lead ? 'lead' : ''); qEl = h('div', { class: 'q' }, h('span', { class: 'qt' })); t.append(qEl);
      follow(); await typeInto(qEl.firstChild, spec.q, { cancelled: cancelled(g) });
      if (g !== S.gen) return stale();
      if (spec.sub) { const s = h('p', { class: 'sub' }, spec.sub); t.append(s); requestAnimationFrame(() => s.classList.add('in')); await sleep(reduced() ? 0 : 250); }
    }
  }
  if (g !== S.gen) return stale();
  if (!t) { t = turnEl(''); if(spec.q && S.liv)t.style.marginTop="0"; }
  if (T && spec.route) t.dataset.route = spec.route;
  const built = spec.build({ turn: t }); const sig = EDIT.on ? sigOf(spec, built) : '';
  const card = h('div', { class: 'card' }, built.nodes);
  if(built.playbackFields){
    card.playbackFields=built.playbackFields;
    card.playbackFields(S.auto);
  }
  let btn = null;
  if (built.btn !== null) {
    btn = h('button', { class: 'btn', type: 'button' }, built.btn || 'Continue', h('span', { class: 'ico', html: icon('chevR', 18, 2.6) }));
    card.append(btn);
  }
  if (built.after) card.append(h('div', { class: 'after' }, built.after));
  if (built.secondary) card.append(built.secondary);
  t.append(card);
  card._key = key;
  if (rec && (mode === 'edit' || mode === 'stop')) { restoreSnap(card, rec.snap); if (mode === 'stop') t.dataset.changed = '1'; }
  if (mode === 'live' && EDIT.interrupt && EDIT.interrupt.key === key) { restoreSnap(card, EDIT.interrupt.snap); EDIT.interrupt = null; }
  if (mode === 'edit') {
    /* edit in place: the answer opens with its old value, Save changes / Cancel, and a quiet line about what happens next */
    if (btn && btn.firstChild) btn.firstChild.textContent = ES().save;
    const later = [...EDIT.log.entries()].filter(([k]) => Number(k.split(':')[0]) > EDIT.fi_target());
    const sign = later.some(([, r]) => needsSign(r.q)), pay = later.some(([, r]) => needsPay(r.q));
    if (sign || pay) card.append(h('p', { 'data-edit': 'resign', class: 'edit-resign' }, sign && pay ? ES().beforeBoth : sign ? ES().beforeSign : ES().beforePay));
    card.append(h('div', { class: 'edit-actions' }, h('button', { class: 'btn line', type: 'button', 'data-edit-cancel': '', onclick: () => card._cancelEdit && card._cancelEdit() }, ES().cancel)), h('p', { class: 'edit-hint' }, ES().later));
    card.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !card._cancelEdit) return;
      e.preventDefault();
      if (JSON.stringify(snapCard(card)) === JSON.stringify(rec.snap)) { card._cancelEdit(); return; }
      if (card.querySelector('.edit-discard')) return;
      const d = h('div', { class: 'edit-discard', role: 'alertdialog', 'aria-label': ES().discard }, h('b', null, ES().discard),
        h('button', { class: 'btn', type: 'button', onclick: () => { d.remove(); card.querySelector('input,select,textarea')?.focus(); } }, ES().keep),
        h('button', { class: 'btn line', type: 'button', onclick: () => card._cancelEdit() }, ES().discardAction));
      card.append(d); d.querySelector('button').focus();
    });
    setTimeout(() => { const f = card.querySelector('input,select,textarea'); if (f && !reduced()) f.focus({ preventScroll: true }); else if (f) f.focus(); }, 60);
  }
  if (mode === 'stop' && !EDIT.noticed) {
    EDIT.noticed = true;
    const now = (($('.fig.main .v', card) || {}).textContent || '').trim(), was = (rec.fig || '').trim();
    const f = ES().monthlyDeposit, changed = now && was && now !== was;
    const sign = needsSign(spec.q) , pay = needsPay(spec.q);
    const nt = h('div', { 'data-edit': 'notice', role: 'status', tabindex: '-1', class: 'edit-notice' }, h('b', null, ES().saved),
      changed ? h('div', { class: 'edit-delta', 'aria-label': ES().delta(f, was, now) }, h('span', { 'aria-hidden': 'true' }, f + ': ' + was + ' → ' + now)) : null,
      (sign || pay) ? h('p', { 'data-edit': 'resign', class: 'edit-resign' }, (sign && pay ? ES().both : sign ? ES().sign : ES().pay) + ' ' + ES().noPayment) : null);
    t.insertBefore(nt, card); setTimeout(() => { try { nt.focus({ preventScroll: true }); } catch (_) {} }, 80);
  } else if (mode === 'stop' && (needsSign(spec.q) || needsPay(spec.q))) {
    const sign = needsSign(spec.q), pay = needsPay(spec.q);
    t.insertBefore(h('p', { 'data-edit': 'resign', class: 'edit-resign' }, (sign && pay ? ES().both : sign ? ES().sign : ES().pay) + ' ' + ES().noPayment), card);
  }
  /* a gated button looks disabled until its requirement is met (it still answers a click with a nudge) */
  if (btn && built.ready) {
    const sync = () => { const ok = !!built.ready(); btn.classList.toggle('is-off', !ok); btn.setAttribute('aria-disabled', String(!ok)); };
    card._sync = sync; ['input', 'change', 'click', 'keyup'].forEach((ev) => card.addEventListener(ev, () => setTimeout(sync, 0))); sync();
  }
  requestAnimationFrame(() => card.classList.add('in'));
  if(!window.DEX.product)await sleep(reduced() ? 0 : 200); if(!spec.q)follow();
  if (g !== S.gen) return stale();
  const result = mode === 'fast' ? rec.result : await new Promise((resolve) => {
    const go = () => { if(card.inert)return; const v = built.get ? built.get() : {}; if (v === null) { card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); return; } resolve(v); };
    if (btn) btn.addEventListener('click', go);
    built.submit = go; card._submit = go; card._sample = built.sample; card._cancel = () => resolve(null); if (mode === 'edit') card._cancelEdit = () => resolve(rec.result);
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); go(); } });
    S.cur = { card, btn, built, g };
    autoRun(card, btn, built, g);
  });
  if (g !== S.gen || result === null) return stale();
  S.cur=null;if(window.DEX.product)card.inert=true;
  if (EDIT.on && mode !== 'fast') { EDIT.log.set(key, { sig, result, snap: snapCard(card), route: spec.route, q: spec.q || '', fig: (($('.fig.main .v', card) || {}).textContent || '').trim() }); if (mode === 'edit') { EDIT.seen = true; setFF(true); } }
  const text = spec.summary ? spec.summary(result) : '';
  /* the step shows as completed first, then folds into the answer in place (the same element keeps scrolling up, nothing is removed and re-added) */
  if(built.beforeFold)await built.beforeFold();
  if (g !== S.gen) return stale();
  card.classList.add('done-ok'); await sleep(reduced() ? 0 : 420); if (g !== S.gen) return stale();
  card.style.maxHeight = card.scrollHeight + 'px'; void card.offsetWidth; card.classList.add('out');
  t.classList.add('answered');
  if (text) {
    if (S.liv) { t.classList.add('folded'); const um = h('div', { class: 'msg user' }, h('div', { class: 'mb' }, text)); t.append(um); requestAnimationFrame(() => um.classList.add('in')); follow(); if (EDIT.on && !EDIT.locked) um.querySelector('.mb').append(editBtn(key, spec)); }
    else { const a = h('div', { class: 'ans', 'data-q': String(spec.q || '').replace(/[?.:]+$/, '') }, h('div', { class: 'bubble' }, text)); if (EDIT.on && !EDIT.locked) a.append(editBtn(key, spec)); t.append(a); requestAnimationFrame(() => a.classList.add('in')); }
  } else if (S.liv) { /* silent card */ }
  await sleep(reduced() ? 0 : 520);
  card.remove();
  return result;
}
/* auto-play: fills a card the way a person would, then presses its button */
let runID=0;
async function autoRun(card, btn, built, g) {
  if (!S.auto || !built.sample) return;
  const id=++runID;
  if(window.DEX.intro)await window.DEX.intro;
  const live=()=>id===runID && S.auto && g===S.gen && S.cur?.card===card && card.isConnected;
  await sleep(1550);
  if(!live())return;
  if(!built.sampled){
    const stopped=Symbol();
    const wait=async ms=>{await sleep(ms);if(!live())throw stopped};
    wait.show=async(el,ms=1050)=>{
      stopFollow();
      if(!await preview(el,live,ms)){
        if(live())userPause();
        throw stopped;
      }
      if(el.matches&&!el.matches('button,a,[role=button]')){await cursorMove(el,live);if(!live())throw stopped}
    };
    try { await built.sample(wait); } catch(error) { if(error===stopped)return; throw error; }
    if(!live())return;
    built.sampled=true;
  }
  if(card._sync)card._sync();
  stopFollow();
  if(btn&&!await preview(btn,live)){if(live())userPause();return}
  if(!live())return;
  if(btn){await cursorTo(btn,live);if(!live())return;cursorRing();tapFx(btn);await sleep(reduced()?0:410);if(!live())return}
  (btn || { click: built.submit }).click();
}

/* ---------- form builders ---------- */
function fld(id, label, o) {
  const opts = o || {};
  const inp = h('input', { class: 'inp', id: 'f_' + id, type: opts.type || 'text', placeholder: opts.ph || '', autocomplete: opts.ac || 'off', inputmode: opts.mode || null, maxlength: opts.max || null });
  if (opts.fmt) inp.addEventListener('input', () => { inp.value = opts.fmt(inp.value); });
  const err = h('div', { class: 'err' });
  const wrap = h('div', { class: 'field' }, h('label', { for: 'f_' + id }, label), opts.money ? h('div', { class: 'money-wrap' + (opts.mo ? ' mo' : '') }, inp) : inp, err, opts.help ? h('p', { class: 'help' }, opts.help) : null);
  inp.addEventListener('input', () => { wrap.classList.remove('bad'); err.textContent = ''; });
  return { wrap, inp, err, bad(msg) { wrap.classList.add('bad'); err.textContent = msg; } };
}
const fmtPhone = (s) => { const d = s.replace(/\D/g, '').slice(0, 10); return d.length > 6 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : d.length > 3 ? `(${d.slice(0, 3)}) ${d.slice(3)}` : d; };
const fmtDob = (s) => { const d = s.replace(/\D/g, '').slice(0, 8); return d.length > 4 ? `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}` : d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; };
const fmtMoney = (s) => { const d = s.replace(/[^0-9]/g, '').slice(0, 7); return d ? Number(d).toLocaleString('en-US') : ''; };
function stateSelect(id, label) {
  const sel = h('select', { class: 'inp sel', id: 'f_' + id, autocomplete: 'address-level1' }, h('option', { value: '' }, 'Select'), STATES.map((s) => h('option', { value: s }, s)));
  const err = h('div', { class: 'err' });
  const wrap = h('div', { class: 'field' }, h('label', { for: 'f_' + id }, label), h('div', { class: 'sel-wrap' }, sel, h('span', { class: 'ico', html: icon('chevD', 18, 2) })), err);
  sel.addEventListener('change', () => { wrap.classList.remove('bad'); err.textContent = ''; });
  return { wrap, inp: sel, err, bad(msg) { wrap.classList.add('bad'); err.textContent = msg; } };
}
const typeSample = async (wait, f, text) => {
  const display=f.display?.isConnected?f.display:f.inp;
  await wait.show(display,100);
  // Real focus can open password manager suggestions or the mobile keyboard.
  display.classList.add('sample-writing');
  try {
  if (f.inp.tagName === 'SELECT') { f.inp.value = text; f.inp.dispatchEvent(new Event('change', { bubbles: true })); await wait(reduced() ? 0 : 350); return; }
  f.inp.value = '';
  for (const ch of String(text)) { f.inp.value += ch; f.inp.dispatchEvent(new Event('input', { bubbles: true })); await wait(reduced() ? 0 : 38); }
  } finally { display.classList.remove("sample-writing"); }
};
const emailOk = (v) => /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v);
const consentBlock = (...paras) => h('div', { class: 'consent' }, paras.map((p) => h('p', null, p)));

/* ---- free-form questions: friction on purpose. The assistant reads the answer, files it under a category, and answers with validation.
   In this prototype the "reading" is a keyword pass; in the product it is a model call (see spec). ---- */
const FF = {
  hardship: [
    [/passed away|death|died|funeral|widow|lost (my|her|his) (husband|wife|mom|dad|partner|mother|father)/i, 'Loss of a family member', 'Losing someone you love is hard enough without the money worries that follow.'],
    [/divorc|separat|break ?up|split up/i, 'Divorce or separation', 'A divorce or separation turns life, and the budget, upside down all at once.'],
    [/disab|can.?t work|cannot work|unable to work|chronic/i, 'Disability or inability to work', 'Not being able to work the way you used to is a heavy thing to carry.'],
    [/medic|hospital|surgery|cancer|illness|\bsick|injur|accident|doctor|treatment|diagnos|health/i, 'Medical bills or illness', 'Health problems are stressful enough without the bills that come with them.'],
    [/\bjob\b|laid off|layoff|fired|let go|hours|unemploy|furlough|income|pay cut|commission|business|shifts/i, 'Job loss or lower income', 'Losing income is one of the hardest things to plan around.'],
    [/repair|roof|furnace|transmission|legal|lawsuit|moving|unexpected|emergency|flood|storm|fire\b|tuition/i, 'A large unexpected expense', 'An expense nobody planned for can undo years of careful budgeting.'],
  ],
  why: [
    [/stress|anxi|sleep|worry|worried|panic|overwhelm|peace|calm/i, 'Peace of mind', 'Peace of mind is worth a lot. Getting your nights back is a real goal.'],
    [/kids|children|family|daughter|son\b|wife|husband|spouse|parents/i, 'My family', 'Doing this for the people you love is a strong reason to keep going.'],
    [/free|freedom|breathe|burden|weight|trapped|stuck/i, 'Freedom', 'That feeling of being free of it is what we are going to work toward together.'],
    [/future|retire|secure|stability|safe|savings|ahead/i, 'Security', 'Building something stable for the future is exactly what this is for.'],
    [/proud|myself|control|dignity|confidence|respect/i, 'Taking control', 'Taking control back is powerful, and it starts with deciding to.'],
  ],
  after: [
    [/home|house|mortgage|down payment/i, 'Buy a home', 'A home of your own is a wonderful thing to work toward.'],
    [/vacation|trip|travel|beach|europe|disney|cruise|visit|hawaii/i, 'Travel', 'You will have earned that trip.'],
    [/college|school|tuition|education|kids|children|daughter|son\b/i, 'Education for my kids', 'Helping your kids get ahead is a great reason to get yourself free first.'],
    [/retire/i, 'Retirement', 'Starting on retirement is one of the best things a person can do for the future.'],
    [/business|startup|own boss|my own company/i, 'Start a business', 'Being free of debt is how a lot of businesses get started.'],
    [/\bcar\b|truck|vehicle/i, 'A new car', 'A car you chose, on your terms, will feel very different.'],
    [/save|savings|emergency fund|invest/i, 'Build savings', 'Having a cushion changes how every month feels.'],
  ],
  commit: [
    [/eating out|dining|restaurant|takeout|coffee|subscription|shopping|splurge|going out|entertainment|streaming|amazon/i, 'Everyday spending', 'Small things add up fast, and cutting them is one of the most powerful things you can do.'],
    [/time|hours|evenings|weekend|side|gig|second job|overtime|extra work|sleep/i, 'Time and extra income', 'Giving up your time is a real sacrifice, and it moves things faster than almost anything.'],
    [/credit card|new credit|borrow|loans?\b|financing/i, 'New credit', 'Staying away from new credit is the hardest and most important habit to build.'],
    [/instant|gratification|wants|lifestyle|upgrade|phone|new things|treat|impulse/i, 'Instant gratification', 'Waiting for what you want is a muscle. You are about to build it.'],
  ],
};
const FF_MANY = { hardship: 'More than one thing hit at once, and that stacks up fast.', why: 'Those are good reasons, and now they are on the record.', after: 'That is a lot to look forward to.', commit: 'Those are real commitments, and they count.' };
const FF_DEFAULT = { hardship: ['Other circumstances', 'Every situation is different, and yours matters.'], why: ['A change for the better', 'That is a good reason, and now it is on the record.'], after: ['A fresh start', 'A fresh start is a good place to aim.'], commit: ['A personal commitment', 'That is a real commitment, and it counts.'] };
function classify(kind, text) {
  const t = String(text || '').trim();
  if (kind === 'hardship' && (/^\s*(nothing|none|no reason|n\/?a|nope|idk|not really|nothing happened|nothing really|nothing at all)\b/i.test(t) || /nothing (really )?(happened|changed)/i.test(t))) return { escape: true };
  /* Name a cause only when the words point to one. Several at once are all kept (the specialist sees them) and the reply stays general. */
  const hits = FF[kind].filter(([re]) => re.test(t));
  const [cat, line] = hits.length === 1 ? [hits[0][1], hits[0][2]] : hits.length > 1 ? [hits.map((x) => x[1]).join(' and '), FF_MANY[kind]] : FF_DEFAULT[kind];
  return { cat, line, thin: t.length < 25 };
}
const quote1 = (t) => { const s = String(t).trim().replace(/\s+/g, ' '), f = s.split(/(?<=[.!?])\s/)[0]; return f.length > 100 ? f.slice(0, 97).replace(/\s+\S*$/, '') + '…' : f; };
const longQ = (o) => ({
  summary: (v) => v.text,
  build: () => {
    const ta = h('textarea', { class: 'inp ta', rows: '5', placeholder: o.ph, 'aria-label': o.label });
    return { nodes: [ta, h('div', { class: 'ta-h' }, 'Take your time. A few sentences is perfect, and there are no wrong answers.')], btn: 'Continue',
      ready: () => ta.value.trim().length >= 3, get: () => { const t = ta.value.trim(); return t.length >= 3 ? { text: t } : null; },
      sample: async (wait) => { await wait.show(ta,120); ta.classList.add('sample-writing'); try { for (const ch of o.sample.slice(o.sample.startsWith(ta.value)?ta.value.length:0)) { ta.value += ch; ta.dispatchEvent(new Event('input', { bubbles: true })); await wait(reduced() ? 0 : 20); } await wait(reduced() ? 0 : 500); } finally { ta.classList.remove('sample-writing'); } } };
  },
});
/* asks a free-form question; a very short answer gets one gentle nudge to say more */
async function freeform(kind, o) {
  let nudged = false;
  for (;;) {
    const v = await ask({ ...longQ(o), route: o.route }); if (!v) return null;
    const c = classify(kind, v.text);
    if (c.thin && !c.escape && !nudged) { nudged = true; await livSay([`Could you say a little more, ${esc(firstName())}? Even a sentence or two helps me understand.`]); continue; }
    return { text: v.text, ...c };
  }
}


/* ---------- budget fit: the plan never goes on to signing while the deposit is more than what is left each month ---------- */
const fitCtx = () => ({ brand: B });
const fitNow = () => { const b = D().b ? M.budget(D().b) : null, off = D().offer; return b && off ? FEES.fit(b.left, off.monthly) : { state: 'pending', gap: 0 }; };
function reviewBudget() {
  userPause();
  const e = [...EDIT.log.entries()].find(([, r]) => /monthly budget/i.test(String(r.q)));
  if (e && EDIT.on && !EDIT.locked) { editFrom(e[0]); return; }
  const fi = flow.findIndex((x) => x.stage === 'budget'); if (fi < 0) return;
  const idx = stageIdx('budget'); S.gen++; S.cur = null; bumpEpoch(); S.stageDone = STAGES.slice(0, idx).map((s) => s.id); S.subDone = [];
  for (const id of STAGES.flatMap((s) => s.subs.map(([x]) => x))) { if (id === 'budget') break; S.subDone.push(id); }
  S.stage = idx; S.liv = true; renderRoad(); run(fi);
}
const talkAboutBudget = () => { userPause(); startHandoff({ channel: 'chat', about: 'your monthly budget', resume: 'your plan' }); };
/* A failed, stale or missing check can never unlock signing or setup: this holds on every path (back, resume, autoplay, deep link). */
async function needFit() {
  const f = fitNow(); if (f.state === 'fits') return;
  S.liv = true; userPause();
  await ask({ route: 'plan',
    summary: () => '',
    build: () => ({ nodes: [FEES.gapNodes(f, fitCtx()), FEES.gapActions({ ...fitCtx(), onReview: reviewBudget, onSpecialist: talkAboutBudget })], btn: null, get: () => null }),
  });
}

/* ================= STEPS ================= */
const flow = [];
const step = (stage, fn) => flow.push({ stage, fn });
const D = () => S.data;
const firstName = () => D().first || 'there';
const debtTotal = () => (D().debts ? D().debts.reduce((a, d) => a + M.num(d.amt), 0) : D().debt || 25000);

/* ---- Stage 1: get started ---- */
step('start', async () => {
  await ask({ route: 'debt-amount',
    q: 'About how much unsecured debt do you have?',
    sub: 'Add up credit cards, personal loans, store cards and medical bills. Leave out your mortgage and car loan. A rough number is fine.',
    summary: (v) => money(v.debt),
    build: () => {
      const min = B.minDebt, max = 100000;
      const val = h('div', { class: 'sval' }), range = h('input', { type: 'range', min, max, step: 500, value: D().debt || 25000, 'aria-label': 'Total unsecured debt' });
      const paint = () => { const v = Number(range.value); val.textContent = money(v) + (v >= max ? '+' : ''); range.style.setProperty('--p', ((v - min) / (max - min)) * 100 + '%'); };
      range.addEventListener('input', paint); paint();
      return {
        nodes: [h('div', { class: 'slider' }, h('div', { class: 'flabel' }, 'Total unsecured debt'), val, range, h('div', { class: 'smm' }, h('span', null, money(min)), h('span', null, '$100K+'))),
          h('div', { class: 'soft' }, `Programs generally start at ${money(min)} in unsecured debt. Larger balances are welcome.`)],
        btn: 'Continue', get: () => ({ debt: Number(range.value) }),
        sample: async (wait) => { const to = SAMPLE.debt; const from = Number(range.value); const n = 14; for (let i = 1; i <= n; i++) { range.value = Math.round((from + ((to - from) * i) / n) / 500) * 500; paint(); await wait(reduced() ? 0 : 40); } },
      };
    },
  }).then((v) => { if (v) Object.assign(D(), v); });
  subDone('debt');
});
step('start', async () => {
  const v = await ask({ route: 'state',
    q: 'Where do you live?', sub: 'Programs and consumer rules vary by state.', summary: (v) => v.state,
    build: () => { const f = stateSelect('state', 'State');
      return { nodes: [f.wrap], btn: 'Continue', ready: () => !!f.inp.value, get: () => { if (!f.inp.value) { f.bad('Please choose your state'); return null; } return { state: f.inp.value }; }, sample: (wait) => typeSample(wait, f, SAMPLE.state) }; },
  });
  if (!v) return; Object.assign(D(), v);
  if (v.state === 'NJ') { await stopCard('state'); return 'stop'; }
  subDone('state');
});
step('start', async () => {
  const v = await ask({ route: 'contact',
    q: 'Your basic info', sub: 'Checking your options will not affect your credit score.', summary: (v) => v.first + ' ' + v.last + ' · ' + v.phone,
    build: () => {
      const f1 = fld('first', 'First name', { ac: 'given-name' }), f2 = fld('last', 'Last name', { ac: 'family-name' });
      const f3 = fld('phone', 'Mobile phone', { type: 'tel', ac: 'tel', ph: '(___) ___-____', fmt: fmtPhone, mode: 'tel' }), f4 = fld('email', 'Email address', { type: 'email', ac: 'email', ph: 'example@email.com' });
      // Keep contact inputs out of the live DOM during the demo. Their detached
      // values still use the same formatters and validation as manual entry.
      const contacts=[f1,f2,f3,f4];
      for(const f of contacts){
        f.display=h('div',{class:'inp demo-contact','data-contact':f.inp.id});
        f.inp.addEventListener('input',()=>{f.display.textContent=f.inp.value});
      }
      function playbackFields(playing){
        for(const f of contacts){
          if(playing){
            f.display.textContent="";
            f.inp.replaceWith(f.display);
          }else if(f.display.isConnected){
            f.display.replaceWith(f.inp);
          }
        }
      }
      const smsOk = h('input', { type: 'checkbox', id: 'smsok' }), callOk = h('input', { type: 'checkbox', id: 'callok' });
      return {
        playbackFields,
        nodes: [h('div', { class: 'row2' }, f1.wrap, f2.wrap), f3.wrap, f4.wrap,
          h('div', { class: 'soft' }, h('b', null, 'No upfront fees. '), 'You pay nothing to see your estimate or to talk to us.'),
          h('label', { class: 'check' }, smsOk, h('span', null, L.sms)), h('label', { class: 'check' }, callOk, h('span', null, L.calls)),
          consentBlock('By clicking “See my estimate” you agree to the Terms of Use and Privacy Policy. Consent to texts and calls is optional and is not a condition of purchase. If you choose not to consent, you may call us to continue your inquiry.')],
        btn: 'See my estimate',
        get: () => { let ok = true;
          if (!f1.inp.value.trim()) { f1.bad('Required'); ok = false; } if (!f2.inp.value.trim()) { f2.bad('Required'); ok = false; }
          if (f3.inp.value.replace(/\D/g, '').length !== 10) { f3.bad('Enter a 10-digit phone number'); ok = false; }
          if (!emailOk(f4.inp.value)) { f4.bad('Enter a valid email address'); ok = false; }
          return ok ? { first: f1.inp.value.trim(), last: f2.inp.value.trim(), phone: f3.inp.value, email: f4.inp.value.trim(), sms: smsOk.checked, calls: callOk.checked } : null; },
        sample: async (wait) => { await typeSample(wait, f1, SAMPLE.first); await typeSample(wait, f2, SAMPLE.last); await typeSample(wait, f3, SAMPLE.phone); await typeSample(wait, f4, SAMPLE.email); await wait.show(smsOk); smsOk.checked = true; await wait.show(callOk); callOk.checked = true; },
      };
    },
  });
  if (!v) return; Object.assign(D(), v); subDone('contact');
});
/* Preview (ChatGPT first look): at the estimate, earlier answers fold into one "Review your answers" control. The same nodes are moved, so edits and history stay intact. */
function collapseAnswers() {
  if ($('.review-answers', stream)) return;
  const earlier = $$('.turn, .msg, .stage-banner', stream);
  if (!earlier.length) return;
  const d = h('details', { class: 'review-answers' }, h('summary', null, 'Review your answers'));
  stream.insertBefore(d, earlier[0]);
  earlier.forEach((n) => d.append(n));
}
step('start', async () => {
  /* the first look: the estimate the current flow promises and never shows */
  collapseAnswers();
  const bp = M.ballpark(D().debt);
  await ask({ route: 'estimate',
    q: `Here's a first look, ${firstName()}.`, lead: false, sub: `A rough range for about ${money(D().debt)} of debt, before we check anything. We'll sharpen it in the next few steps.`,
    build: () => ({
      nodes: [h('div', { class: 'fig main' }, h('div', { class: 'k' }, 'Estimated monthly deposit'), h('div', { class: 'v hl' }, money(bp.monthly[0]) + ' to ' + money(bp.monthly[1]), h('small', null, ' /month'))),
        h('div', { class: 'figrows' }, h('div', { class: 'frow' }, h('span', null, 'Estimated time to be debt free'), h('b', null, bp.months[0] + ' to ' + bp.months[1] + ' months')),
          h('div', { class: 'frow' }, h('span', null, 'Estimated total, fees included'), h('b', null, 'about ' + money(bp.total)))),
        h('div', { class: 'soft' }, h('b', null, 'This is a plan, not a loan. '), 'Instead of borrowing more, we negotiate with your creditors to settle for less than you owe, and you make one monthly deposit sized to your budget.'),
        h('div', { class: 'mint' }, h('b', null, 'What this means for your credit. '), 'Checking your options is a soft check and will not affect your score. Settling debts for less than you owe will likely lower your credit score for a while, and creditors may contact you or take collection action during the program. We will go through this before you decide anything.'),
        h('p', { class: 'legal' }, L.estimate[1])],
      btn: 'Continue to refine my estimate', get: () => ({}), sample: async (wait) => {},
      secondary: h('div', { style: { textAlign: 'center', marginTop: '12px' } }, h('button', { class: 'lnk', type: 'button', onclick: () => openHuman({ loan: true }) }, 'I was hoping for a loan')),
    }),
  });
  subDone('first');
});

async function stopCard(kind) {
  const t = turnEl('');
  t.append(h('div', { class: 'card in' },
    h('h3', { style: { margin: '0 0 8px' } }, "We can't enroll you online just yet"),
    h('p', { class: 'sub in', style: { margin: 0 } }, `${B.name}'s program isn't available in every state, and we aren't able to enroll residents of ${D().state} in this flow. You can still talk with a person about other options.`),
    h('button', { class: 'btn', type: 'button', style: { marginTop: '20px' }, onclick: openHuman }, 'Talk to a person')));
  follow();
}

/* ---- Stage 2: verify you ---- */
step('verify', async () => {
  const v = await ask({ route: 'about-you',
    q: 'Next, a few details so we can find your accounts', sub: 'We use these to look up your debts from a soft credit check, which does not affect your score.',
    summary: (v) => v.addr + ', ' + v.city + ' ' + D().state + ' ' + v.zip,
    build: () => {
      const a = fld('addr', 'Street address', { ac: 'street-address' }), c = fld('city', 'City', { ac: 'address-level2' }), z = fld('zip', 'ZIP code', { ac: 'postal-code', mode: 'numeric', max: 5, fmt: (s) => s.replace(/\D/g, '') }), d = fld('dob', 'Date of birth', { ph: 'MM/DD/YYYY', fmt: fmtDob, mode: 'numeric', ac: 'bday' });
      return {
        nodes: [a.wrap, h('div', { class: 'row2' }, c.wrap, z.wrap), h('div', { class: 'help', style: { margin: 0 } }, 'State: ' + D().state), d.wrap, h('div', { class: 'mint secure' }, h('span', { class: 'ico', html: icon('lock', 18) }), 'We keep your personal information secure.'), consentBlock(L.creditAuth)],
        btn: 'Check my credit (no score impact)',
        get: () => { let ok = true; if (!a.inp.value.trim()) { a.bad('Required'); ok = false; } if (!c.inp.value.trim()) { c.bad('Required'); ok = false; }
          if (z.inp.value.length !== 5) { z.bad('5 digits'); ok = false; }
          const m = d.inp.value.match(/^(\d\d)\/(\d\d)\/(\d{4})$/); const yr = m && Number(m[3]);
          if (!m || Number(m[1]) < 1 || Number(m[1]) > 12 || Number(m[2]) < 1 || Number(m[2]) > 31 || yr < 1900 || yr > new Date().getFullYear() - 18) { d.bad('Enter a date like 03/14/1984. You must be 18 or older.'); ok = false; }
          return ok ? { addr: a.inp.value.trim(), city: c.inp.value.trim(), zip: z.inp.value, dob: d.inp.value } : null; },
        sample: async (wait) => { await typeSample(wait, a, SAMPLE.addr); await typeSample(wait, c, SAMPLE.city); await typeSample(wait, z, SAMPLE.zip); await typeSample(wait, d, SAMPLE.dob); },
      };
    },
  });
  if (!v) return; Object.assign(D(), v); subDone('about');
  await experianCheck();
});
step('verify', async () => {
  const QS = [
    ['Which of these streets have you lived on?', ['Oakmont Lane', 'Harbor View Rd', 'Pinecrest Way', 'Mill Street', 'None of the above']],
    ['Which of these lenders holds an account in your name?', ['Summit Credit Union', 'Lakeshore Bank', 'Prairie Federal', 'Redwood Financial', 'None of the above']],
    ['Which of these cars have you owned or leased?', ['2009 Honda Civic', '2014 Ford Escape', '2017 Toyota Tacoma', '2020 Kia Soul', 'None of the above']],
  ];
  const v = await ask({ route: 'identity',
    q: 'Quick identity check', sub: 'We confirm it is really you before going any further. This keeps your information safe.',
    summary: (v) => (v.device ? 'Verified through your device' : v.skipped ? 'Verify me later' : 'Identity questions answered'),
    build: () => {
      const picked = [null, null, null]; const groups = QS.map(([q, opts], qi) => {
        const btns = opts.map((o) => h('button', { type: 'button', class: 'opt', onclick: () => { picked[qi] = o; btns.forEach((b) => b.classList.toggle('on', b === btn(o))); } }, o));
        const btn = (o) => btns[opts.indexOf(o)];
        return h('div', null, h('div', { class: 'flabel', style: { color: 'var(--ink)', fontWeight: 600, fontSize: '15px' } }, q), h('div', { class: 'choice' }, btns));
      });
      let skipped = false, self = null, mode = 'q', devDone = false, devRun = 0;
      const skip = h('button', { type: 'button', class: 'lnk', onclick: () => { skipped = true; self.submit(); } }, "I'm not sure. Let a specialist verify me later");
      const skipWrap = h('div', { style: { textAlign: 'center', marginTop: '14px' } }, skip);
      const qWrap = h('div', { class: 'idq', style: { display: 'grid', gap: '16px' } }, h('div', { class: 'help', style: { margin: 0 } }, 'Three questions from your credit file. Choose “None of the above” if nothing fits.'), ...groups);
      const ring = h('div', { class: 'idv-ring' }, h('span', { class: 'idv-spin' }), h('span', { class: 'idv-ck', 'aria-hidden': 'true', html: '<svg viewBox="0 0 52 52"><circle class="idv-c" cx="26" cy="26" r="24"/><path class="idv-p" d="M15 27l8 8 15-17"/></svg>' }));
      const devTitle = h('div', { class: 'idv-t' }, 'Checking your device…'), devSub = h('div', { class: 'idv-s' }, 'We are confirming that this phone belongs to you.');
      const devWrap = h('div', { class: 'idv', hidden: true, 'aria-live': 'polite' }, ring, devTitle, devSub);
      const syncCard = () => { const c = seg.closest('.card'); if (c && c._sync) c._sync(); };
      const runDev = async () => {
        const my = ++devRun; devDone = false; ring.classList.remove('ok'); devTitle.textContent = 'Checking your device…'; devSub.textContent = 'We are confirming that this phone belongs to you.'; syncCard();
        await sleep(reduced() ? 0 : 1400); if (my !== devRun || mode !== 'd') return;
        ring.classList.add('ok'); devTitle.textContent = 'We’ve verified your identity'; devSub.textContent = 'Confirmed through your device. No questions needed.'; devDone = true; syncCard();
      };
      const setMode = (m) => {
        mode = m; qWrap.hidden = m !== 'q'; skipWrap.hidden = m !== 'q'; devWrap.hidden = m !== 'd'; devRun++;
        segB.forEach((x) => x.classList.toggle('on', x.dataset.m === m));
        const c = seg.closest('.card'), b = c && c.querySelector('.btns .btn, .btn'); if (b) b.firstChild.textContent = m === 'q' ? 'Verify me' : 'Continue';
        if (m === 'd') runDev(); else syncCard();
      };
      const segB = [['q', 'Three questions'], ['d', 'Verified by device']].map(([m, l]) => h('button', { type: 'button', 'data-m': m, class: m === 'q' ? 'on' : '', onclick: () => setMode(m) }, l));
      const seg = h('div', { class: 'seg idseg', role: 'group', 'aria-label': 'Identity verification method' }, segB);
      return self = {
        nodes: [h('div', null, h('div', { class: 'flabel' }, 'Verification method'), seg), qWrap, devWrap],
        btn: 'Verify me',
        secondary: skipWrap,
        ready: () => (mode === 'd' ? devDone : skipped || picked.every((p) => p)),
        get: () => { if (mode === 'd') return devDone ? { idDone: true, device: true } : null; if (!skipped && picked.some((p) => !p)) return null; return { idDone: true, skipped }; },
        sample: async (wait) => { if (mode === 'd') { for (let i = 0; i < 60 && !devDone; i++) await wait(100); await wait(reduced() ? 0 : 2200); return; } const all = $$('.card .idq .choice'); for (const c of all) { const b = c.lastElementChild; await wait(reduced() ? 0 : 450); await wait.show(b); b.click(); } },
      };
    },
  });
  if (!v) return; D().idDevice = !!v.device; subDone('id');
  await working([v.device ? 'Confirming your device' : 'Matching your answers', 'Pulling your accounts from your credit report']);
});

async function experianCheck(){
  const generation=S.gen;
  const turn=turnEl('');
  const dot=h('span',{class:'dot','aria-hidden':'true'});
  const label=h('strong',null,'Checking credit');
  const row=h('div',{class:'wr on'},dot,label);
  const note=h('div',{class:'help',style:{margin:'0'}},'Connecting to Experian…');
  // Experian_logo.svg from Wikimedia Commons, embedded to keep this step offline.
  const logo=h('img',{alt:'Experian',width:112,height:37,src:'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+CjwhLS0gQ3JlYXRlZCB3aXRoIElua3NjYXBlIChodHRwOi8vd3d3Lmlua3NjYXBlLm9yZy8pIC0tPgoKPHN2ZwogICB4bWxuczpkYz0iaHR0cDovL3B1cmwub3JnL2RjL2VsZW1lbnRzLzEuMS8iCiAgIHhtbG5zOmNjPSJodHRwOi8vY3JlYXRpdmVjb21tb25zLm9yZy9ucyMiCiAgIHhtbG5zOnJkZj0iaHR0cDovL3d3dy53My5vcmcvMTk5OS8wMi8yMi1yZGYtc3ludGF4LW5zIyIKICAgeG1sbnM6c3ZnPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogICB4bWxuczpzb2RpcG9kaT0iaHR0cDovL3NvZGlwb2RpLnNvdXJjZWZvcmdlLm5ldC9EVEQvc29kaXBvZGktMC5kdGQiCiAgIHhtbG5zOmlua3NjYXBlPSJodHRwOi8vd3d3Lmlua3NjYXBlLm9yZy9uYW1lc3BhY2VzL2lua3NjYXBlIgogICB3aWR0aD0iNzkuODQ1ODRtbSIKICAgaGVpZ2h0PSIyNi41MDU4MzFtbSIKICAgdmlld0JveD0iMCAwIDc5Ljg0NTg0IDI2LjUwNTgzMSIKICAgdmVyc2lvbj0iMS4xIgogICBpZD0ic3ZnOCIKICAgaW5rc2NhcGU6dmVyc2lvbj0iMC45Mi4wIHIxNTI5OSIKICAgc29kaXBvZGk6ZG9jbmFtZT0iZXhwZXJpYW4uc3ZnIj4KICA8ZGVmcwogICAgIGlkPSJkZWZzMiIgLz4KICA8c29kaXBvZGk6bmFtZWR2aWV3CiAgICAgaWQ9ImJhc2UiCiAgICAgcGFnZWNvbG9yPSIjZmZmZmZmIgogICAgIGJvcmRlcmNvbG9yPSIjNjY2NjY2IgogICAgIGJvcmRlcm9wYWNpdHk9IjEuMCIKICAgICBpbmtzY2FwZTpwYWdlb3BhY2l0eT0iMC4wIgogICAgIGlua3NjYXBlOnBhZ2VzaGFkb3c9IjIiCiAgICAgaW5rc2NhcGU6em9vbT0iMy4wMTAwNjciCiAgICAgaW5rc2NhcGU6Y3g9IjE0OS4wMDAwMSIKICAgICBpbmtzY2FwZTpjeT0iNDguMTk5OTk0IgogICAgIGlua3NjYXBlOmRvY3VtZW50LXVuaXRzPSJtbSIKICAgICBpbmtzY2FwZTpjdXJyZW50LWxheWVyPSJsYXllcjEiCiAgICAgc2hvd2dyaWQ9ImZhbHNlIgogICAgIGZpdC1tYXJnaW4tdG9wPSIwIgogICAgIGZpdC1tYXJnaW4tbGVmdD0iMCIKICAgICBmaXQtbWFyZ2luLXJpZ2h0PSIwIgogICAgIGZpdC1tYXJnaW4tYm90dG9tPSIwIgogICAgIHVuaXRzPSJtbSIKICAgICBpbmtzY2FwZTp3aW5kb3ctd2lkdGg9IjEyODAiCiAgICAgaW5rc2NhcGU6d2luZG93LWhlaWdodD0iNzQ0IgogICAgIGlua3NjYXBlOndpbmRvdy14PSItNCIKICAgICBpbmtzY2FwZTp3aW5kb3cteT0iLTQiCiAgICAgaW5rc2NhcGU6d2luZG93LW1heGltaXplZD0iMSIgLz4KICA8bWV0YWRhdGEKICAgICBpZD0ibWV0YWRhdGE1Ij4KICAgIDxyZGY6UkRGPgogICAgICA8Y2M6V29yawogICAgICAgICByZGY6YWJvdXQ9IiI+CiAgICAgICAgPGRjOmZvcm1hdD5pbWFnZS9zdmcreG1sPC9kYzpmb3JtYXQ+CiAgICAgICAgPGRjOnR5cGUKICAgICAgICAgICByZGY6cmVzb3VyY2U9Imh0dHA6Ly9wdXJsLm9yZy9kYy9kY21pdHlwZS9TdGlsbEltYWdlIiAvPgogICAgICAgIDxkYzp0aXRsZT48L2RjOnRpdGxlPgogICAgICA8L2NjOldvcms+CiAgICA8L3JkZjpSREY+CiAgPC9tZXRhZGF0YT4KICA8ZwogICAgIGlua3NjYXBlOmxhYmVsPSJMYXllciAxIgogICAgIGlua3NjYXBlOmdyb3VwbW9kZT0ibGF5ZXIiCiAgICAgaWQ9ImxheWVyMSIKICAgICB0cmFuc2Zvcm09InRyYW5zbGF0ZSgxMjIuOTE0MDgsLTE4MS45MzYyNCkiPgogICAgPGcKICAgICAgIGlkPSJnMTM1IgogICAgICAgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMC41MDAwMDE3MywtMC40OTk5OTgwOSkiPgogICAgICA8cGF0aAogICAgICAgICBpZD0icGF0aDEyIgogICAgICAgICBkPSJtIC0xMTAuNDUyMiwxODguOTQyMjggaCAtMi44ODM5NiBjIC0wLjg3MzEyLDAgLTEuNTYxMDQsLTAuNjg3OTIgLTEuNTYxMDQsLTEuNTYxMDQgdiAtMi44ODM5NiBjIDAsLTAuODQ2NjcgMC42ODc5MiwtMS41NjEwNCAxLjU2MTA0LC0xLjU2MTA0IGggMi44ODM5NiBjIDAuODQ2NjcsMCAxLjU2MTA0LDAuNjg3OTEgMS41NjEwNCwxLjU2MTA0IHYgMi44ODM5NiBjIDAsMC44NzMxMiAtMC42ODc5MiwxLjU2MTA0IC0xLjU2MTA0LDEuNTYxMDQiCiAgICAgICAgIGNsYXNzPSJzdDAiCiAgICAgICAgIGlua3NjYXBlOmNvbm5lY3Rvci1jdXJ2YXR1cmU9IjAiCiAgICAgICAgIHN0eWxlPSJmaWxsOiM0MDZlYjM7c3Ryb2tlLXdpZHRoOjAuMjY0NTgzMzIiIC8+CiAgICAgIDxwYXRoCiAgICAgICAgIGlkPSJwYXRoMTQiCiAgICAgICAgIGQ9Im0gLTExNy45Mzk5MSwxOTUuNDI0NTcgaCAtMy4yMjc5MiBjIC0wLjk3ODk1LDAgLTEuNzQ2MjUsLTAuNzkzNzUgLTEuNzQ2MjUsLTEuNzQ2MjUgdiAtMy4yNTQzOCBjIDAsLTAuOTUyNSAwLjc5Mzc1LC0xLjc0NjI1IDEuNzQ2MjUsLTEuNzQ2MjUgaCAzLjI1NDM4IGMgMC45Nzg5NiwwIDEuNzQ2MjUsMC43OTM3NSAxLjc0NjI1LDEuNzQ2MjUgdiAzLjI1NDM4IGMgMCwwLjk3ODk2IC0wLjc5Mzc1LDEuNzQ2MjUgLTEuNzcyNzEsMS43NDYyNSIKICAgICAgICAgY2xhc3M9InN0MSIKICAgICAgICAgaW5rc2NhcGU6Y29ubmVjdG9yLWN1cnZhdHVyZT0iMCIKICAgICAgICAgc3R5bGU9ImZpbGw6IzYzMjY3ODtzdHJva2Utd2lkdGg6MC4yNjQ1ODMzMiIgLz4KICAgICAgPHBhdGgKICAgICAgICAgaWQ9InBhdGgxNiIKICAgICAgICAgZD0ibSAtMTE4LjIzMDk1LDIwMi4xNzE0NCBoIC0xLjk4NDM4IGMgLTAuNTgyMDgsMCAtMS4wNTgzMywtMC40NzYyNSAtMS4wNTgzMywtMS4wNTgzMyB2IC0xLjk4NDM3IGMgMCwtMC41ODIwOSAwLjQ3NjI1LC0xLjA1ODM0IDEuMDU4MzMsLTEuMDU4MzQgaCAxLjk4NDM4IGMgMC41ODIwOCwwIDEuMDU4MzMsMC40NzYyNSAxLjA1ODMzLDEuMDU4MzQgdiAxLjk4NDM3IGMgMCwwLjU4MjA4IC0wLjQ3NjI1LDEuMDU4MzMgLTEuMDU4MzMsMS4wNTgzMyIKICAgICAgICAgY2xhc3M9InN0MiIKICAgICAgICAgaW5rc2NhcGU6Y29ubmVjdG9yLWN1cnZhdHVyZT0iMCIKICAgICAgICAgc3R5bGU9ImZpbGw6Izk4Mjg4MTtzdHJva2Utd2lkdGg6MC4yNjQ1ODMzMiIgLz4KICAgICAgPHBhdGgKICAgICAgICAgaWQ9InBhdGgxOCIKICAgICAgICAgZD0ibSAtMTEyLjkxMjgzLDIwOC40NDIwNyBoIC0yLjM1NDc5IGMgLTAuNjg3OTEsMCAtMS4yNywtMC41NTU2MyAtMS4yNywtMS4yNyB2IC0yLjM1NDc5IGMgMCwtMC42ODc5MiAwLjU1NTYzLC0xLjI3IDEuMjcsLTEuMjcgaCAyLjM1NDc5IGMgMC42ODc5MiwwIDEuMjcsMC41NTU2MiAxLjI3LDEuMjcgdiAyLjM1NDc5IGMgMCwwLjcxNDM3IC0wLjU1NTYyLDEuMjcgLTEuMjcsMS4yNyIKICAgICAgICAgY2xhc3M9InN0MyIKICAgICAgICAgaW5rc2NhcGU6Y29ubmVjdG9yLWN1cnZhdHVyZT0iMCIKICAgICAgICAgc3R5bGU9ImZpbGw6I2JhMmY3ZDtzdHJva2Utd2lkdGg6MC4yNjQ1ODMzMiIgLz4KICAgICAgPHBhdGgKICAgICAgICAgaWQ9InBhdGgyMCIKICAgICAgICAgZD0ibSAtMTA0LjMxMzg3LDE5MC4xMzI5IGggLTEuNjEzOTYgYyAtMC40NzYyNSwwIC0wLjg3MzEyLC0wLjM5Njg3IC0wLjg3MzEyLC0wLjg3MzEyIHYgLTEuNjEzOTYgYyAwLC0wLjQ3NjI1IDAuMzk2ODcsLTAuODczMTMgMC44NzMxMiwtMC44NzMxMyBoIDEuNjEzOTYgYyAwLjQ3NjI1LDAgMC44NzMxMywwLjM5Njg4IDAuODczMTMsMC44NzMxMyB2IDEuNjEzOTYgYyAwLjAyNjUsMC40NzYyNSAtMC4zNzA0MiwwLjg3MzEyIC0wLjg3MzEzLDAuODczMTIiCiAgICAgICAgIGNsYXNzPSJzdDMiCiAgICAgICAgIGlua3NjYXBlOmNvbm5lY3Rvci1jdXJ2YXR1cmU9IjAiCiAgICAgICAgIHN0eWxlPSJmaWxsOiNiYTJmN2Q7c3Ryb2tlLXdpZHRoOjAuMjY0NTgzMzIiIC8+CiAgICAgIDxwYXRoCiAgICAgICAgIGlkPSJwYXRoMjIiCiAgICAgICAgIGQ9Im0gLTY4LjcwMDk1MSwxOTEuMjE3NjkgYyAwLjUyOTE2NywwIDAuOTI2MDQyLC0wLjQyMzMzIDAuOTI2MDQyLC0wLjkyNjA0IDAsLTAuNTI5MTYgLTAuNDIzMzMzLC0wLjkyNjA0IC0wLjkyNjA0MiwtMC45MjYwNCAtMC41MjkxNjYsMCAtMC45NTI1LDAuNDIzMzMgLTAuOTUyNSwwLjkyNjA0IDAsMC41MDI3MSAwLjQyMzMzNCwwLjkyNjA0IDAuOTUyNSwwLjkyNjA0IHoiCiAgICAgICAgIGNsYXNzPSJzdDQiCiAgICAgICAgIGlua3NjYXBlOmNvbm5lY3Rvci1jdXJ2YXR1cmU9IjAiCiAgICAgICAgIHN0eWxlPSJmaWxsOiMyNjQ3OGQ7c3Ryb2tlLXdpZHRoOjAuMjY0NTgzMzIiIC8+CiAgICAgIDxwYXRoCiAgICAgICAgIGlkPSJwYXRoMjQiCiAgICAgICAgIGQ9Im0gLTEwMi45MTE1OCwyMDEuMjE4OTQgYyAtMC4xMzIyOSwwLjIxMTY3IC0wLjM3MDQxLDAuMzE3NSAtMC42MzUsMC4zMTc1IC0wLjEzMjI5LDAgLTAuMzE3NSwtMC4wMjY1IC0wLjQyMzMzLC0wLjEwNTgzIC0wLjIxMTY3LC0wLjEzMjI5IC0wLjM0Mzk2LC0wLjM5Njg3IC0wLjM0Mzk2LC0wLjY2MTQ2IDAsLTAuMTMyMjkgMC4wMjY1LC0wLjI2NDU4IDAuMTA1ODQsLTAuMzcwNDEgbCAyLjE2OTU4LC0zLjQxMzEzIC0yLjE2OTU4LC0zLjQxMzEyIGMgLTAuMDc5NCwtMC4xMDU4NCAtMC4xMDU4NCwtMC4yNjQ1OSAtMC4xMDU4NCwtMC4zNzA0MiAwLC0wLjI2NDU4IDAuMTMyMjksLTAuNTI5MTcgMC4zNzA0MiwtMC42NjE0NiAwLjEzMjI5LC0wLjA3OTQgMC4yNjQ1OCwtMC4xMDU4MyAwLjM5Njg3LC0wLjEwNTgzIDAuMjY0NTksMCAwLjUwMjcxLDAuMTA1ODMgMC42NjE0NiwwLjMxNzUgbCAxLjc3MjcxLDIuODA0NTggMS43OTkxNjgsLTIuODA0NTggYyAwLjEzMjI5MiwtMC4yMTE2NyAwLjM5Njg3NSwtMC4zMTc1IDAuNjYxNDU4LC0wLjMxNzUgMC4xMzIyOTIsMCAwLjI2NDU4NCwwLjAyNjUgMC4zOTY4NzUsMC4xMDU4MyAwLjIzODEyNSwwLjEzMjI5IDAuMzcwNDE3LDAuMzk2ODggMC4zNzA0MTcsMC42NjE0NiAwLDAuMTMyMjkgLTAuMDI2NDYsMC4yNjQ1OCAtMC4xMDU4MzMsMC4zNzA0MiBsIC0yLjE2OTU4NSwzLjQxMzEyIDIuMTY5NTg1LDMuNDEzMTMgYyAwLjA3OTM3LDAuMTA1ODMgMC4xMDU4MzMsMC4yMzgxMiAwLjEwNTgzMywwLjM3MDQxIDAsMC4yNjQ1OSAtMC4xMzIyOTIsMC41NTU2MyAtMC4zNDM5NTgsMC42NjE0NiAtMC4xMzIyOTIsMC4wNzk0IC0wLjI5MTA0MiwwLjEwNTgzIC0wLjQyMzMzNCwwLjEwNTgzIC0wLjI2NDU4MywwIC0wLjQ3NjI1LC0wLjEwNTgzIC0wLjYzNSwtMC4zMTc1IGwgLTEuNzk5MTY2LC0yLjc3ODEyIHoiCiAgICAgICAgIGNsYXNzPSJzdDQiCiAgICAgICAgIGlua3NjYXBlOmNvbm5lY3Rvci1jdXJ2YXR1cmU9IjAiCiAgICAgICAgIHN0eWxlPSJmaWxsOiMyNjQ3OGQ7c3Ryb2tlLXdpZHRoOjAuMjY0NTgzMzIiIC8+CiAgICAgIDxwYXRoCiAgICAgICAgIGlkPSJwYXRoMjYiCiAgICAgICAgIGQ9Im0gLTk1LjE1OTI4NCwxOTMuNDY2NjUgYyAwLjgyMDIwOSwtMC43NDA4MyAxLjkzMTQ1OSwtMS4xOTA2MiAzLjEyMjA4MywtMS4xOTA2MiAyLjYxOTM3NSwwIDQuNjgzMTI1LDIuMDkwMjEgNC42ODMxMjUsNC42ODMxMiAwLDIuNTY2NDYgLTIuMDkwMjA4LDQuNjU2NjcgLTQuNjgzMTI1LDQuNjU2NjcgLTEuMTkwNjI0LDAgLTIuMzAxODc0LC0wLjQ0OTc5IC0zLjEyMjA4MywtMS4xOTA2MyB2IDMuOTk1MjEgYyAwLDAuMzk2ODggLTAuMzcwNDE2LDAuNzQwODQgLTAuNzY3MjkxLDAuNzQwODQgLTAuMzcwNDE3LDAgLTAuNzY3MjkyLC0wLjM0Mzk2IC0wLjc2NzI5MiwtMC43NDA4NCB2IC0xMS4zMjQxNiBjIDAsLTAuMzk2ODggMC4zNzA0MTcsLTAuNzQwODQgMC43NjcyOTIsLTAuNzQwODQgMC40MjMzMzMsMCAwLjc2NzI5MSwwLjM0Mzk2IDAuNzY3MjkxLDAuNzQwODQgeiBtIDMuMDk1NjI1LDAuMzcwNDIgYyAtMS43NDYyNSwwIC0zLjEyMjA4MywxLjM3NTgzIC0zLjEyMjA4MywzLjEyMjA4IDAsMS43NDYyNSAxLjM3NTgzMywzLjEyMjA5IDMuMTIyMDgzLDMuMTIyMDkgMS43NDYyNSwwIDMuMTIyMDgzLC0xLjM3NTg0IDMuMTIyMDgzLC0zLjEyMjA5IDAuMDI2NDYsLTEuNzQ2MjUgLTEuMzQ5Mzc1LC0zLjEyMjA4IC0zLjEyMjA4MywtMy4xMjIwOCB6IgogICAgICAgICBjbGFzcz0ic3Q0IgogICAgICAgICBpbmtzY2FwZTpjb25uZWN0b3ItY3VydmF0dXJlPSIwIgogICAgICAgICBzdHlsZT0iZmlsbDojMjY0NzhkO3N0cm9rZS13aWR0aDowLjI2NDU4MzMyIiAvPgogICAgICA8cGF0aAogICAgICAgICBpZD0icGF0aDI4IgogICAgICAgICBkPSJtIC03NC4wOTg0NTEsMTk2LjExMjQ5IHYgNC42ODMxMiBjIDAsMC4zOTY4OCAtMC4zNzA0MTYsMC43NDA4MyAtMC43NjcyOTEsMC43NDA4MyAtMC40MjMzMzQsMCAtMC43NjcyOTIsLTAuMzQzOTUgLTAuNzY3MjkyLC0wLjc0MDgzIHYgLTcuNjk5MzcgYyAwLC0wLjM5Njg4IDAuMzcwNDE3LC0wLjc0MDg0IDAuNzY3MjkyLC0wLjc0MDg0IDAuMzcwNDE2LDAgMC43NDA4MzMsMC4zMTc1IDAuNzY3MjkxLDAuNzE0MzggMC42MzUsLTAuNDc2MjUgMS40NTUyMDksLTAuNzY3MjkgMi4zMjgzMzQsLTAuNzY3MjkgMC40NzYyNSwwIDAuODQ2NjY2LDAuMzcwNDEgMC44NDY2NjYsMC43NjcyOSAwLDAuNDIzMzMgLTAuMzcwNDE2LDAuNzkzNzUgLTAuODQ2NjY2LDAuNzkzNzUgLTEuMTkwNjI1LDAuMDI2NSAtMi4zMjgzMzQsMC40NDk3OSAtMi4zMjgzMzQsMi4yNDg5NiB6IgogICAgICAgICBjbGFzcz0ic3Q0IgogICAgICAgICBpbmtzY2FwZTpjb25uZWN0b3ItY3VydmF0dXJlPSIwIgogICAgICAgICBzdHlsZT0iZmlsbDojMjY0NzhkO3N0cm9rZS13aWR0aDowLjI2NDU4MzMyIiAvPgogICAgICA8cGF0aAogICAgICAgICBpZD0icGF0aDMwIgogICAgICAgICBkPSJtIC02OC43MDA5NTEsMTkyLjM1NTQgYyAtMC40MjMzMzMsMCAtMC43NjcyOTEsMC4zNDM5NiAtMC43NjcyOTEsMC43NDA4NCB2IDcuNzI1ODMgYyAwLDAuMzk2ODcgMC4zNzA0MTYsMC43NDA4MyAwLjc2NzI5MSwwLjc0MDgzIDAuMzcwNDE3LDAgMC43NjcyOTIsLTAuMzQzOTYgMC43NjcyOTIsLTAuNzQwODMgdiAtNy43MjU4MyBjIDAsLTAuMzk2ODggLTAuMzcwNDE3LC0wLjc0MDg0IC0wLjc2NzI5MiwtMC43NDA4NCB6IgogICAgICAgICBjbGFzcz0ic3Q0IgogICAgICAgICBpbmtzY2FwZTpjb25uZWN0b3ItY3VydmF0dXJlPSIwIgogICAgICAgICBzdHlsZT0iZmlsbDojMjY0NzhkO3N0cm9rZS13aWR0aDowLjI2NDU4MzMyIiAvPgogICAgICA8cGF0aAogICAgICAgICBpZD0icGF0aDMyIgogICAgICAgICBkPSJtIC01OC44NTg0NTEsMTkzLjA5NjI0IGMgMCwtMC4zOTY4OCAwLjM3MDQxNywtMC43NDA4NCAwLjc2NzI5MiwtMC43NDA4NCAwLjM3MDQxNiwwIDAuNzY3MjkxLDAuMzQzOTYgMC43NjcyOTEsMC43NDA4NCB2IDcuNzI1ODMgYyAwLDAuMzk2ODcgLTAuMzcwNDE2LDAuNzQwODMgLTAuNzY3MjkxLDAuNzQwODMgLTAuNDIzMzM0LDAgLTAuNzY3MjkyLC0wLjM0Mzk2IC0wLjc2NzI5MiwtMC43NDA4MyB2IC0wLjM3MDQyIGMgLTAuODQ2NjY3LDAuNzQwODQgLTEuOTMxNDU4LDEuMTkwNjMgLTMuMTIyMDgzLDEuMTkwNjMgLTIuNjE5Mzc1LDAgLTQuNjgzMTI1LC0yLjA5MDIxIC00LjY4MzEyNSwtNC42ODMxMyAwLC0yLjU2NjQ2IDIuMDkwMjA4LC00LjY1NjY2IDQuNjgzMTI1LC00LjY1NjY2IDEuMTkwNjI1LDAgMi4yNzU0MTYsMC40NDk3OSAzLjEyMjA4MywxLjE5MDYyIHogbSAtMy4xMjIwODMsNi45ODUgYyAxLjc0NjI1LDAgMy4xMjIwODMsLTEuMzc1ODQgMy4xMjIwODMsLTMuMTIyMDkgMCwtMS43NDYyNSAtMS4zNzU4MzMsLTMuMTIyMDggLTMuMTIyMDgzLC0zLjEyMjA4IC0xLjc0NjI1LDAgLTMuMTIyMDg0LDEuMzc1ODMgLTMuMTIyMDg0LDMuMTIyMDggMCwxLjc0NjI1IDEuMzc1ODM0LDMuMTIyMDkgMy4xMjIwODQsMy4xMjIwOSB6IgogICAgICAgICBjbGFzcz0ic3Q0IgogICAgICAgICBpbmtzY2FwZTpjb25uZWN0b3ItY3VydmF0dXJlPSIwIgogICAgICAgICBzdHlsZT0iZmlsbDojMjY0NzhkO3N0cm9rZS13aWR0aDowLjI2NDU4MzMyIiAvPgogICAgICA8cGF0aAogICAgICAgICBpZD0icGF0aDM0IgogICAgICAgICBkPSJtIC00OS40NjU3NDMsMTk2LjIxODMyIGMgMCwtMS4yOTY0NiAtMS4xMTEyNSwtMi40MDc3MSAtMi40MDc3MDgsLTIuNDA3NzEgLTEuMjQzNTQyLDAgLTIuNDA3NzA4LDAuNTAyNzEgLTIuNDA3NzA4LDIuMzI4MzMgdiA0LjY4MzEzIGMgMCwwLjM5Njg3IC0wLjM3MDQxNywwLjc0MDgzIC0wLjc2NzI5MiwwLjc0MDgzIC0wLjQyMzMzMywwIC0wLjc2NzI5MiwtMC4zNDM5NiAtMC43NjcyOTIsLTAuNzQwODMgdiAtNy43MjU4MyBjIDAsLTAuMzk2ODggMC4zNzA0MTcsLTAuNzQwODQgMC43NjcyOTIsLTAuNzQwODQgMC4zNzA0MTcsMCAwLjc0MDgzMywwLjMxNzUgMC43NjcyOTIsMC43MTQzOCAwLjY2MTQ1OCwtMC41MDI3MSAxLjQ4MTY2NiwtMC43NjcyOSAyLjM4MTI1LC0wLjc2NzI5IDIuMDkwMjA4LDAgMy45Njg3NSwxLjY0MDQxIDMuOTY4NzUsMy43MDQxNiB2IDQuODE1NDIgYyAwLDAuMzk2ODcgLTAuMzcwNDE3LDAuNzQwODMgLTAuNzY3MjkyLDAuNzQwODMgLTAuNDIzMzMzLDAgLTAuNzY3MjkyLC0wLjM0Mzk2IC0wLjc2NzI5MiwtMC43NDA4MyB6IgogICAgICAgICBjbGFzcz0ic3Q0IgogICAgICAgICBpbmtzY2FwZTpjb25uZWN0b3ItY3VydmF0dXJlPSIwIgogICAgICAgICBzdHlsZT0iZmlsbDojMjY0NzhkO3N0cm9rZS13aWR0aDowLjI2NDU4MzMyIiAvPgogICAgICA8cGF0aAogICAgICAgICBpZD0icGF0aDM2IgogICAgICAgICBkPSJtIC0xMDQuNzYzNjYsMTk2LjY5NDU3IGMgLTAuMDI2NSwtMi4zODEyNSAtMi4xNDMxMiwtNC4zOTIwOCAtNC42NTY2NywtNC4zOTIwOCAtMi42MTkzNywwIC00LjY4MzEyLDIuMDkwMiAtNC42ODMxMiw0LjY1NjY2IDAsMi42MTkzOCAyLjA5MDIxLDQuNjgzMTMgNC42ODMxMiw0LjY4MzEzIDEuMjQzNTUsMCAyLjQwNzcxLC0wLjQ3NjI1IDMuMjU0MzgsLTEuMzIyOTIgMC4xNTg3NSwtMC4xMzIyOSAwLjI2NDU4LC0wLjM3MDQyIDAuMjY0NTgsLTAuNTgyMDggMCwtMC40MjMzNCAtMC4zNzA0MSwtMC43NjcyOSAtMC43NjcyOSwtMC43NjcyOSAtMC4yMzgxMiwwIC0wLjQ0OTc5LDAuMTMyMjkgLTAuNjA4NTQsMC4zMTc1IC0wLjUyOTE3LDAuNTU1NjIgLTEuMjk2NDYsMC44MjAyIC0yLjExNjY3LDAuODIwMiAtMS41NjEwNCwwIC0yLjgzMTA0LC0xLjA1ODMzIC0zLjA5NTYyLC0yLjU0IGggNi45ODUgYyAwLDAgMCwwIDAuMDI2NSwwIGggMC4wMjY0IGMgMCwwIDAuMDI2NSwwIDAuMDI2NSwwIDAuMDI2NSwwIDAuMDUyOSwwIDAuMDc5NCwtMC4wMjY1IDAuMzE3NSwtMC4xMzIzIDAuNTgyMDgsLTAuNDQ5OCAwLjU4MjA4LC0wLjg0NjY3IHogbSAtNC42NTY2NywtMi44NTc1IGMgMS40MDIzLDAgMi41NjY0NiwwLjg5OTU4IDIuOTYzMzQsMi4xNjk1OCBoIC01Ljk1MzEzIGMgMC4zOTY4OCwtMS4yNyAxLjU2MTA0LC0yLjE2OTU4IDIuOTg5NzksLTIuMTY5NTggeiIKICAgICAgICAgY2xhc3M9InN0NCIKICAgICAgICAgaW5rc2NhcGU6Y29ubmVjdG9yLWN1cnZhdHVyZT0iMCIKICAgICAgICAgc3R5bGU9ImZpbGw6IzI2NDc4ZDtzdHJva2Utd2lkdGg6MC4yNjQ1ODMzMiIgLz4KICAgICAgPHBhdGgKICAgICAgICAgaWQ9InBhdGgzOCIKICAgICAgICAgZD0ibSAtNzYuOTI5NDkyLDE5Ni42OTQ1NyBjIC0wLjAyNjQ2LC0yLjM4MTI1IC0yLjE2OTU4NCwtNC4zOTIwOCAtNC42NTY2NjcsLTQuMzkyMDggLTIuNjE5Mzc1LDAgLTQuNjgzMTI1LDIuMDkwMiAtNC42ODMxMjUsNC42NTY2NiAwLDIuNjE5MzggMi4wOTAyMDgsNC42ODMxMyA0LjY4MzEyNSw0LjY4MzEzIDEuMjQzNTQyLDAgMi40MDc3MDgsLTAuNDc2MjUgMy4yNTQzNzUsLTEuMzIyOTIgMC4xNTg3NSwtMC4xMzIyOSAwLjI2NDU4MywtMC4zNzA0MiAwLjI2NDU4MywtMC41ODIwOCAwLC0wLjQyMzM0IC0wLjM3MDQxNiwtMC43NjcyOSAtMC43NjcyOTEsLTAuNzY3MjkgLTAuMjM4MTI1LDAgLTAuNDQ5NzkyLDAuMTMyMjkgLTAuNjA4NTQyLDAuMzE3NSAtMC41MjkxNjcsMC41NTU2MiAtMS4yOTY0NTgsMC44MjAyIC0yLjExNjY2NywwLjgyMDIgLTEuNTYxMDQxLDAgLTIuODMxMDQxLC0xLjA1ODMzIC0zLjA5NTYyNSwtMi41NCBoIDYuOTg1IGMgMCwwIDAsMCAwLjAyNjQ2LDAgaCAwLjAyNjQ2IGMgMC4wMjY0NiwwIDAuMDUyOTIsMCAwLjA1MjkyLDAgMCwwIDAuMDI2NDYsMCAwLjAyNjQ2LDAgMC4zMTc1LC0wLjEzMjI5IDAuNjA4NTQyLC0wLjQ3NjI1IDAuNjA4NTQyLC0wLjg3MzEyIHogbSAtNC42NTY2NjcsLTIuODU3NSBjIDEuNDAyMjkyLDAgMi41NjY0NTgsMC44OTk1OCAyLjk2MzMzMywyLjE2OTU4IGggLTUuOTUzMTI1IGMgMC4zOTY4NzUsLTEuMjcgMS41NjEwNDIsLTIuMTY5NTggMi45ODk3OTIsLTIuMTY5NTggeiIKICAgICAgICAgY2xhc3M9InN0NCIKICAgICAgICAgaW5rc2NhcGU6Y29ubmVjdG9yLWN1cnZhdHVyZT0iMCIKICAgICAgICAgc3R5bGU9ImZpbGw6IzI2NDc4ZDtzdHJva2Utd2lkdGg6MC4yNjQ1ODMzMiIgLz4KICAgICAgPHBhdGgKICAgICAgICAgaWQ9InBhdGg0MCIKICAgICAgICAgZD0ibSAtNDYuMjkwNzQzLDIwMS41NjI5IGMgLTAuMDc5MzcsMCAtMC4xMzIyOTEsLTAuMDUyOSAtMC4xMzIyOTEsLTAuMTMyMjkgdiAtMS4yOTY0NiBoIC0wLjI5MTA0MiBjIC0wLjA3OTM3LDAgLTAuMTMyMjkyLC0wLjA1MjkgLTAuMTMyMjkyLC0wLjEzMjI5IDAsLTAuMDc5NCAwLjA1MjkyLC0wLjEzMjI5IDAuMTMyMjkyLC0wLjEzMjI5IGggMC44NDY2NjcgYyAwLjA3OTM3LDAgMC4xMzIyOTEsMC4wNTI5IDAuMTMyMjkxLDAuMTMyMjkgMCwwLjA3OTQgLTAuMDUyOTIsMC4xMzIyOSAtMC4xMzIyOTEsMC4xMzIyOSBoIC0wLjI5MTA0MiB2IDEuMjk2NDYgYyAwLDAuMDc5NCAtMC4wNTI5MiwwLjEzMjI5IC0wLjEzMjI5MiwwLjEzMjI5IHoiCiAgICAgICAgIGNsYXNzPSJzdDQiCiAgICAgICAgIGlua3NjYXBlOmNvbm5lY3Rvci1jdXJ2YXR1cmU9IjAiCiAgICAgICAgIHN0eWxlPSJmaWxsOiMyNjQ3OGQ7c3Ryb2tlLXdpZHRoOjAuMjY0NTgzMzIiIC8+CiAgICAgIDxwYXRoCiAgICAgICAgIGlkPSJwYXRoNDIiCiAgICAgICAgIGQ9Im0gLTQ0Ljc4MjYxOCwyMDEuNTYyOSBjIC0wLjA3OTM3LDAgLTAuMTA1ODMzLC0wLjA1MjkgLTAuMTMyMjkxLC0wLjEwNTgzIGwgLTAuMzcwNDE3LC0xLjA1ODMzIHYgMS4wMzE4NyBjIDAsMC4wNzk0IC0wLjA1MjkyLDAuMTMyMjkgLTAuMTMyMjkyLDAuMTMyMjkgLTAuMDc5MzgsMCAtMC4xMzIyOTEsLTAuMDUyOSAtMC4xMzIyOTEsLTAuMTMyMjkgdiAtMS4zNzU4MyBjIDAsLTAuMTA1ODQgMC4wNzkzNywtMC4xODUyMSAwLjE4NTIwOCwtMC4xODUyMSAwLjA3OTM3LDAgMC4xNTg3NSwwLjA1MjkgMC4xODUyMDgsMC4xMzIyOSBsIDAuMzcwNDE3LDEuMDg0NzkgMC4zNzA0MTcsLTEuMDg0NzkgYyAwLjAyNjQ2LC0wLjA3OTQgMC4xMDU4MzMsLTAuMTMyMjkgMC4xODUyMDgsLTAuMTMyMjkgMC4xMDU4MzMsMCAwLjE4NTIwOCwwLjA3OTQgMC4xODUyMDgsMC4xODUyMSB2IDEuMzc1ODMgYyAwLDAuMDc5NCAtMC4wNTI5MiwwLjEzMjI5IC0wLjEzMjI5MSwwLjEzMjI5IC0wLjA3OTM4LDAgLTAuMTMyMjkyLC0wLjA1MjkgLTAuMTMyMjkyLC0wLjEzMjI5IHYgLTEuMDMxODcgYyAtMC4wNTI5MiwwLjE1ODc1IC0wLjEzMjI5MiwwLjQyMzMzIC0wLjIxMTY2NywwLjYzNSAtMC4xMzIyOTEsMC40MjMzMyAtMC4xNTg3NSwwLjQyMzMzIC0wLjE1ODc1LDAuNDIzMzMgMC4wMjY0NiwwLjA3OTQgLTAuMDI2NDYsMC4xMDU4MyAtMC4wNzkzNywwLjEwNTgzIHoiCiAgICAgICAgIGNsYXNzPSJzdDQiCiAgICAgICAgIGlua3NjYXBlOmNvbm5lY3Rvci1jdXJ2YXR1cmU9IjAiCiAgICAgICAgIHN0eWxlPSJmaWxsOiMyNjQ3OGQ7c3Ryb2tlLXdpZHRoOjAuMjY0NTgzMzIiIC8+CiAgICA8L2c+CiAgPC9nPgogIDxzdHlsZQogICAgIGlkPSJzdHlsZTEwIgogICAgIHR5cGU9InRleHQvY3NzIj4uc3Qwe2ZpbGw6IzQwNkVCMzt9LnN0MXtmaWxsOiM2MzI2Nzg7fS5zdDJ7ZmlsbDojOTgyODgxO30uc3Qze2ZpbGw6I0JBMkY3RDt9LnN0NHtmaWxsOiMyNjQ3OEQ7fS5zdDV7ZmlsbDpub25lO308L3N0eWxlPgo8L3N2Zz4K'});
  const panel=h('div',{class:'card working',role:'status',style:{justifyItems:'center',textAlign:'center'}},logo,row,note);
  turn.append(panel);
  void panel.offsetWidth;
  panel.classList.add('in');
  follow();
  await sleep(1500);
  if(generation!==S.gen)return;
  note.textContent='Reviewing your credit report…';
  await sleep(1450);
  if(generation!==S.gen)return;
  row.className='wr fin';
  dot.innerHTML=icon('check',12,3.5);
  label.textContent='Credit check complete';
  note.textContent='Your credit score is unchanged.';
  await sleep(1400);
  if(generation!==S.gen)return;
  panel.style.maxHeight=panel.scrollHeight+'px';
  void panel.offsetWidth;
  panel.classList.add('out');
  turn.style.transition=reduced()?'none':'margin .45s';
  turn.style.marginBottom='0';
  await sleep(reduced()?0:510);
  turn.remove();
}

async function working(lines) {
  const g = S.gen; const rows = lines.map((l) => h('div', { class: 'wr' }, h('span', { class: 'dot', html: '' }), l));
  const t = turnEl(''); const card = h('div', { class: 'card in working' }, rows); t.append(card); follow();
  for (const r of rows) { r.classList.add('on'); await sleep(reduced() ? 0 : 900); if (g !== S.gen) return; r.classList.remove('on'); r.classList.add('fin'); r.querySelector('.dot').innerHTML = icon('check', 12, 3.5); }
  await sleep(reduced() ? 0 : 300); card.style.maxHeight = card.scrollHeight + 'px'; void card.offsetWidth; card.classList.add('out'); setTimeout(() => t.remove(), 500);
}

/* ---- Stage 3: your debts ---- */
step('debts', async () => {
  S.liv = false;
  const v = await ask({ route: 'accounts',
    q: 'Here is what we found. Does this look right?', sub: `You told us about ${money(D().debt)}. Your credit report shows the accounts below. Change any balance, remove one that is not yours, or add one we missed.`,
    summary: (v) => v.debts.length + ' debts · ' + money(v.total),
    build: () => {
      let rows = (D().debts || foundList()).map((d) => ({ ...d }));
      const tbody = h('tbody'), totalEl = h('span'); const wrap = h('div');
      const draw = () => { tbody.innerHTML = ''; rows.forEach((r, i) => {
        const amt = h('input', { class: 'inp', value: Number(r.amt).toLocaleString('en-US'), inputmode: 'numeric', 'aria-label': r.name + ' balance' });
        amt.addEventListener('input', () => { amt.value = fmtMoney(amt.value); r.amt = M.num(amt.value); paintTotal(); });
        tbody.append(h('tr', null, h('td', { class: 'nm' }, r.name, h('small', null, r.found ? r.kind + ' · on your credit report' : r.kind + ' · added by you')), h('td', { class: 'amt' }, h('div', { class: 'money-wrap' }, amt)), h('td', { class: 'rm' }, h('button', { type: 'button', 'aria-label': 'Remove ' + r.name, onclick: () => { rows.splice(i, 1); draw(); paintTotal(); }, html: icon('x', 16, 2) }))));
      }); };
      const paintTotal = () => { totalEl.textContent = money(rows.reduce((a, r) => a + M.num(r.amt), 0)); };
      draw(); paintTotal();
      const nm = h('input', { class: 'inp', placeholder: 'Creditor name', 'aria-label': 'Creditor name' }), am = h('input', { class: 'inp', placeholder: 'Balance', inputmode: 'numeric', 'aria-label': 'Balance' });
      am.addEventListener('input', () => { am.value = fmtMoney(am.value); });
      const addBtn = h('button', { class: 'btn line sm', type: 'button', onclick: () => { if (!nm.value.trim() || !M.num(am.value)) return; rows.push({ name: nm.value.trim(), kind: 'Added debt', amt: M.num(am.value), found: false }); nm.value = ''; am.value = ''; draw(); paintTotal(); } }, 'Add');
      return {
        nodes: [h('table', { class: 'dtable' }, h('thead', null, h('tr', null, h('th', null, 'Creditor'), h('th', null, 'Amount owed'), h('th'))), tbody),
          h('div', { class: 'total' }, h('span', null, 'Total'), totalEl),
          h('div', null, h('div', { class: 'flabel' }, 'Add a medical bill, a newly opened card or other unsecured debt'), h('div', { class: 'addrow' }, nm, am, addBtn)),
          h('div', { class: 'soft' }, 'Eligible debts are unsecured debts like credit cards, medical bills and personal loans. Mortgages, auto loans and federal student loans cannot be included.')],
        btn: 'These look right',
        get: () => { if (!rows.length) return null; return { debts: rows, total: rows.reduce((a, r) => a + M.num(r.amt), 0) }; },
        sample: async (wait) => { await wait(reduced() ? 0 : 600); },
      };
    },
  });
  if (!v) return; D().debts = v.debts; D().total = v.total; subDone('review');
});
step('debts', async () => {
  S.liv = true;
  banner('Your debts are confirmed');
  await livSay([`Hi ${esc(firstName())}, I'm ${B.assistant}, an AI assistant, and I'll be your guide from here. I have your file and everything you've shared so far.`, `You're looking at about <b>${money(debtTotal())}</b> across <b>${(D().debts || FOUND).length} accounts</b>. Let's see what we can do to help.`]);
  await livSay([`Debt relief is built for people going through a real financial hardship, so I want to understand yours. In your own words, what happened that made this situation hard to keep up with? Take your time. Whatever you write stays between us and your specialist.`]);
  let hv = null;
  for (;;) {
    hv = await freeform('hardship', { route: 'situation', label: 'What happened', ph: 'Tell me what happened…', sample: 'About a year ago I got sick and was out of work for months. The medical bills piled up, and I put everyday things on my cards just to get by. I have been trying to catch up ever since.' });
    if (!hv) return;
    if (!hv.escape) break;
    await livSay([`I hear you, and I appreciate you being straight with me. Debt relief is designed for people whose finances have been hit by something specific, like a lost job, an illness or a major change at home. If nothing like that has happened, this may not be the right fit, and I would rather tell you now.`, `If something did happen, even something you feel is small, I would like to hear it. Or I can connect you with a specialist to talk it through.`]);
    const r = await ask({ summary: () => 'I would like to add more', build: () => ({ nodes: [], btn: 'Let me explain', get: () => ({}), sample: async (wait) => { await wait(reduced() ? 0 : 800); } }) });
    if (!r) return;
  }
  D().hardship = { text: hv.text, cat: hv.cat, reason: hv.cat }; subDone('hardship');
  await livSay([`Thank you for telling me that, ${esc(firstName())}. ${hv.line} <i>"${esc(quote1(hv.text))}"</i>`, `I have noted this as <b>${esc(hv.cat.toLowerCase())}</b>, which is exactly what a debt relief plan is built for. Your specialist will see your story too, so you will not have to repeat it.`]);
});
step('debts', async () => {
  S.liv = true;
  /* the moment the debts are confirmed: say plainly what a debt relief plan is, and how it compares */
  { const mp0 = M.minPath(debtTotal());
    await livSay([`Good news: based on what you've shared, your situation and these debts look like a fit for a debt relief plan. Final approval comes later, after one more identity check.`,
      `Here is what that means. Instead of paying every creditor every month, you make <b>one monthly deposit</b> into an account you own. Our team negotiates with your creditors to settle each debt for <b>significantly less than the full balance</b>, and you approve every settlement before it is paid. The aim is to resolve what you owe for less, and sooner, than you would on your own.`]);
    { const BILLS = [['cant', 'I cannot always pay all of my bills'], ['behind', 'I am behind on some of them'], ['stretch', 'I am keeping up, but it is a stretch']];
      const bv = await ask({ route: 'bills', q: ['One quick thing before I show you your options: how are your bills going right now?'], summary: (v) => (BILLS.find((x) => x[0] === v.bills) || [])[1] || 'Answered',
        build: () => { let pick = null; const cs = BILLS.map(([k, t]) => h('button', { type: 'button', class: 'chip', onclick: (ev) => { pick = k; cs.forEach((c) => c.classList.remove('on')); ev.currentTarget.classList.add('on'); } }, t));
          return { nodes: [h('div', { class: 'chips', role: 'group', 'aria-label': 'How your bills are going' }, cs)], btn: 'Continue', get: () => pick ? { bills: pick } : null, sample: async (wait) => { await wait.show(cs[0]); cs[0].click(); } }; } });
      if (!bv) return; D().bills = bv.bills; }
    await ask({ route: 'options',
      summary: () => 'Let’s explore',
      build: () => {
        const total = debtTotal(), lo = M.loanTotal(total), pl = M.program(total, M.recTerm(total)), mx = Math.max(mp0.total, lo.total, pl.total);
        const loanNote = `${lo.months / 12} years at about ${Math.round(lo.apr * 100)}% APR`;
        const bar = (name, sub, amt, cls) => h('div', { class: 'pb ' + cls }, h('div', { class: 'pbh' }, h('span', null, h('b', null, name), h('small', null, sub)), h('b', { class: 'pba' }, money(amt))), h('div', { class: 'pbt' }, h('i', { 'data-w': Math.max(6, Math.round((amt / mx) * 100)) })));
        const yrs = `about ${mp0.years}${mp0.capped ? '+' : ''} years`;
        const barsView = h('div', { class: 'pbview' },
          bar('Paying minimums only', yrs, mp0.total, 'min'),
          bar('A consolidation loan', 'estimated ' + loanNote, lo.total, 'loan'),
          bar(`The ${B.name} plan`, 'estimated, fees included', pl.total, 'plan'));
        const chart = h('div', { class: 'pbwrap' }, h('div', { class: 'flabel' }, 'What you would pay back in total'), barsView,
          h('div', { class: 'pbsave' }, h('span', { class: 'ico', html: icon('check', 16, 2.6) }), `About ${money(Math.max(0, mp0.total - pl.total))} less than paying minimums, and about ${money(Math.max(0, lo.total - pl.total))} less than the loan above.`),
          h('p', { class: 'legal' }, `Illustration only, based on about ${money(total)} of enrolled debt. Minimums assume about 19% APR on your accounts. The loan assumes ${loanNote}; your actual rate would depend on your credit. The plan figure is an estimate that includes fees. Results vary and are not guaranteed.`));
        function growBars() { Array.from(chart.querySelectorAll('.pbt i')).forEach((i, n) => { i.style.width = '0'; setTimeout(() => { i.style.width = i.dataset.w + '%'; }, reduced() ? 0 : 450 + n * 220); }); }
        growBars();
        const partnerPaths = () => {
          const panel = h('div', { class: 'cmp-pp', hidden: true, role: 'region', 'aria-live': 'polite' });
          const btns = OPTIONS(total).filter((o) => o.cta).map((o) => h('button', { type: 'button', class: 'cmp-alt', 'data-opt': o.id, onclick: () => {
            panel.hidden = false; panel.replaceChildren(h('b', null, o.name), h('p', null, PARTNER.body(o.name)), (DEV_NOTES ? h('p', { class: 'help' }, PARTNER.note) : null),
              h('button', { type: 'button', class: 'cmp-alt back', onclick: () => { panel.hidden = true; } }, PARTNER.back)); } }, o.cta.label));
          return h('div', { class: 'cmp-paths' }, h('div', { class: 'flabel' }, 'Prefer a different path?'), h('div', { class: 'cmp-btns' }, btns), panel);
        };
        const CM = comparisonMeaning(total, { hardship: (D().hardship || {}).cat, bills: D().bills, accounts: (D().debts || foundList()).length }), C = { rows: CM.rows, honest: CM.honest, legal: CM.legal }, rec = CM.recommendation;
        const recCard = rec && h('div', { class: 'cmp-rec', role: 'group', 'aria-label': 'Your best option' }, h('small', null, 'My recommendation'), h('h3', null, rec.headline),
          h('ul', null, ...rec.reasons.map((r) => h('li', null, r))), h('p', { class: 'help' }, rec.tail));
        const table = h('div', { class: 'opt-cmp', role: 'group', 'aria-label': 'Your options, side by side' }, ...C.rows.map((r) => h('div', { class: 'cmp-r', 'data-row': r.id },
          h('div', { class: 'cmp-l' }, r.label),
          h('div', { class: 'cmp-cells' }, ...OPTIONS(total).map((o) => h('div', { class: 'cmp-c' + (o.mine ? ' mine' : '') + (r.win.includes(o.id) ? ' win' : ''), 'data-opt': o.id },
            h('b', null, o.name), h('span', null, r.cells[o.id]), r.win.includes(o.id) ? h('em', null, 'Strongest here') : null))),
          r.why ? h('div', { class: 'cmp-w' }, r.why) : null)));
        return { nodes: [recCard, chart, h('div', { class: 'flabel' }, rec ? 'The tradeoffs, side by side' : 'Your options, side by side'), table, h('div', { class: 'soft cmp-honest' }, h('b', null, 'Where each one fits. '), C.honest), h('div', { class: 'cmp-lp' }, h('b', null, LOAN_PATH.title), h('p', null, LOAN_PATH.body), (DEV_NOTES ? h('p', { class: 'help' }, LOAN_PATH.placeholder) : null)), partnerPaths(total),
        h('div', { class: 'soft' }, 'Every situation is different, so we will look at yours together. Settling debts will likely lower your credit score for a while, and we cannot promise specific results. You will see your real numbers before you decide anything.'), h('p', { class: 'legal' }, C.legal)],
        btn: 'Let’s explore', get: () => ({}), sample: async (wait) => { await wait(reduced() ? 0 : 1200); } }; },
    }); }
  await livSay([`Before we look at numbers, I want to ask you something that matters more than the numbers.`, `Picture the day this is behind you. <b>What will getting out of debt do for you?</b> How will it change how you feel, and what will it make possible?`]);
  const wy = await freeform('why', { route: 'motivation', label: 'Why this matters', ph: 'Getting out of debt will mean…', sample: 'It will mean I can finally breathe. I would stop lying awake at night worrying about the next payment, and I would feel like I am back in control of my own life.' });
  if (!wy) return; D().why = { text: wy.text, theme: wy.cat }; subDone('why');
  await livSay([`${wy.line} <i>"${esc(quote1(wy.text))}"</i> Hold on to that, ${esc(firstName())}. I will remind you of it along the way.`]);
  await livSay([`Now the fun part. <b>When you are free of this debt, what is the first thing you will do?</b> A vacation, a home, helping your kids with college, saving for retirement, starting a business. Dream a little.`]);
  const af = await freeform('after', { route: 'after-debt', label: 'After debt', ph: 'The first thing I will do is…', sample: 'The first thing I want to do is start saving for a down payment on a home for my family. We have rented for years and I want my kids to have a place that is ours.' });
  if (!af) return; D().after = { text: af.text, goal: af.cat }; D().goal = af.cat; subDone('after');
  const mp = M.minPath(debtTotal());
  await livSay([`${af.line} <i>"${esc(quote1(af.text))}"</i> That is what this is for, not just the balances.`, `Right now about ${money(mp.monthly)} a month goes toward minimum payments, and most of that is interest. Next I need a quick look at your budget so any program fits your life. It takes about two minutes.`]);
  banner('Your story is on the record');
  S.stageDone.push('debts'); S.stage = 3; renderRoad();
});

/* ---- Stage 4: budget ---- */
step('budget', async () => {
  S.liv = true;
  const v = await ask({ route: 'budget',
    q: ['Let’s look at your monthly budget.', 'I ask so your plan fits what you can really afford each month. A deposit you can’t keep up with is the most common reason people don’t finish, so we size yours to what’s left after your living costs.', 'Estimates are fine, and you can change them later.'],
    summary: (v) => 'Take-home ' + money(M.num(v.income) + M.num(v.other)) + ' · expenses ' + money(M.budget(v).living),
    build: () => {
      const defs = { employ: null };
      const f = {}; const mk = (id, label, help) => (f[id] = fld(id, label, { money: true, mo: true, mode: 'numeric', fmt: fmtMoney, help }));
      mk('income', 'Take-home pay', 'After taxes. Leave out government assistance and investment income.'); mk('other', 'Other income (optional)');
      mk('housing', 'Housing (rent or mortgage)'); mk('transport', 'Transportation'); mk('food', 'Food and personal care'); mk('utilities', 'Utilities'); mk('misc', 'Other expenses'); mk('otherdebt', 'Other loan payments', 'Student loans, medical bills, business debt and any other loans. Credit cards are already counted.');
      const emp = ['Full-time', 'Part-time', 'Self-employed', 'Retired', 'Unemployed', 'Other']; let ep = null;
      const echips = emp.map((e) => h('button', { type: 'button', class: 'chip', onclick: (ev) => { ep = e; echips.forEach((c) => c.classList.remove('on')); ev.currentTarget.classList.add('on'); } }, e));
      const sum = h('div', { class: 'fig' }), bar = h('div', { class: 'meter' }, h('i', { class: 'b' }), h('i', { class: 'a' }));
      const paint = () => { const b = M.budget(Object.fromEntries(Object.keys(f).map((k) => [k, f[k].inp.value]))); const w = b.income ? Math.min(100, (b.living / b.income) * 100) : 0;
        bar.firstChild.style.width = w + '%'; bar.lastChild.style.width = (b.income ? 100 - w : 0) + '%';
        sum.innerHTML = `<div class="k">Estimated left each month</div><div class="v" style="color:${b.left < 0 ? 'var(--bad)' : 'var(--ind)'}">${b.left < 0 ? '-' : ''}${money(Math.abs(b.left))}<small> /month</small></div><div class="help" style="margin:4px 0 0">Income ${money(b.income)} minus living expenses ${money(b.living)}</div>`; };
      Object.values(f).forEach((x) => x.inp.addEventListener('input', paint)); paint();
      return { nodes: [h('div', null, h('div', { class: 'flabel' }, 'Employment'), h('div', { class: 'chips' }, echips)), f.income.wrap, f.other.wrap,
        h('div', { class: 'sec-title', style: { marginTop: '20px' } }, 'Monthly expenses'), f.housing.wrap, h('div', { class: 'row2' }, f.transport.wrap, f.food.wrap), h('div', { class: 'row2' }, f.utilities.wrap, f.misc.wrap), f.otherdebt.wrap, bar, sum],
        btn: 'Continue',
        get: () => { let ok = true; if (!ep) ok = false; if (!M.num(f.income.inp.value)) { f.income.bad('Enter your monthly take-home pay'); ok = false; } if (!M.num(f.housing.inp.value) && f.housing.inp.value === '') { f.housing.bad('Enter 0 if none'); ok = false; }
          return ok ? Object.assign({ employ: ep }, Object.fromEntries(Object.keys(f).map((k) => [k, f[k].inp.value || '0']))) : null; },
        sample: async (wait) => { await wait.show(echips[0]); echips[0].click(); for (const k of ['income', 'housing', 'transport', 'food', 'utilities']) await typeSample(wait, f[k], SAMPLE[k]); },
      };
    },
  });
  if (!v) return; D().b = v; subDone('budget');
  const b = M.budget(v);
  await livSay([`Your take-home pay is <b>${money(b.income)}</b> and your monthly living expenses come to <b>${money(b.living)}</b>. That leaves about <b>${FEES.usd(b.left * 100)}</b> each month before any debt payments.`]);
  const neg = b.left < 0, fc = fitCtx();
  const ret = { nodes: [h('div', { class: 'fig' }, h('div', { class: 'k' }, neg ? FEES.t('budget.title', {}, fc) : 'Your budget summary'), h('div', { class: 'v', style: neg ? { color: 'var(--bad)' } : null }, FEES.usd(b.left * 100), h('small', null, neg ? ' ' + FEES.t('budget.available', {}, fc).toLowerCase() : ' /month left')),
      h('div', { class: 'figrows', style: { marginTop: '12px' } }, h('div', { class: 'frow' }, h('span', null, 'Monthly income'), h('b', null, money(b.income))), h('div', { class: 'frow' }, h('span', null, 'Monthly living expenses'), h('b', null, '-' + money(b.living))), h('div', { class: 'frow' }, h('span', null, 'Left over'), h('b', { style: { color: neg ? 'var(--bad)' : 'var(--ok)' } }, FEES.usd(b.left * 100)))))],
    btn: neg ? null : 'Looks right, show me my program', get: () => ({}), sample: async (wait) => { await wait(reduced() ? 0 : 700); }, secondary: null };
  if (neg) {
    ret.nodes.push(h('p', { class: 'gap-body', role: 'status' }, FEES.t('budget.under', { amount: FEES.usd(Math.abs(b.left) * 100) }, fc)));
    ret.secondary = h('div', { class: 'gap-actions' }, h('button', { type: 'button', class: 'btn', 'data-gap': 'review', onclick: reviewBudget }, FEES.t('budget.review', {}, fc)), h('button', { type: 'button', class: 'lnk', 'data-gap': 'options', onclick: () => ret.submit && ret.submit() }, FEES.t('budget.options', {}, fc)));
  }
  const ok = await ask({ route: 'budget-summary', build: () => ret, summary: () => (neg ? FEES.t('budget.options', {}, fc) : 'Looks right') });
  if (!ok) return; subDone('bsum');
  S.stageDone.push('budget'); S.stage = 4; renderRoad(); banner('Your budget is set');
});

/* ---- Stage 5: program ---- */
step('program', async () => {
  S.liv = true;
  const debt = debtTotal(), b = M.budget(D().b || SAMPLE), mp = M.minPath(debt);
  D().term = D().term || M.recTerm(debt);
  const mk = () => M.program(debt, D().term);
  let p = mk();
  const PM = programMeaning(debt, D().term), pf = PM.first, ps = PM.second, sv = PM.saving; // figures and rules come from the core; the wording below is Liv's
  await livSay([`Here is your personalized program, ${esc(firstName())}.`, `With this program, you would make one deposit of about <b>${money(pf.monthly)}</b> a month for about <b>${pf.months} months</b>, and the estimated total is about <b>${money(pf.total)}</b>, fees included.`, `For comparison, without the program, minimum payments would run about ${money(ps.monthly)} a month for roughly ${ps.years}${ps.yearsCapped ? '+' : ''} years, and the total cost climbs to about ${money(ps.total)}. This program is built around your numbers to cut that payment, stop the interest, and ${esc((D().goal || '').toLowerCase().includes('home') ? 'get you in a position to buy a home' : 'get you debt free sooner')}.${sv ? ` That means with debt relief, you would be out of debt about <b>${sv.years} ${sv.years === 1 ? 'year' : 'years'}</b> sooner and pay about <b>${money(sv.dollars)}</b> less, based on estimates.` : ''}`]);
  const v = await ask({ route: 'plan',
    summary: (v) => money(M.program(debt, v.term).monthly) + '/month for ' + v.term + ' months',
    build: () => {
      const top = h('div'), cmp = h('div'); const opts = M.termOptions(debt);
      const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Program length' }, opts.map((t) => h('button', { type: 'button', 'data-t': t, class: t === D().term ? 'on' : '', onclick: () => { D().term = t; $$('.seg button').forEach((x) => x.classList.toggle('on', Number(x.dataset.t) === t)); paint(); } }, t + ' months', h('small', null, t === opts[opts.length - 1] ? 'Lowest payment' : t === opts[0] ? 'Fastest' : ''))));
      let fz = FEES.fit(b.left, mk().monthly); const calcBody = h('div');
      const acts = FEES.gapActions({ ...fitCtx(), onReview: reviewBudget, onSpecialist: talkAboutBudget });
      const settle = () => { const slot = top.querySelector('[data-fit]'); if (slot) { if (fz.state === 'fits') { slot.className = 'mint'; slot.style.marginTop = '12px'; slot.textContent = FEES.t(fz.spare === 0 ? 'plan.exact' : 'plan.fits', { left: FEES.usd(fz.left), available: FEES.usd(fz.left), spare: FEES.usd(fz.spare) }, fitCtx()); } else slot.replaceWith(FEES.gapNodes(fz, fitCtx())); }
        acts.hidden = fz.state === 'fits'; const cd = acts.closest('.card'), mainBtn = cd && cd.querySelector(':scope > .btn'); if (mainBtn) mainBtn.hidden = fz.state !== 'fits'; if (fz.state !== 'fits' && S.auto) userPause(); };
      const paint = () => { p = mk(); fz = FEES.fit(b.left, p.monthly);
        top.innerHTML = `<div class="fig main"><div class="k">Estimated monthly deposit</div><div class="v hl">${money(p.monthly)}<small> /month</small></div></div>
          <div class="figrows" style="margin-top:12px"><div class="frow"><span>Estimated program length</span><b>${p.term} months</b></div><div class="frow"><span>Estimated total you'll pay</span><b>${money(p.total)}</b></div><div class="frow"><span></span><span style="font-size:12.5px;color:var(--mut)">${M.scheduleText(p)} Fees included, 0% interest.</span></div>
          <div class="frow"><span>Estimated savings vs. full balance</span><b>${money(p.savings)}</b></div></div>
          <div data-fit></div>`;
        cmp.innerHTML = `<table class="cmp"><thead><tr><th></th><th>Minimum creditor payments</th><th><img src="${B.mark}" alt="${esc(B.name)}"></th></tr></thead><tbody>
          <tr><th>Est. monthly payment<sup>1</sup></th><td>${money(mp.monthly)}/mo</td><td>${money(p.monthly)}/mo</td></tr>
          <tr><th>Est. time to pay off debt<sup>2</sup></th><td>${mp.years}${mp.capped ? '+' : ''} yrs</td><td>${Math.round(p.term / 12 * 10) / 10} yrs</td></tr>
          <tr><th>Est. total cost of debt<sup>3</sup></th><td>${money(mp.total)}</td><td>${money(p.total)}</td></tr></tbody></table>`;
        const fsn = FEES.snapshot(debt, p); calcBody.replaceChildren(...(fsn && fsn.ok ? FEES.feeSummary(fsn, fitCtx()).map((x) => h('p', null, x)) : []), h('p', null, 'Actual results vary. Fees may vary by state.')); settle(); };
      paint(); setTimeout(settle, 0);
      const calc = h('details', { class: 'details' }, h('summary', null, 'How we calculate your total'), calcBody);
      return { nodes: [h('div', { class: 'flabel' }, 'Choose a program length'), seg, top, acts, cmp, calc, h('p', { class: 'legal' }, '1. Minimum payments across your accounts today. 2. Time to pay off if you only make minimum payments. 3. Total of all payments, including interest. Program estimates include fees.'), h('div', { class: 'legal' }, L.estimate.map((t) => h('p', null, t)))],
        btn: 'This works for me', get: () => (fz.state !== 'fits' ? null : { term: D().term }), sample: async (wait) => { await wait(reduced() ? 0 : 1500); } };
    },
  });
  if (!v) return; D().offer = M.program(debt, v.term); subDone('offer');
});
step('program', async () => {
  S.liv = true; await needFit();
  const debt = debtTotal(), o = D().offer, fc = fitCtx();
  await livSay([FEES.t('fee.intro', {}, fc)]);
  const v = await ask({ route: 'fees',
    summary: () => FEES.t('fee.ok', {}, fc),
    build: () => {
      const s = FEES.snapshot(debt, o);
      const fn = FEES.feeNodes(s, { ...fc, onAsk: () => ask2(FEES.t('fee.question', {}, fc)), onPerson: () => { userPause(); startHandoff({ channel: 'chat', about: 'how ' + B.short + ' gets paid', resume: 'how ' + B.short + ' gets paid' }); } });
      setTimeout(() => { try { if (fn.title) fn.title.focus({ preventScroll: true }); } catch (_) {} }, 120);
      return { nodes: fn.nodes, btn: s && s.ok ? FEES.t('fee.ok', {}, fc) : null, get: () => (s && s.ok ? {} : null), sample: async (wait) => { await wait(reduced() ? 0 : 4500); } };
    },
  });
  if (!v) return; D().fees = FEES.snapshot(debt, o); subDone('fees');
});
step('program', async () => {
  S.liv = true; const o = D().offer;
  await livSay([`Here's how it works, and what I'd want to know in your shoes.`]);
  const v = await ask({ route: 'expectations',
    summary: () => 'I understand and want to continue',
    build: () => {
      const ack = h('input', { type: 'checkbox', id: 'ack' });
      return { nodes: [
        h('div', { class: 'expect' },
          ex('lock', 'One monthly deposit', `You deposit ${money(o.monthly)} into a dedicated, FDIC-insured account in your name. You control it and can see it any time.`),
          ex('chat', `${B.name} negotiates`, 'Our team contacts your creditors to negotiate reduced settlements. We never collect a fee until an account is settled and you approve it.'),
          ex('check', 'You approve every settlement', 'Each offer comes to you for sign-off before any money moves.'),
          ex('info', 'Your credit along the way', 'Settling for less than you owe will likely lower your score for a while, and creditors may still contact you. Before you sign, I will walk you through the four hard parts honestly, one at a time.'),
          ex('shield', 'Staying on track', `Programs take about ${o.term} months. Not everyone completes a program, most often because deposits become hard to keep up, and results are not guaranteed. That is why we size your deposit to your budget, and a specialist is there if things change.`)),
        h('label', { class: 'check' }, ack, h('span', null, `I understand this is a debt relief plan, not a loan. I have read and understand how the program works, including the effect on my credit and that results are not guaranteed. I understand I will review all program materials before I enroll.`))],
        btn: 'Enroll in this program', ready: () => ack.checked, get: () => (ack.checked ? {} : null), sample: async (wait) => { await wait(reduced() ? 0 : 1200); await wait.show(ack); ack.checked = true; await wait(reduced() ? 0 : 400); },
        };
    },
  });
  if (!v) return; subDone('expect');
  await livSay([`One more thing, and it is the most important one. I will be honest with you, ${esc(firstName())}: this is not going to be easy. It will take about ${o.term} months, and it will ask something of you. Nothing good ever happened without a commitment to give something up.`, `<b>What are you willing to sacrifice to make this happen?</b> Time, money, small comforts, instant gratification. Tell me what you are ready to give up.`]);
  const cm = await freeform('commit', { label: 'Your sacrifice', ph: 'To get this done, I am willing to…', sample: 'I am willing to stop eating out and cancel my subscriptions, and I will pick up extra weekend shifts. It is worth it to get my life back.' });
  if (!cm) return; D().commit = { text: cm.text, kind: cm.cat };
  await livSay([`${cm.line} <i>"${esc(quote1(cm.text))}"</i> That is a real commitment.`]);
  const scene = new Map([['Buy a home','home'],['Travel','trip'],['Retirement','retire'],['A new car','car'],['Start a business','career']]).get(D().goal);
  const seal = await ask({ route: 'commitment',
    summary: () => 'I am committed',
    build: () => ({ nodes: [...(scene ? [h('img', { class: 'goal-scene', alt: '', src: new URL('./peaks/' + scene + '.jpg', import.meta.url).href })] : []), h('div', { class: 'sec-title' }, 'Your commitment'),
      h('div', { class: 'cmt' }, [['Why', D().why && D().why.text], ['What comes after', D().after && D().after.text], ['What I will give up', cm.text]].map(([k, t]) => h('div', { class: 'cmt-i' }, h('small', null, k), h('p', null, '“' + (t || '') + '”')))),
      h('div', { class: 'soft' }, 'These are your words. We will bring them back whenever the climb gets hard.')], btn: 'I am in', get: () => ({}), sample: async (wait) => { await wait(reduced() ? 0 : 1800); } }),
  });
  if (!seal) return; subDone('commit');
  S.stageDone.push('program'); S.stage = 5; renderRoad(); banner('You are committed');
});
const ex = (ic, t, s) => h('div', null, h('span', { class: 'ico', html: icon(ic, 16, 2) }), h('div', null, h('b', null, t), h('span', null, s)));

/* ---- Stage 6: enroll ---- */
step('enroll', async () => {
  S.liv = true; await needFit();
  await livSay([`Last stretch. First I need to confirm your identity so underwriting can open your dedicated account. It takes about 5 minutes in all.`]);
  const v = await ask({ route: 'confirm-identity',
    summary: () => 'Identity confirmed',
    build: () => {
      const f = fld('ssn', 'Social Security number', { type: 'password', mode: 'numeric', max: 11, ph: '___-__-____', ac: 'off', fmt: (s) => { const d = s.replace(/\D/g, '').slice(0, 9); return d.length > 5 ? d.slice(0, 3) + '-' + d.slice(3, 5) + '-' + d.slice(5) : d.length > 3 ? d.slice(0, 3) + '-' + d.slice(3) : d; } });
      return { nodes: [f.wrap, h('div', { class: 'mint secure' }, h('span', { class: 'ico', html: icon('lock', 18) }), 'Encrypted and used only to verify you and open your account.')], btn: 'Confirm',
        ready: () => f.inp.value.replace(/\D/g, '').length === 9,
        get: () => { if (f.inp.value.replace(/\D/g, '').length !== 9) { f.bad('Enter all 9 digits'); return null; } return {}; }, sample: (wait) => typeSample(wait, f, '999-00-1234') };
    },
  });
  if (!v) return; subDone('ssn');
  await working(['Verifying your Social Security number', 'Reviewing your information for approval', 'Setting up your dedicated account']);
  await livSay([`You're approved, ${esc(firstName())}.`]);
});
/* The honest part: the scary and counter-intuitive things, one at a time, just before signing (Adam, 2026-12-23). */
step('enroll', async () => {
  S.liv = true; const HP = honestPartMeaning(), R = { ...REALITY, items: HP.items, labels: HP.labels, cta: HP.acknowledge, ctaLast: HP.acknowledge }, fn = esc(firstName()), n = R.items.length, gen0 = S.gen;
  await livSay([R.intro(fn)]);
  for (let i = 0; i < n; i++) {
    const it = R.items[i];
    const v = await ask({ route: 'honest-part',
      summary: () => 'Got it: ' + it.title.toLowerCase(),
      build: () => ({ nodes: [h('div', { class: 'real', role: 'group', 'aria-label': it.title },
        h('small', { class: 'real-n' }, `${i + 1} of ${n}`), h('h3', null, it.title),
        ...['reality', 'why', 'better'].map((k) => h('div', { class: 'real-p real-' + k }, h('b', null, R.labels[k]), h('p', null, it[k]))))],
        btn: i === n - 1 ? R.ctaLast : R.cta, get: () => ({}), sample: async (wait) => { await wait(reduced() ? 0 : 1800); } }),
    });
    if (!v) return;
  }
  /* All four cards come first; the person from the team joins only after the last one (Grok QA, 2026-12-24). */
  if (S.auto && S.hitl !== 'off' && !S.handoffDone) { await startHandoff({ channel: S.hitl === 'call' ? 'call' : 'chat', script: true, about: 'the honest part, on your credit score', resume: 'signing your agreement' }); if (S.gen !== gen0) return; }
  D().reality = { ack: R.items.map((x) => x.id) }; subDone('real');
  await livSay([R.closing(fn)]);
});
step('enroll', async () => {
  S.liv = true; await needFit(); const o = D().offer;
  const v = await ask({ route: 'agreement',
    summary: (v) => 'Signed: ' + v.sig,
    build: () => {
      const sec = (t, body) => h('details', { class: 'details' }, h('summary', null, t), h('div', null, body));
      const c = [1, 2, 3].map((i) => h('input', { type: 'checkbox', id: 'c' + i }));
      const sig = h('input', { class: 'inp sigline', placeholder: `Type your full name: ${D().first || ''} ${D().last || ''}`, 'aria-label': 'Type your full name to sign' }); const err = h('div', { class: 'err' });
      return { nodes: [h('div', { class: 'sec-title' }, 'Your program agreement'),
        h('div', { class: 'fig' }, h('div', { class: 'frow' }, h('span', null, 'Enrolled debt'), h('b', null, money(debtTotal()))), h('div', { class: 'frow' }, h('span', null, 'Monthly deposit'), h('b', null, money(o.monthly))), h('div', { class: 'frow' }, h('span', null, 'Program length'), h('b', null, o.term + ' months')), h('div', { class: 'frow' }, h('span', null, 'Estimated total, fees included'), h('b', null, money(o.total)))),
        sec('Program terms', `You agree to deposit ${money(o.monthly)} each month into your dedicated account for about ${o.term} months. We negotiate with your enrolled creditors and bring you each settlement offer for approval before any payment is made. Timing and amounts depend on your creditors.`),
        sec('Fees', (() => { const fsn = FEES.snapshot(debtTotal(), o); return h('div', null, ...(fsn && fsn.ok ? FEES.feeSummary(fsn, fitCtx()).map((x) => h('p', null, x)) : [h('p', null, FEES.t('fee.pending', {}, fitCtx()))]), h('p', null, 'Fees may vary by state.')); })()),
        sec('Your dedicated account', 'An FDIC-insured account in your name that you control and can monitor at any time. Deposits are drawn from your bank account on the dates you choose.'),
        sec('Risks', h('div', null, ...[
          `This only works if you can make your monthly deposit of ${money(o.monthly)} for the whole program. If deposits get hard to keep up, tell us early so we can help. Not everyone finishes, and that is the most common reason.`,
          `We cannot guarantee that your creditors will settle, or for what amount or how fast. Our service is not available in every state, and in some states your program is run through a law firm.`,
          `Settling debts will likely lower your credit score for a while. Creditors may still contact you, and some may take legal action while you save. Late fees and interest can keep adding to your enrolled accounts until they are settled.`].map((t) => h('p', null, t)))),
        h('label', { class: 'check' }, c[0], h('span', null, 'I have read and understand the program agreement and all program materials.')),
        h('label', { class: 'check' }, c[1], h('span', null, 'I consent to sign electronically and to receive documents electronically (E-Sign Consent).')),
        h('label', { class: 'check' }, c[2], h('span', null, `I authorize ${B.name} to open a dedicated account for me and to set up the monthly deposits I choose next.`)),
        h('div', null, h('div', { class: 'flabel' }, 'Type your full name to sign'), sig, err)],
        btn: 'Sign agreement',
        ready: () => c.every((x) => x.checked) && sig.value.trim().length >= 3,
        get: () => { if (c.some((x) => !x.checked)) { err.textContent = 'Please check all three boxes'; return null; } if (sig.value.trim().length < 3) { err.textContent = 'Type your full name to sign'; return null; } return { sig: sig.value.trim() }; },
        sample: async (wait) => { for (const x of c) { await wait(reduced() ? 0 : 400); await wait.show(x); x.checked = true; } await wait.show(sig,120); sig.classList.add('sample-writing'); try { sig.value=''; for (const ch of (D().first + ' ' + D().last)) { sig.value += ch; await wait(reduced() ? 0 : 55); } } finally { sig.classList.remove('sample-writing'); } } };
    },
  });
  if (!v) return; subDone('sign');
});
step('enroll', async () => {
  S.liv = true; await needFit(); const o = D().offer;
  await livSay(['Nice! Almost there. Now connect the bank account your deposits will come from. Then tell me about your payday. We schedule every deposit for the first business day <b>after</b> you get paid, so the money is already there.']);
  const v = await ask({ route: 'bank-and-payday',
    summary: (v) => v.bank + ' · first deposit ' + v.date,
    build: () => {
      let bank = null, freq = null, pay = null, plan = null;
      const linkBox = h('div', { class: 'linked', hidden: true });
      const connectBtn = h('button', { type: 'button', class: 'btn ghost', id: 'plaidBtn', onclick: async () => { const r = await plaidLink('enroll'); if (r) { bank = r; linkBox.hidden = false; connectBtn.hidden = true; linkBox.replaceChildren(bankMark(r.replace(/ (Checking|Savings) .+$/, '')), h('span', { class: 'lk' }, h('b', null, r), h('small', null, 'Linked')), h('button', { type: 'button', class: 'lnk', onclick: () => { connectBtn.click(); } }, 'Change')); card_sync(); } } }, h('span', { class: 'ico', html: icon('lock', 16) }), 'Connect your bank');
      const card_sync = () => { const c = connectBtn.closest('.card'); if (c && c._sync) c._sync(); };
      const today = new Date(), isoMin = PD.iso(today), isoMax = PD.iso(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 45));
      const msg = h('div', { class: 'hint', role: 'status', 'aria-live': 'polite' });
      const expl = h('div', { class: 'mint', hidden: true });
      const dateIn = h('input', { type: 'date', class: 'inp', id: 'payNext', min: isoMin, max: isoMax, 'aria-describedby': 'payMsg' }); msg.id = 'payMsg';
      const upd = () => {
        const d = PD.parseIso(dateIn.value), bad = dateIn.value ? PD.checkPayday(d, today) : null; plan = null; expl.hidden = true; msg.textContent = '';
        if (bad) msg.textContent = bad === 'past' ? 'Pick your next payday, today or later.' : bad === 'far' ? 'Pick a payday within the next 45 days. If yours is later, choose the one before it.' : 'Enter a valid date.';
        else if (d && freq) {
          const s = PD.monthlyDrafts({ nextPayday: d, freq, count: 3, today }), first = s[0];
          plan = { freq, payday: PD.iso(d), first: PD.iso(first.draft), date: PD.fmtLong(first.draft) };
          expl.hidden = false; expl.replaceChildren(h('span', { class: 'ico', html: icon('check', 18) }), h('span', null, h('b', null, 'First deposit: ' + PD.fmtLong(first.draft)), h('br'), `The first business day after your payday (${PD.fmtLong(first.payday)}). After that, the business day after your payday each month: ${s.slice(1).map((x) => PD.fmtShort(x.draft)).join(' · ')}.`));
        }
        card_sync();
      };
      const fb = PD.FREQS.map((f) => h('button', { type: 'button', class: 'opt', onclick: (e) => { freq = f.id; fb.forEach((x) => x.classList.remove('on')); e.currentTarget.classList.add('on'); upd(); } }, f.label));
      dateIn.addEventListener('input', upd); dateIn.addEventListener('change', upd);
      return { nodes: [h('div', null, h('div', { class: 'flabel' }, 'Your bank'), connectBtn, linkBox),
        h('div', null, h('div', { class: 'flabel' }, 'How often are you paid?'), h('div', { class: 'choice' }, fb)),
        h('div', null, h('label', { class: 'flabel', for: 'payNext' }, 'When is your next payday?'), dateIn, msg, h('div', { class: 'hint' }, 'Weekends and bank holidays are skipped. A payday on a weekend or holiday counts as the business day before.')),
        expl,
        h('div', { class: 'mint secure' }, h('span', { class: 'ico', html: icon('lock', 18) }), `Your deposit: ${money(o.monthly)} a month.`)],
        btn: 'Confirm deposit plan', ready: () => !!(bank && plan), get: () => (bank && plan ? Object.assign({ bank }, plan) : null),
        sample: async (wait) => { await wait(reduced() ? 0 : 500); await wait.show(connectBtn); connectBtn.click(); await plaidAuto(wait); await wait(reduced() ? 0 : 500); await wait.show(fb[1]); fb[1].click(); const fri = new Date(today); fri.setDate(fri.getDate() + ((5 - fri.getDay() + 7) % 7 || 7) + 7); await wait.show(dateIn, 120); dateIn.value = PD.iso(fri); upd(); } };
    },
  });
  if (!v) return; D().plan = v;
  if (NOW) {
    const mo = Math.round(o.monthly), opts = [...new Set([NOW, 25, 100, mo].filter((x) => x >= NOW && x <= mo && x <= 5000))].sort((x, y) => x - y).slice(0, 4);
    await livSay([`One last thing, so your plan starts today and not later. Make a first deposit now. Even <b>${money(NOW)}</b> gets you started, and it goes into your own dedicated account and counts toward your program.`, 'If you can add more, it helps. The sooner your account reaches critical mass, the sooner we can start negotiating your first settlement. Your regular deposits still follow your payday.']);
    const f = await ask({
      summary: (x) => money(x.now) + ' deposited today',
      build: () => {
        let amt = NOW, paid = false, pending = false, failed = false, busy = false, tries = 0;
        const out = h('div', { class: 'mint', hidden: true, role: 'status', 'aria-live': 'polite' });
        const WARM = ['Done. That first deposit is in, and your plan is already moving.', 'Got it. Your account is open for business.', 'That is in. You have started, and that is the hardest part.'];
        const sync = () => { const c = go.closest('.card'); if (c && c._sync) c._sync(); };
        const CHK = '<svg class="dep-chk" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" pathLength="1"/></svg>';
        const show = (ic, a, b) => { out.hidden = false; out.replaceChildren(h('span', { class: 'ico', html: ic === 'check' ? CHK : icon(ic, 18) }), h('span', null, h('b', null, a), h('br'), b)); };
        const go = h('button', { type: 'button', class: 'btn ghost', 'data-vo': 'first-deposit-now', onclick: async () => {
          if (busy || paid) return; busy = true; go.disabled = true;
          // a transfer needs Face ID; speech or a tap alone never authorizes it
          let C = window.__fdCopy; if (!C) { try { C = await (await fetch('/fdr/test/dex/voice/copy.en.json')).json(); } catch (_) { C = null; } window.__fdCopy = C; }
          let ok = false;
          try { const K = await import('./voice/confirm.js?v=voice59'); ok = C ? await K.verify(C, go) : 'simulated'; } catch (_) { ok = 'simulated'; }
          if (!ok) { busy = false; go.disabled = false; return; }
          const sim = T ? null : params.get('depositsim');
          tries++;
          if (sim === 'failall' || (sim === 'fail' && tries === 1)) { failed = true; chips.forEach((c) => { c.disabled = true; }); go.textContent = 'Try again with Face ID'; if (!out.hidden && out.dataset.k === 'fail') { out.removeAttribute('role'); out.removeAttribute('aria-live'); } else { out.dataset.k = 'fail'; } show('lock', `Your ${money(amt)} deposit didn’t go through.`, `Your ${money(o.monthly)} deposit is still scheduled for ${v.date}.`); busy = false; go.disabled = false; sync(); return; }
          failed = false;
          if (sim === 'pending') { pending = true; show('lock', 'We’re checking your deposit.', 'You can continue. We’ll let you know when it lands.'); }
          else { paid = true; show('check', money(amt) + ' received (simulated)', WARM[Math.floor(Math.random() * WARM.length)] + ' It is in your dedicated account. No real money moves in this prototype.'); }
          go.hidden = true; chips.forEach((c) => { c.disabled = true; }); busy = false; sync();
        } }, 'Deposit ' + money(amt) + ' now');
        const val = h('div', { class: 'v hl' }, money(amt));
        const chips = opts.map((x) => h('button', { type: 'button', class: 'opt' + (x === amt ? ' on' : ''), 'data-vo': 'first-deposit-amt-' + x, onclick: () => { amt = x; chips.forEach((c, i) => c.classList.toggle('on', opts[i] === x)); val.textContent = money(x); go.textContent = 'Deposit ' + money(x) + ' now'; } }, money(x)));
        return { nodes: [h('div', { class: 'fig main' }, h('div', { class: 'k' }, 'First deposit, today'), val),
          h('div', null, h('div', { class: 'flabel' }, 'How much would you like to start with?'), h('div', { class: 'choice' }, chips), h('div', { class: 'hint' }, 'The sooner your account reaches critical mass, the sooner we can start your first settlement. Any amount helps, and more gets you there faster.')),
          h('div', { class: 'frow' }, h('span', null, 'From'), h('b', null, v.bank)), h('div', { class: 'frow' }, h('span', null, 'To'), h('b', null, 'Your dedicated account, in your name')),
          go, out, h('div', { class: 'hint' }, 'Prototype only: no real money moves.')],
          btn: 'Continue enrollment', ready: () => paid || pending || failed, get: () => (paid || pending ? { now: amt, pending } : failed ? { now: 0 } : null),
          sample: async (wait) => { await wait(reduced() ? 0 : 500); await wait.show(go); go.click(); for (let i = 0; i < 120 && !(paid || pending || failed); i++) { await wait(150); const sb = document.querySelector('[data-vo="faceid"] [data-vo="sheet-primary"]'); if (sb) { await wait(reduced() ? 0 : 600); sb.click(); await wait(300); }  } await wait(reduced() ? 0 : 400); } };
      },
    });
    if (!f) return; D().plan.now = f.now; D().plan.nowPending = !!f.pending; D().plan.nowDate = PD.fmtLong(new Date());
  }
  subDone('bank');
});
step('enroll', async () => {
  S.liv = true; const o = D().offer, p = D().plan;
  if (T) { setRoute('enrolled'); }
  subDone('welcome'); S.stageDone.push('enroll'); S.stage = STAGES.length; renderRoad();
  banner("You're enrolled");
  await livSay([
    `<strong style="font-size:1.25em;letter-spacing:-.02em">You’re enrolled, ${esc(firstName())}!</strong>`,
    `Welcome to ${B.id === 'fdr' ? 'Freedom Debt Relief' : 'Achieve’s debt relief program'}. ${p.now ? `Your first deposit of <b>${money(p.now)}</b> ${p.nowPending ? 'is being checked' : 'is in'}. Your first regular deposit of <b>${money(o.monthly)}</b>` : `Your first deposit of <b>${money(o.monthly)}</b>`} is scheduled for <b>${esc(p.date)}</b>, the first business day after your payday. Every deposit after that follows the same rule, so it lands right after you get paid.`,
    'Before then, we’ll set up your account and introduce you to your team. Tell us right away if you receive any legal papers.'
  ]);
  const t = turnEl(''); if (T) t.dataset.route = 'enrolled';
  const hours = B.dc.hours ? h('div', { style: { marginTop: '8px' } }, B.dc.hours.map(([d, hrs]) => h('div', { class: 'hr', style: { display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', color: 'var(--mut)', padding: '2px 0' } }, d, h('b', { style: { color: 'var(--ink)' } }, hrs)))) : null;
  t.append(h('div', { class: 'card in enrollment-complete' },
    h('div', { class: 'summit-view', 'aria-hidden': 'true' }),
    h('div', { class: 'sec-title' }, 'What happens next'),
    h('div', { class: 'tl', style: { marginTop: '18px' } }, ...[['check', 'Today', 'Your agreement is signed and your account is being opened.'], ['chat', 'Within a day', 'A specialist reaches out to welcome you and answer anything on your mind.'], ...(p.now ? [['check', p.nowDate, `First deposit in · ${money(p.now)}${p.nowPending ? ' · Deposit pending' : ''}`], ['card', p.date, `Payday deposit · Scheduled · ${money(o.monthly)}`]] : [['card', p.date, `Your first deposit of ${money(o.monthly)}.`]]), ['star', 'Then', 'Settlements begin, each one sent to you to approve before any money moves.'], ['sparkle', `About ${o.term} months`, 'Your enrolled debts are resolved and you are on your way to debt free. Timing depends on your creditors.']].map(([ic, t, d], i) => h('div', { class: 'tl-i' + (i === 0 ? ' now' : ''), style: { '--d': (i * 0.35) + 's' } }, h('span', { class: 'tl-dot' }, h('span', { class: 'ico', html: icon(ic, 15, 2) })), h('div', { class: 'tl-b' }, h('b', null, t), h('span', null, d))))),
    h('button', { type: 'button', class: 'btn cta-big', id: 'dashBtn', onclick: dashHandoff }, 'Go to your account', h('span', { class: 'ico', html: icon('up', 20, 2.4) })),
    h('div', { class: 'soft', style: { marginTop: '16px' } }, h('b', null, 'Questions? '), `Call ${B.dc.phone}.`, hours)));
  const foot = h('div', { class: 'foot' }, h('div', { class: 'legal' }, L.footer.map((x) => h('p', null, x)))); t.append(foot);
  follow();
  // Treat the handoff like every other CTA, including pause and resume.
  const btn=$('#dashBtn'),card=btn.closest('.card'),built={sample:async()=>{}};
  S.cur={card,btn,built,g:S.gen};
  autoRun(card,btn,built,S.gen);
});

/* ---------- bank holidays and the Plaid-style link (mock) ---------- */
const BASE = '/fdr/test/', ACCT = BASE + 'account/';
const onAcct = () => /\/account(\/|$)/.test(location.pathname);
function dashHandoff() {
  S.cur=null; EDIT.locked = true; setFF(false); $$('.ans-edit', stream).forEach((b) => b.remove());
  if(B.id==='achieve1') { try { sessionStorage.removeItem('achieve-demo'); } catch {} }
  saveTest();
  if (!onAcct()) history.pushState({ acct: 1 }, '', ACCT);
  openHub({ B, data: D(), plaidLink, plaidAuto, firstName, setAuto });
}

/* ---------- running the flow ---------- */
async function run(from) {
  const g = ++S.gen;
  for (let i = from; i < flow.length; i++) {
    if (g !== S.gen) return;
    EDIT.fi = i; EDIT.n = 0; EDIT.marks.set(i, tail.previousElementSibling); EDIT.snaps.set(i, { stage: S.stage, done: S.stageDone.slice(), subs: S.subDone.slice(), liv: S.liv });
    const f = flow[i]; const si = stageIdx(f.stage);
    if (si !== S.stage && si > S.stage) { S.stage = si; }
    renderRoad();
    try { window.DexAnalytics && window.DexAnalytics.setStep(f.stage + '-' + i, f.stage); } catch (_) {}
    let r;
    try { r = await f.fn(); }
    catch (err) {
      /* One step failing must never strand someone: say so plainly, keep their answers, and let them move on (auto-play moves on by itself). */
      console.error('dex step failed', f.stage, err);
      if (g !== S.gen) return;
      S.fails = (S.fails || 0) + 1;
      try { window.DEX_LAST_ERROR = String((err && err.stack) || err); } catch (e) { /* ignore */ }
      await livSay([S.fails > 2 ? 'I am sorry, something is not working on my side. Please reload this page; your answers on this device are kept.' : 'Sorry, something went wrong on my side. Your answers are saved. Let us keep going.']).catch(() => {});
      if (S.fails <= 2) { await ask({ summary: () => 'Continue', build: () => ({ nodes: [], btn: 'Continue', get: () => ({}), sample: async (wait) => { await wait(reduced() ? 0 : 1200); } }) }).catch(() => {}); }
      else return;
      r = undefined;
    }
    if (g !== S.gen) return;
    S.fails = 0;
    if (r === 'stop') return;
    const next = flow[i + 1];
    if (next && next.stage !== f.stage && !S.stageDone.includes(f.stage)) { S.stageDone.push(f.stage); S.stage = stageIdx(next.stage); if (f.stage === 'start') banner('Stage 1 complete'); if (f.stage === 'verify') banner('You are verified'); renderRoad(); }
  }
}
let booting = false;
function reset(stage, noRun) {
  closeHub();
  if (!booting && onAcct()) history.pushState({}, '', BASE);
  EDIT.log.clear(); EDIT.replay = false; EDIT.locked = false; EDIT.n = 0; setFF(false);
  S.gen++; S.human = false; S.humanBack = null; S.handoffDone = false; S.hitl = 'chat'; document.body.dataset.human = 'off'; { const hb = $('#hBar'); if (hb) hb.hidden = true; } document.querySelector('.hcall')?.remove(); S.stageDone = []; S.subDone = []; S.stage = 0; S.liv = false; S.data = {}; lastPct = 0;
  $$('.turn, .msg, .stage-banner', stream).forEach((e) => e.remove());
  stream.scrollTop = 0;
  let from = 0;
  if (stage) {
    Object.assign(S.data, SAMPLE, { debts: FOUND.map((d) => ({ ...d })), total: 38800, hardship: { text: 'I got sick and was out of work for months, and the medical bills piled up.', cat: 'Medical bills or illness', reason: 'Medical bills or illness' }, why: { text: 'It will mean I can finally breathe and feel back in control.', theme: 'Peace of mind' }, after: { text: 'Save for a down payment on a home for my family.', goal: 'Buy a home' }, commit: { text: 'I will stop eating out and pick up extra weekend shifts.', kind: 'Everyday spending' }, goal: 'Buy a home' });
    const idx = stageIdx(stage); for (let i = 0; i < idx; i++) { S.stageDone.push(STAGES[i].id); STAGES[i].subs.forEach(([id]) => S.subDone.push(id)); }
    S.stage = idx; from = flow.findIndex((f) => f.stage === stage);
    if (idx >= 3) { S.data.b = { employ: 'Full-time', income: '5000', other: '0', housing: '2000', transport: '400', food: '350', utilities: '250', misc: '0', otherdebt: '0' }; }
    if (idx >= 5) { S.data.term = M.recTerm(38800); S.data.offer = M.program(38800, S.data.term); }
    if (idx >= 1) S.liv = idx >= 2 && stage !== 'debts';
  }
  renderRoad(); if (!noRun) run(from);
}

/* ---------- the assistant dock ---------- */
const o = () => D().offer;
const KB = [
  [/fee|cost|price|charge|pay for|how much (do|will) (i|you)/i, () => `There are no upfront fees. ${B.name} earns a fee only when a debt is settled and you have approved the settlement. ${o() ? `The total in your offer, ${money(o().total)} over ${o().term} months, already includes fees, with 0% interest.${(() => { const k = FEES.snapshot(debtTotal(), o()); return k && k.ok ? ' ' + FEES.feeSummary(k, fitCtx()).filter((x, i) => i === 0 || i === 2).join(' ') : ''; })()}` : 'Any estimate we show you already includes fees.'}`],
  [/how long|how many months|timeline|how soon|when.*(done|finish|free)/i, () => `Most programs run about two to four years. ${o() ? `Yours is estimated at ${o().term} months.` : 'We will estimate yours once we know your debts and budget.'} Some accounts settle earlier. It depends on your creditors and on keeping up your deposits.`],
  [/credit|score|fico/i, () => `Checking your options is a soft check and does not affect your score. Settling debts for less than you owe will likely lower your credit score for a while, and creditors may report late payments, call you or sue while you save. When accounts are settled they are resolved in full. Many people rebuild afterward, but nothing is guaranteed.`],
  [/fail|can.?t keep|miss|stop|quit|cancel|leave|what if/i, () => `Not every client completes the program, often because they cannot keep up deposits. If things change, tell us early and a specialist can talk through options, such as adjusting the plan. Debts that are not settled stay owed, and fees and interest may have grown. Talk to a person for the details of your situation.`],
  [/meanwhile|in the meantime|still pay|keep paying|collector|call me|sued|lawsuit|legal/i, () => `A specialist will confirm what to do for each account when you enroll. Your housing, utilities and food are not part of the program, so keep paying those. If you get legal papers or a lawsuit notice, tell us right away and do not ignore them. Creditors may keep contacting you during the program.`],
  [/where.*(money|deposit)|account|fdic|safe|my money/i, () => `Your deposits go into a dedicated, FDIC-insured account in your name. You control it and can see it any time. Settlements are paid from that account only after you approve each one.`],
  [/secure|privacy|private|data|ssn|social/i, () => `Your information is encrypted and used only to verify you, check your options and open your account. ${B.name} does not sell it for marketing, and your text opt-in is not shared with third parties for marketing.`],
  [/qualif|eligible|eligib|minimum|requirement/i, () => `Programs generally start at ${money(B.minDebt)} in unsecured debt, like credit cards, personal loans and medical bills. Mortgages, auto loans and federal student loans cannot be included, and the program is not available in every state.`],
  [/why.*ask|why do you need/i, () => `I ask so the program fits your real budget and goals, not just your balances. You can skip anything optional, and a person can take over any time.`],
  [/loan|consolidat/i, () => `${B.name} is not a loan. A loan swaps one debt for another. Debt relief aims to settle what you owe for less than the full balance. If a loan would fit you better, a specialist can talk that through with you.`],
  [/person|human|agent|speak|call|consultant|specialist|talk/i, () => `Of course. You can talk to a person right now with the “Talk to a person” link under this chat, or call ${B.dc.phone}. Your progress here will not be lost.`],
];
const SUGG = window.DEX.product ? ['How does this work?', 'What happens to my information?', 'How do goals work?'] : ['Is this a loan?', 'What does it cost?', 'How long will it take?', 'How will this affect my credit?', 'What if I can’t keep up?', 'Where does my money sit?'];
// Keep the same questions in the desktop popover and the mobile bottom sheet.
const sugg = $('#sugg');
const qLabel=()=>document.body.dataset.lang==='es'?'Preguntas sugeridas':'Suggested questions';
const trigger=h('button',{type:'button',id:'questionsToggle','aria-controls':'sugg','aria-expanded':'false','aria-label':qLabel(),title:qLabel()},h('span',{class:'qm','aria-hidden':'true'},'?'));
new MutationObserver(()=>{const l=qLabel();trigger.setAttribute('aria-label',l);trigger.title=l}).observe(document.body,{attributes:true,attributeFilter:['data-lang']});
const picker=h('div',{class:'question-picker'},trigger,sugg);
$('.dock-row').prepend(picker);
function toggleQuestions(open){
  trigger.setAttribute('aria-expanded',String(open));
  sugg.hidden=!open;
}
toggleQuestions(false);
trigger.onclick=()=>toggleQuestions(sugg.hidden);
SUGG.forEach(s=>sugg.append(h('button',{type:'button',onclick:()=>{
  if(!sugg.hidden){toggleQuestions(false);trigger.focus({preventScroll:true})}
  ask2(s);
}},s)));
picker.onkeydown=e=>{
  if(e.key==='Escape'&&!sugg.hidden){toggleQuestions(false);trigger.focus({preventScroll:true})}
};
for(const event of ['pointerdown','focusin'])document.addEventListener(event,e=>{
  if(!sugg.hidden&&!picker.contains(e.target))toggleQuestions(false);
});
matchMedia('(max-width:899px)').addEventListener('change',()=>toggleQuestions(false));
document.head.append(h('style',null,`
.dex .demo-contact{display:flex;align-items:center;overflow:hidden;white-space:nowrap;cursor:text}
@media(min-width:900px) and (max-width:1320px){.dex .dock{padding-bottom:62px}}
.dex .sample-writing{border-color:var(--ind);box-shadow:0 0 0 3px var(--ind-a)}
.dex .question-picker{position:relative;flex:none}
.dex #questionsToggle{display:grid;place-items:center;width:46px;height:46px;min-width:46px;min-height:46px;padding:0;border:0;border-radius:50%;font:800 20px/1 var(--font);background:var(--ind-t);color:var(--ind);cursor:pointer}
.dex #questionsToggle:hover{background:var(--ind-m)}
.dex #questionsToggle:focus-visible{outline:3px solid var(--ind);outline-offset:3px}
.dex #questionsToggle[aria-expanded=true]{background:var(--ind);color:#fff}
.dex #sugg[hidden]{display:none}
.dex #sugg:not([hidden]){position:absolute;z-index:20;bottom:calc(100% + 12px);left:0;display:grid;gap:0;margin:0;padding:7px;width:300px;max-height:55dvh;overflow:auto;background:white;border:1px solid var(--line);border-radius:18px;box-shadow:0 12px 36px #17274422}
.dex #sugg button{border:0;border-radius:10px;color:var(--ink);padding:12px 13px;text-align:left;font:550 14px var(--font)}
.dex #sugg button:hover,.dex #sugg button:focus-visible{background:var(--ind-t);color:var(--ind)}
.dex .dock-row .ask,.dex .ask input{min-width:0}
@media(max-width:899px){.dex .question-picker{display:none}}
`));
mobileHelp(sugg);
async function ask2(text) {
  const t = (text || '').trim(); if (!t) return; $('#askInput').value = ''; openLiv();
  userSay(t);
  const covered = () => !!(document.querySelector('.hb') || document.querySelector('dialog[data-vo="layer"][open]')); // stream is hidden: mirror typed turns into the layer history
  const kept = covered() && window.DEX.voiceTurn ? window.DEX.voiceTurn('user', t) : null; // false: sensitive, so its reply is not mirrored either
  import('./voice/helpline.js?v=voice59').then((m) => { if (m.DISTRESS_RE.test(t)) m.showHelpline(); });
  if (S.human) { humanChat(t); return; } // a person is on: this message goes to them, not to Liv
  if (HUMAN.ask.test(t) && !window.DEX.product) { startHandoff({ channel: 'chat' }); return; } // an explicit ask is honored at once
  const hit = KB.find(([re]) => re.test(t));
  const ans = window.DEX.product ? (/goal|peak/i.test(t)?'Choose a first goal and two more to follow. You can update them from My climb.':/credit|information|privacy/i.test(t)?'You can review the details before you continue.':'Follow the questions in Your path. You can pause, review your terms and choose whether to continue.') : hit ? hit[1]() : `Good question. I can help with the basics, such as cost, timeline, credit impact, and where your money sits. A person can answer anything else. Use “Talk to a person” and they can pick up from here.`;
  if (kept !== false && covered() && window.DEX.voiceTurn) window.DEX.voiceTurn('liv', String(ans).split('<').join(' <').replace(/ <[^>]*>/g, ' ').trim());
  await livSay(esc(ans), h('div', { style: { marginTop: '8px' } }, h('button', { class: 'lnk', type: 'button', onclick: () => { const c = $$('.card', stream).pop(); (c || stream.lastElementChild).scrollIntoView({ block: 'center', behavior: smooth() }); } }, 'Back to your step'))); follow();
}
$('#askForm').addEventListener('submit', (e) => { e.preventDefault(); userPause(); ask2($('#askInput').value); });

/* ---------- talk to a person (never a dead end) ---------- */
function openHuman(opts) {
  const d = B.dc; const loan = opts && opts.loan === true;
  $('#humanBox').innerHTML = `<h3>Talk to a person</h3><p class="sub in" style="margin:0 0 4px">${loan ? `Hoping for a loan? A specialist can explain your options, including whether a loan or a debt relief plan fits you better, and can point you to lending if that is the better fit. Nothing is decided on this call.` : `A specialist can pick up right where you left off. Your progress stays saved.`}</p>
    ${window.DEX.product ? '' : `<button class="btn" type="button" id="humanChat">Chat with a person now</button><button class="btn line" type="button" id="humanCall" style="margin-top:10px">Talk to a person by phone</button><p class="help" style="text-align:center;margin:10px 0 2px">Prototype: the person is simulated.</p>`}
    <a class="btn tel-big" href="tel:${d.href}">Call ${d.phone}</a>
    ${d.hours ? '<b style="font-size:14px">Hours of operation</b>' + d.hours.map(([a, b]) => `<div class="hr"><span>${a}</span><b>${b}</b></div>`).join('') : ''}
    <button class="btn line" type="button" id="humanClose" style="margin-top:16px">Back to my enrollment</button>`;
  $('#humanModal').hidden = false; $('#humanClose').addEventListener('click', () => { $('#humanModal').hidden = true; });
  const hc = $('#humanChat'), hk = $('#humanCall');
  if (hc) hc.addEventListener('click', () => { $('#humanModal').hidden = true; startHandoff({ channel: 'chat' }); });
  if (hk) hk.addEventListener('click', () => { $('#humanModal').hidden = true; startHandoff({ channel: 'call' }); });
}

/* ---------- human hand-off (Human in the loop, simulated) ----------
   Rules and wording live in core/human.js. Flow: Liv passes control (and the context), a person joins with a clearly different look,
   then hands back; Liv recaps and the journey resumes at the exact step. In auto-play one believable worry happens in the honest part. */
const HP_ = HUMAN.persona;
function handCtx(about) {
  const cur = STAGES[Math.min(S.stage, STAGES.length - 1)], sub = cur.subs.find(([id]) => !S.subDone.includes(id));
  const o2 = D().offer;
  return { first: firstName(), where: about || (sub ? sub[1].toLowerCase() : cur.label.toLowerCase()), plan: o2 ? `${money(o2.monthly)} a month for ${o2.term} months` : '' };
}
const hAvatar = () => h('span', { class: 'mav hav', 'aria-hidden': 'true' }, HP_.initial);
function handBanner(text, kind) {
  const b = h('div', Object.assign({ class: 'stage-banner hand-banner ' + (kind || '') }, kind === 'joined' || kind === 'ai' ? { role: 'status' } : {}), h('span', { class: 'ico', html: icon(kind === 'ai' ? 'check' : 'phone', 18, 2.6) }), text);
  stream.insertBefore(b, tail); requestAnimationFrame(() => b.classList.add('in')); follow(); return b;
}
async function humanSay(text) {
  const g = S.gen;
  const m = h('div', { class: 'msg bot human' }, hAvatar(), h('div', { class: 'mb' }, h('span', { class: 'hname' }, HP_.name), h('span', { class: 'dots' }, h('i'), h('i'), h('i'))));
  stream.insertBefore(m, tail); requestAnimationFrame(() => m.classList.add('in')); follow();
  await sleep(reduced() ? 0 : 1100 + Math.min(900, text.length * 5));
  if (g !== S.gen) return m;
  const mb = m.querySelector('.mb'); mb.querySelector('.dots')?.remove(); mb.append(h('p', null, text)); follow();
  await sleep(reduced() ? 0 : 500 + Math.min(1200, text.length * 6));
  return m;
}
function setHumanUI(on) {
  document.body.dataset.human = on ? 'on' : 'off';
  $('#hBar').hidden = !on; $('#hBarT').textContent = HUMAN.ui.bar(HP_); $('#hBarAv').textContent = on ? HP_.initial : ''; { const l = $('#hBarL'); l.replaceChildren(h('img', { src: '/fdr/test/dex/voice/assets/person.svg', alt: '', width: 16, height: 16 }), personLabel()); }
  $('#hBarBack').onclick = () => S.humanBack && S.humanBack();
  $('#askInput').placeholder = on ? HUMAN.ui.placeholder(HP_) : 'Ask a question...';
  const note = document.querySelector('.aiNote'); if (note) note.textContent = on ? HUMAN.ui.note : 'AI can make mistakes. Check important info.';
}
function humanChat(t) { // a typed message while the person is on (manual)
  S.humanTopics = [...new Set([...(S.humanTopics || []), ...humanTopics(t).map((x) => x.label)])];
  S.humanTurns = (S.humanTurns || 0) + 1; const n = S.humanTurns;
  const reply = n > 2 && !humanTopics(t).length ? HUMAN.nudge : humanReply(t);
  humanSay(reply).then(() => { if (n === 2 && S.human) humanSay(HUMAN.nudge); });
}
async function typeAsk(text, g) { // auto-play types the worry into the real chat field, then sends it
  const inp = $('#askInput'); inp.value = ''; inp.classList.add('sample-writing');
  try { for (const ch of text) { if (g !== S.gen || !S.auto) return false; inp.value += ch; await sleep(reduced() ? 0 : 34); } await sleep(reduced() ? 0 : 450); } finally { inp.classList.remove('sample-writing'); }
  inp.value = ''; return g === S.gen && S.auto;
}
function callSheet() {
  const el = h('div', { class: 'hcall', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Call with a person' });
  el.innerHTML = `<div class="hcall-in"><div class="hcall-av" aria-hidden="true"><span>${HP_.initial}</span><i></i><i></i></div>
    <h3 id="hcName">${esc(B.name)} specialist</h3><p class="hcall-st" id="hcSt" role="status">Calling…</p>
    <div class="hcall-wave" aria-hidden="true">${'<b></b>'.repeat(9)}</div>
    <div class="hcall-cap" id="hcCap" aria-live="polite"></div>
    <button class="btn hcall-end" id="hcEnd" type="button">${HUMAN.ui.callEnd}</button><p class="help" style="text-align:center;margin:0">Prototype: the person is simulated.</p></div>`;
  document.body.append(el); requestAnimationFrame(() => el.classList.add('in')); return el;
}
async function callPerson(g, o) {
  const el = callSheet(), st = $('#hcSt', el), cap = $('#hcCap', el); let ended = false, secs = 0, tick = 0;
  const done = new Promise((r) => { $('#hcEnd', el).onclick = () => { ended = true; r(); }; });
  S.humanBack = () => { ended = true; };
  const wait = async (ms) => { const t0 = performance.now(); while (performance.now() - t0 < ms && !ended && g === S.gen) await sleep(60); };
  await wait(reduced() ? 300 : 2300);
  if (!ended) {
    el.classList.add('live'); $('#hcName', el).textContent = HP_.name + ' · ' + HP_.role; st.textContent = '00:00 · ' + HUMAN.label;
    tick = setInterval(() => { secs++; st.textContent = String(Math.floor(secs / 60)).padStart(2, '0') + ':' + String(secs % 60).padStart(2, '0') + ' · ' + HUMAN.label; }, 1000);
    const lines = HUMAN.script.call;
    for (const ln of lines) {
      if (ended || g !== S.gen) break;
      if (!S.auto && !o.script) { /* manual: same short call, the person can hang up at any point */ }
      cap.replaceChildren(h('span', { class: ln.person ? 'who p' : 'who y' }, ln.person ? HP_.name : 'You'), ' ' + (ln.person || ln.you));
      el.classList.toggle('speaking-p', !!ln.person);
      await wait(reduced() ? 400 : 1800 + (ln.person || ln.you).length * 38);
    }
    clearInterval(tick);
    if (!ended) await wait(500);
  }
  clearInterval(tick); el.classList.remove('in'); await sleep(reduced() ? 0 : 300); el.remove(); void done;
}
async function startHandoff(o = {}) {
  if (S.human) return; S.human = true; S.humanTurns = 0; S.humanTopics = o.topics ? [...o.topics] : [];
  const g = S.gen, channel = o.channel || 'chat', c = handCtx(o.about); openLiv(); S.liv = true; TK('liv_human_handoff', { step_id: (S.stage != null && STAGES[S.stage] ? STAGES[S.stage].id : 'unknown') });
  try {
    await livSay(HUMAN.aiHandsOff(esc(c.first), esc(c.where), channel));
    if (g !== S.gen) return;
    const cb = handBanner(channel === 'call' ? HUMAN.ui.connectingCall : HUMAN.ui.connectingChat, 'conn'); await sleep(reduced() ? 0 : 1700);
    if (channel === 'call') {
      window.DEX.voiceEnd && window.DEX.voiceEnd();
      await callPerson(g, o); if (g !== S.gen) return;
      handBanner('Call ended', 'call');
      S.humanTopics = [...new Set([...S.humanTopics, ...(o.script === false ? [] : [HUMAN.topics[0].label])])];
    } else {
      cb.remove(); setHumanUI(true); handBanner(HUMAN.ui.joined(HP_), 'joined');
      const back = new Promise((r) => { S.humanBack = r; });
      await humanSay(HUMAN.hello(HP_, c)); if (g !== S.gen) return;
      if (o.script) {
        for (const ln of HUMAN.script.chat) {
          if (!S.auto || g !== S.gen) break;
          if (!await typeAsk(ln.you, g)) break;
          userSay(ln.you); S.humanTopics = [...new Set([...S.humanTopics, ...humanTopics(ln.you).map((x) => x.label)])];
          await humanSay(ln.person); if (g !== S.gen) return;
        }
        if (S.auto && g === S.gen) { await sleep(reduced() ? 0 : 600); S.humanBack(); }
      }
      await back; if (g !== S.gen) return;
      await humanSay(HUMAN.handbackLine); if (g !== S.gen) return;
      setHumanUI(false);
    }
    handBanner(HUMAN.ui.backWithAi, 'ai'); await sleep(reduced() ? 0 : 500);
    const again = h('div', { style: { marginTop: '8px' } }, h('button', { class: 'lnk', type: 'button', onclick: () => { const cc = $$('.card', stream).pop(); (cc || stream.lastElementChild).scrollIntoView({ block: 'center', behavior: smooth() }); } }, 'Back to your step'));
    await livSay(HUMAN.recap({ ...c, first: esc(c.first), where: esc(o.resume || c.where) }, S.humanTopics), again);
  } finally { if (g === S.gen) { S.human = false; S.humanBack = null; S.handoffDone = true; setHumanUI(false); } else { document.body.dataset.human = 'off'; } }
}
window.DEX.handoff = (channel) => startHandoff({ channel: channel || 'call' });
/* Progressive disclosure: the human link appears the moment Liv is opened (focus, first message, or voice), never as a persistent CTA. */
function openLiv() { if (document.body.dataset.liv === 'open') return; document.body.dataset.liv = 'open'; TK('liv_chat_start', { trigger: 'open' }); try { if (document.body.dataset.voice === undefined || document.body.dataset.voice === 'off') window.DexAnalytics.setLivMode('text'); } catch (_) {} const l = $('#humanLink'); if (l) l.hidden = false; }
window.DEX.openLiv = openLiv;
/* Voice turns join the page conversation (R-028). Returns false when the stream is covered (hub or layer open) so voice can use its own log. */
window.DEX.addTurn = (who, text) => {
  if (document.querySelector('.hb') || document.querySelector('dialog[data-vo="layer"][open]')) return false;
  const prev = tail.previousElementSibling; // the tail is a tall spacer, so "at the bottom" means the last message is in view
  const atBottom = !prev || prev.getBoundingClientRect().bottom <= stream.getBoundingClientRect().bottom + 80;
  const m = h('div', { class: 'msg ' + (who === 'user' ? 'user' : 'bot') }, who === 'user' ? null : avatar(), h('div', { class: 'mb' }, text));
  stream.insertBefore(m, tail); requestAnimationFrame(() => m.classList.add('in'));
  if (atBottom) requestAnimationFrame(() => m.scrollIntoView({ block: 'end', behavior: smooth() }));
  return true;
};
window.DEX.humanInfo = () => B.dc || null; // phone, href and hours for the in-card consultant view (helpline)
$('#humanLink').addEventListener('click', () => openHuman());
$('#askInput').addEventListener('focus', openLiv);
$('#askForm').addEventListener('submit', openLiv);
$('#humanModal').addEventListener('click', (e) => { if (e.target.id === 'humanModal') e.currentTarget.hidden = true; });

/* ---------- prototype menu ---------- */
function syncDev() {
  const sw = $('#devAuto'); if (sw) sw.textContent = 'Auto-play: ' + (S.auto ? 'on' : 'off');
  const ic = $('#devPlayIc'), b = $('#devPlay');
  if (ic) ic.innerHTML = icon(S.auto ? 'pause' : 'play', 16, 2.4);
  if (b) { b.setAttribute('aria-label', S.auto ? 'Pause auto-play' : 'Play auto-play'); b.title = S.auto ? 'Pause auto-play' : 'Play auto-play'; }
}
/* play: turn auto-play on and carry on with whatever card is waiting */
function setAuto(on) {
  if (S.auto === on) return; runID++; S.auto = on;
  for(const card of stream.querySelectorAll('.card'))card.playbackFields?.(on);
  if(on&&S.cur?.built.playbackFields)S.cur.built.sampled=false;
  syncDev(); hubAuto(on);
  if (on && S.cur && S.cur.g === S.gen && document.contains(S.cur.card)) autoRun(S.cur.card, S.cur.btn, S.cur.built, S.cur.g);
}
$('#devPlay').addEventListener('click', () => setAuto(!S.auto));
const notifyPause=playback(()=>S.auto);
function userPause(){if(S.auto){setAuto(false);notifyPause()}}
window.addEventListener('pagehide',e=>{if(!e.persisted)setAuto(false)});
// Product flows use the same transcript, progress navigation and playback clock.
let productMenu;
export function productReset(){
  setAuto(false);S.gen++;S.cur?.card._cancel?.();S.cur=null;S.liv=false;
  stopFollow();stream.replaceChildren(tail);stream.scrollTop=0;
}
export async function productQuestion({groups,title,index,form,heading,sub,cta,summary,select,jump,ready,validate,onMount,conversation}){
  const authorization=form.querySelector('[data-authorization]');
  if(authorization){
    authorization.append(
      h('div',{class:'mint secure'},h('span',{class:'ico',html:icon('lock',18)}),'We keep your personal information secure.'),
      consentBlock('By clicking “Check my credit” I give '+B.name+' my written authorization to verify my identity and obtain my credit report from Experian to evaluate my eligibility for financing and show me personalized loan options. This is a soft inquiry and does not affect my credit score.',
        'If you decide to apply, a lender may require a hard inquiry, which could affect your credit score.')
    );
  }
  productMenu={groups,jump};
  STAGES.splice(0,STAGES.length,...groups);
  S.stage=groups.findIndex(g=>g.subs.some(([n])=>n===index));
  S.stageDone=groups.slice(0,S.stage).map(g=>g.id);
  S.subDone=groups.flatMap(g=>g.subs.map(([n])=>n)).filter(n=>n<index);
  $('.road-t').textContent=title;
  renderRoad();
  S.liv=!!conversation;
  const inputs=[...form.querySelectorAll('input,select,textarea')];
  const values=new Map();
  for(const el of inputs){
    if(el.type==='checkbox'){el.closest('label').classList.add('check');continue}
    values.set(el,el.value);el.classList.add('inp');
    el.autocomplete='off';el.setAttribute('data-form-type','other');el.setAttribute('data-1p-ignore','');
    if(el.tagName==='SELECT'){
      el.required=true;
      if(!el.querySelector('option[value=""]'))el.prepend(new Option('Select',''));
    }
    el.value='';
  }
  let pick;
  const spec={q:conversation||heading,sub,summary,build(){
    const built={nodes:form,btn:cta||null,
      async beforeFold(){
        const scan=form.querySelector('.lnScan');
        if(scan){
          const status=scan.querySelector('[role=status]');
          scan.classList.add('busy');status.textContent='Matching face to ID…';
          await sleep(1650);scan.classList.remove('busy');status.textContent='Identity confirmed';
          await sleep(800);
        }
      },ready:()=>form.matches(':valid')&&(!ready||ready()),
      get(){
        if(!form.reportValidity()||validate?.()===false)return null;
        return {pick,values:Object.fromEntries(new FormData(form))};
      },
      async sample(wait){
        for(const field of form.querySelectorAll('[data-profile]')){
          const value=field.dataset.profile;
          if(field.textContent===value)continue;
          await wait.show(field.parentElement,140);
          for(const ch of value.slice(field.textContent.length)){field.firstElementChild.textContent+=ch;await wait(reduced()?0:36)}
        }
        if(select){
          const b=select();await wait.show(b);tapFx(b);await wait(350);b.click();return;
        }
        for(const el of inputs){
          if(el.type==='checkbox'){
            if(!el.checked){await wait.show(el);await wait(280);el.click();await wait(550)}
          }else if(!el.value||el.dataset.partial){
            el.dataset.partial='1';
            const text=values.get(el);
            if(el.tagName==='TEXTAREA'){
              await wait.show(el,250);
              el.classList.add('sample-writing');
              try{
                for(const ch of text.slice(el.value.length)){
                  el.value+=ch;el.dispatchEvent(new Event('input',{bubbles:true}));await wait(reduced()?0:42);
                }
              }finally{el.classList.remove('sample-writing')}
            }else if(el.type==='number'){
              await wait.show(el,180);el.value='';el.classList.add('sample-writing');
              try{for(const ch of text){el.value+=ch;el.dispatchEvent(new Event('input',{bubbles:true}));await wait(reduced()?0:65)}}
              finally{el.classList.remove('sample-writing')}
            }else await typeSample(wait,{inp:el},text);
            delete el.dataset.partial;await wait(390);
          }
        }
        await wait(520);
      }};
    for(const field of form.querySelectorAll('[data-profile]'))field.replaceChildren(Object.assign(document.createElement('span'),{textContent:S.auto?'':field.dataset.profile}));
    built.playbackFields=playing=>{
      if(!playing)for(const field of form.querySelectorAll('[data-profile]'))field.firstElementChild.textContent=field.dataset.profile;
    };
    form.onsubmit=e=>{e.preventDefault();built.submit?.()};
    form.querySelectorAll('[data-pick],[data-offer]').forEach(b=>b.onclick=()=>{
      if(!built.submit||pick)return;
      pick=b;b.classList.add('on');built.submit();
    });
    form.oninput=e=>{if(e.isTrusted)delete e.target.dataset.partial};
    requestAnimationFrame(()=>onMount?.());
    return built;
  }};
  const generation=S.gen;
  const answer=await ask(spec);
  if(!answer||!authorization||generation!==S.gen)return answer;
  await experianCheck();
  return generation===S.gen?answer:null;
}
export async function productAccount(product,goals,manual){
  if(manual)setAuto(false);
  document.title=product.name+' | Achieve';
  S.data={...SAMPLE};
  await openHub({B,data:S.data,plaidLink,plaidAuto,firstName,setAuto,product,goals,auto:S.auto});
}

function buildDev() {
  const m = $('#devMenu'); m.innerHTML = '<p><span>Prototype controls</span> · <span>No live transactions. Use test information only.</span></p>';
  m.append(h('button', { class: 'sw', id: 'devAuto', type: 'button', onclick: () => setAuto(!S.auto) }, ''));
  m.append(...speedGroup(buildDev));
  if (hubOpen()) {
    m.append(h('p', { style: { marginTop: '6px' } }, 'Jump to an account step'));
    hubScenes().forEach(([label, on], i) => m.append(h('button', { type: 'button', class: on ? 'on' : '', onclick: () => { m.hidden = true; setScen(i); } }, label)));
  } else if(window.DEX.product) {
    productMenu?.groups.forEach(({label,subs},j)=>m.append(h('button',{type:'button',class:j===S.stage?'on':'',onclick:()=>{
      m.hidden=true;$('#devBtn').setAttribute('aria-expanded','false');productMenu.jump(subs[0][0]);
    }},(j+1)+'. '+label)));
  } else {
    m.append(h('p', { style: { marginTop: '6px' } }, 'Jump to a stage'));
    STAGES.forEach((s, i) => m.append(h('button', { type: 'button', onclick: () => { m.hidden = true; reset(s.id === 'start' ? null : s.id); } }, (i + 1) + '. ' + s.label)));
    m.append(h('p', { style: { marginTop: '6px' } }, 'Jump to a moment'));
    [['Talk to a person: chat', 'chat'], ['Talk to a person: phone', 'call']].forEach(([label, ch]) => m.append(h('button', { type: 'button', onclick: () => { m.hidden = true; setAuto(true); reset('enroll'); S.hitl = ch; } }, label)));
  }
  m.append(h('button', { type: 'button', onclick: () => { m.hidden = true; if(window.DEX.product)location.assign('/achieve1/');else reset(null); } }, 'Start over'));
  syncDev();
}
menuMotion($('#devMenu'));
buildDev();
$('#devBtn').addEventListener('click', () => { const m = $('#devMenu'); if (m.hidden) buildDev(); m.hidden = !m.hidden; $('#devBtn').setAttribute('aria-expanded', String(!m.hidden)); });
document.addEventListener('pointerdown',e=>{
  if(e.target.closest('#dev,.play-status,.demo-curtain,[data-pick]'))return;
  $('#devMenu').hidden=true;
  if(e.isTrusted){
    const contact=e.target.closest('[data-contact]')?.dataset.contact;
    userPause();
    if(contact){e.preventDefault();document.getElementById(contact)?.focus({preventScroll:true})}
  }
},true);
document.addEventListener('keydown',e=>{
  if(e.isTrusted&&!e.target.closest('#dev,.play-status,.demo-curtain'))userPause();
},true);
document.addEventListener('wheel',e=>{if(e.isTrusted&&!e.target.closest('#dev,.play-status,.demo-curtain'))userPause()},{passive:true});

/* ---------- click feedback: a press and a ring, so it is clear what was clicked (real clicks and auto-play alike) ---------- */
const TAPPABLE = 'button, a[href], .chip, .opt, label.opt, summary, .seg > *, [role=button]';
function tapFx(el, x, y) {
  if(el?.matches('input[type=checkbox], label:has(input[type=checkbox])'))return;
  if (!el || el._fx && performance.now() - el._fx < 450) return; el._fx = performance.now();
  el.classList.add('tap'); setTimeout(() => el.classList.remove('tap'), 260);
  if (reduced()) return;
  const r = el.getBoundingClientRect();
  const cx = x || r.left + r.width / 2, cy = y || r.top + r.height / 2;
  const rip = h('span', { class: 'rip', 'aria-hidden': 'true', style: { left: cx + 'px', top: cy + 'px' } });
  document.body.append(rip); setTimeout(() => rip.remove(), 700);
}
document.addEventListener('click', (e) => { const t = e.target.closest && e.target.closest(TAPPABLE); if (t && !t.disabled) tapFx(t, e.clientX, e.clientY); }, true);

/* ---------- /fdr/test: starting points, refresh and the Back and Forward buttons ---------- */
/* A ready-made account with neutral sample details, for the account-only study (/fdr/test/account-start/). */
function sampleAccount() {
  const debts = [['Capital One', 9200], ['Discover', 7100], ['Citi', 5400], ['Synchrony', 2800]].map(([name, amt]) => ({ name, kind: 'Credit card', amt, found: true }));
  const total = debts.reduce((a, x) => a + x.amt, 0), today = new Date(), pd = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 10);
  const freq = PD.FREQS[1].id, first = PD.monthlyDrafts({ nextPayday: pd, freq, count: 3, today })[0];
  const offer = M.program(total, M.recTerm(total));
  return { first: 'Sam', last: 'Carter', phone: '(614) 555-0100', email: 'sam.carter@example.com', addr: '100 Main Street', city: 'Columbus', state: 'OH', zip: '43215', debt: total, total, debts, _found: debts,
    goal: 'A fresh start', why: { text: 'I want to stop dreading the mail every day.', theme: 'Peace of mind' }, after: { text: 'Take a weekend trip with my family.', goal: 'A fresh start' },
    hardship: { text: 'My hours were cut at work last year and the balances grew.', cat: 'Job loss or lower income', reason: 'Job loss or lower income' }, bills: 'stretch',
    b: { employ: 'Full-time', income: '5200', other: '0', housing: '1500', transport: '350', food: '400', utilities: '220', misc: '0', otherdebt: '0' }, term: offer.term, offer,
    plan: { bank: 'Sample Bank Checking ••1234', freq, payday: PD.iso(pd), first: PD.iso(first.draft), date: PD.fmtLong(first.draft) } };
}
const ACCT_TABS = { '': null, 'climb/': 'climb', 'accounts/': 'accounts', 'notifications/': 'notifs', 'documents/': 'docs', 'profile/': 'profile', 'vault/': 'vault', 'grow/': 'grow', 'help/': 'help' };
function tOpenAccount(data) {
  const rest = location.pathname.replace(/^\/fdr\/test\/account\/?/, ''), k = ACCT_TABS[rest] || null;
  const nav = performance.getEntriesByType('navigation')[0]?.type;
  if (k || nav === 'reload' || hubWas) window.DEX.startTab = k || 'home';
  booting = true; reset('enroll', true); if (data) Object.assign(S.data, data); booting = false; dashHandoff();
}
let hubWas = false;
function tResume(fi, sub, sv) {
  Object.assign(S.data, sv);
  const stageId = flow[fi].stage, idx = stageIdx(stageId);
  S.stageDone = []; S.subDone = [];
  for (let i = 0; i < idx; i++) S.stageDone.push(STAGES[i].id);
  for (const id of STAGES.flatMap((s) => s.subs.map(([x]) => x))) { if (id === sub) break; S.subDone.push(id); }
  S.stage = idx; S.liv = idx >= 2 && stageId !== 'debts';
  renderRoad(); run(fi);
}
function tBoot() {
  const slug = routeOf(); window.addEventListener('pagehide', saveTest);
  if (onAcct()) { const sv = loadTest(); if (!sv || !sv.offer || !sv.plan) location.replace('/fdr/test/'); else tOpenAccount(sv); return; }
  if (slug === 'account-start') { try { sessionStorage.removeItem(TKEY); } catch (_) {} const d = sampleAccount(); S.data = Object.assign(S.data, d); history.replaceState({}, '', '/fdr/test/account/'); tOpenAccount(d); return; }
  if (ROUTES[slug] && ROUTES[slug][0] > 0) { const sv = loadTest(); if (!sv) { location.replace('/fdr/test/'); return; } tResume(ROUTES[slug][0], ROUTES[slug][1], sv); return; }
  if (params.has('amount') && +params.get('amount') >= B.minDebt && +params.get('amount') <= 100000) { try { sessionStorage.removeItem(TKEY); } catch (_) {} S.data.debt = Number(params.get('amount')); subDone('debt'); run(1); return; }
  try { sessionStorage.removeItem(TKEY); } catch (_) {}
  renderRoad(); run(0);
}
function tPop() {
  const path = location.pathname;
  if (onAcct()) { if (hubOpen()) hubRoute(path); else { const sv = loadTest(); if (sv && sv.offer && sv.plan) { hubWas = true; tOpenAccount(sv); } else location.replace('/fdr/test/'); } return; }
  if (hubOpen()) closeHub();
  const slug = routeOf();
  if (!slug) { location.replace('/fdr/test/'); return; }
  if (EDIT.on && window.DEX_editRoute && window.DEX_editRoute(slug)) return; /* Back to an earlier step = change that answer */
  const el = document.querySelector('[data-route="' + slug + '"]');
  if (el) { el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); curRoute = slug; }
  else if (curRoute) history.replaceState({ r: curRoute }, '', '/fdr/test/' + curRoute + '/');
}

/* go */
if(!window.DEX.product){
const startStage = T ? null : params.get('stage');
if (T) { tBoot(); }
else if (onAcct()) { if (T) { const sv = loadTest(); if (!sv || !sv.offer || !sv.plan) { location.replace(BASE); } else { booting = true; reset('enroll', true); Object.assign(S.data, sv); booting = false; dashHandoff(); } } else { booting = true; reset('enroll', true); booting = false; dashHandoff(); } }
else if (params.has('amount') && +params.get('amount') >= B.minDebt && +params.get('amount') <= 100000) {
  S.data.debt = Number(params.get('amount')); subDone('debt'); run(1);
}
else if (startStage && stageIdx(startStage) > 0) reset(startStage); else { if (T) { try { sessionStorage.removeItem(TKEY); } catch (_) {} } renderRoad(); run(0); }
addEventListener('popstate', () => { if (T) return tPop(); if (onAcct()) { if (!hubOpen()) { booting = true; if (!S.data.debts) reset('enroll', true); booting = false; dashHandoff(); } } else if (hubOpen()) closeHub(); });

}

/* ---------- Liv voice layer (optional; never blocks the typed flow) ---------- */
(function loadVoice() {
  try {
    if (new URLSearchParams(location.search).get('voice') === 'off') return;
    const V = '?v=voice59', base = new URL('./voice/', import.meta.url).href;
    const css = (href) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.append(l); };
    css(base + 'voice-base.css' + V);
    css(base + 'voice-ui.css' + V);
    import(base + 'voice.js' + V).catch(() => {});
  } catch (_) {}
})();
