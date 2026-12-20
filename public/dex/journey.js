/* Guided goal journeys: one pattern for every goal (define, baseline, plan, do, check in, adapt).
   This file holds the debt playbook and the screens that run it. Pure logic is exported separately so it can be tested.
   Approach doc: "Guided goal journeys: approach". Every action is one of a small set of library components. */
import { h } from './dom.js';

/* ---------- pure logic (no DOM) ---------- */
export const PEAKS = [
  { id: 'see', name: 'See it clearly', exit: 'Every debt is listed and you have looked at the whole picture.' },
  { id: 'stop', name: 'Stop the bleeding', exit: 'Your deposit is on autopay so nothing slips.' },
  { id: 'find', name: 'Find the money', exit: 'You have a monthly plan and at least one expense trimmed.' },
  { id: 'cushion', name: 'Starter cushion', exit: 'A small buffer is saved so one surprise does not undo your progress.' },
  { id: 'pay', name: 'Pay it down', exit: 'Your last debt is resolved.' },
  { id: 'free', name: 'Debt free and staying free', exit: 'You picked your next peak.' },
];
export const CUSHION = [250, 500, 1000];
const num = (s) => Number(String(s == null ? '' : s).replace(/[^0-9.]/g, '')) || 0;

export const fresh = () => ({ seen: false, autopay: false, cuts: {}, cutsDone: false, target: 0, buffer: 0, nextPicked: false, checkins: 0, log: [] });

/* Suggested trims: a share of discretionary categories. spend = [{k, spent, budget}] */
export function trims(spend) {
  const rate = { Dining: 0.25, Shopping: 0.3, Entertainment: 0.25 };
  return Object.keys(rate).map((k) => {
    const s = spend.find((x) => x.k === k), base = s ? Math.max(s.spent, s.budget) : 0;
    return { k, save: Math.round(base * rate[k] / 5) * 5 };
  }).filter((x) => x.save > 0);
}
export const surplus = (b, monthly) => num(b.income) - ['housing', 'transport', 'food', 'utilities', 'misc'].reduce((a, k) => a + num(b[k]), 0) - monthly;
export const saved = (j) => Object.keys(j.cuts).filter((k) => j.cuts[k]).reduce((a, k) => a + j.cuts[k], 0);

/* Which peaks are done. c = { free, e (deposits made) } from the hub's own calc(). */
export function status(j, c) {
  const done = [
    !!j.seen,
    !!j.autopay,
    !!j.cutsDone && saved(j) > 0,
    !!j.target && j.buffer >= j.target,
    !!c.free,
    !!j.nextPicked && !!c.free,
  ];
  let cur = done.findIndex((d) => !d); if (cur < 0) cur = PEAKS.length - 1;
  return { done, cur, finished: done.every(Boolean) };
}

/* Monthly check-in: three of the CFPB well-being questions, scored 0 to 2 each. */
export function checkin(answers) {
  const score = answers.reduce((a, x) => a + x, 0);
  return { score, level: score >= 5 ? 'strong' : score >= 3 ? 'steady' : 'support' };
}

/* The one next step the hub shows on Home. */
export function nextStep(j, c) {
  const s = status(j, c);
  if (s.finished) return { peak: 5, id: 'done', t: 'You finished this journey', d: 'Pick your next peak any time.', mins: 0 };
  switch (PEAKS[s.cur].id) {
    case 'see': return { peak: 0, id: 'see', t: 'Look over your debts', d: 'See everything you owe in one place before we plan.', mins: 2 };
    case 'stop': return { peak: 1, id: 'autopay', t: 'Put your deposit on autopay', d: 'One late deposit can slow the whole climb.', mins: 1 };
    case 'find': return { peak: 2, id: 'trim', t: 'Find money to put toward your plan', d: 'Three small trims, picked by you.', mins: 3 };
    case 'cushion': return { peak: 3, id: 'cushion', t: j.target ? 'Add to your cushion' : 'Choose a starter cushion', d: 'A small buffer keeps a surprise from undoing your progress.', mins: 2 };
    case 'pay': return { peak: 4, id: 'pay', t: 'Keep your deposits coming', d: 'Each deposit is a step up. Adding a little extra finishes sooner.', mins: 1 };
    default: return { peak: 5, id: 'next', t: 'Choose your next peak', d: 'You did it. Pick what you want to build next.', mins: 2 };
  }
}

/* ---------- screens ---------- */
/* env: { H, M, ic, sheet, toast, row, usd0, usd, calc, spendCats, accelSheet, nextPeaks, go, chatSheet, celebrateHero, render } */
export function journeyCard(env) {
  const { H, ic, calc } = env, j = (H.journey ||= fresh()), c = calc(), st = status(j, c), n = nextStep(j, c);
  const pct = Math.round((st.done.filter(Boolean).length / PEAKS.length) * 100);
  return h('section', { class: 'hb-card hj-card' },
    h('div', { class: 'hj-top' }, h('small', null, 'Your plan'), h('span', { class: 'hb-cnt' }, `Peak ${Math.min(st.cur + 1, 6)} of 6`)),
    h('h3', null, PEAKS[st.cur].name),
    h('div', { class: 'hb-bar hj-bar', role: 'img', 'aria-label': pct + ' percent of your plan done' }, h('i', { style: { width: Math.max(4, pct) + '%' } })),
    h('button', { type: 'button', class: 'hj-next', onclick: () => journeySheet(env) },
      h('span', { class: 'hj-next-b' }, h('small', null, `Next step · about ${n.mins || 1} min`), h('b', null, n.t), h('span', null, n.d)), ic('chevR', 18, 2.4)),
    h('button', { type: 'button', class: 'hb-link', onclick: () => journeySheet(env, true) }, 'See all six peaks', ic('chevR', 16, 2.4)));
}

export function journeySheet(env, map) {
  const { H, M, ic, sheet, row, usd0, calc } = env, j = (H.journey ||= fresh());
  const s = sheet('Your plan', h('div'), { tall: true });
  let closed = false;
  const celebrateIf = (before) => {
    const after = status(j, calc());
    const hit = after.done.findIndex((d, i) => d && !before.done[i]);
    if (hit >= 0) { closed = true; s.close(); env.go('home'); env.toast('Peak reached: ' + PEAKS[hit].name); env.celebrate(PEAKS[hit].name, hit === 0 ? 'Now we can plan with real numbers' : hit === 2 ? usd0(saved(j)) + ' a month freed up' : hit === 3 ? usd0(j.buffer) + ' cushion saved' : 'Another camp up the mountain'); }
  };
  const act = (fn) => () => { const before = status(j, calc()); fn(); env.render(); celebrateIf(before); if (!closed) draw(); };
  const peakTitle = (i, c, st) => h('div', { class: 'hj-pk ' + (st.done[i] ? 'done' : i === st.cur ? 'cur' : 'later') },
    h('span', { class: 'hj-dot' }, st.done[i] ? ic('check', 14, 3) : i + 1), h('span', { class: 'hj-pk-b' }, h('b', null, PEAKS[i].name), h('small', null, PEAKS[i].exit)));

  function actions(c, st) {
    const id = PEAKS[st.cur].id, A = [];
    const btn = (t, fn, cls) => h('button', { type: 'button', class: 'btn' + (cls ? ' ' + cls : ''), onclick: fn }, t);
    const why = (t) => h('p', { class: 'hb-fine' }, t);
    if (st.finished) return [why('You finished every peak. Well done.')];
    if (id === 'see') {
      A.push(why('Why this first: a plan only works if it starts from the full picture. Nothing here leaves your account.'));
      c.debts.forEach((d) => A.push(row(d.name, usd0(d.amt))));
      A.push(row('Total enrolled', usd0(H.total), 'strong'), row('Monthly deposit', usd0(H.monthly + H.extra)));
      A.push(btn('This looks right', act(() => { j.seen = true; })), btn('Something is missing', () => env.chatSheet('I have a debt that is not listed'), 'ghost'));
    } else if (id === 'stop') {
      A.push(why('Why this now: autopay protects your streak, and it is one tap.'), row('Deposit', usd0(H.monthly + H.extra) + ' monthly'), row('From', H.bank + ' ••' + H.last));
      A.push(btn('Turn on autopay', act(() => { j.autopay = true; })), btn('Not now', () => s.close(), 'ghost'));
    } else if (id === 'find') {
      const sp = env.spendCats(), tr = trims(sp), sur = surplus(H.b, H.monthly + H.extra);
      A.push(why('Why this: small, chosen trims are easier to keep than a strict budget. Pick any that feel easy.'), row('Monthly income', usd0(num(H.b.income))), row('Left after bills and your deposit', usd0(sur), sur < 0 ? 'bad' : ''));
      tr.forEach((t) => { const on = !!j.cuts[t.k]; A.push(h('button', { type: 'button', class: 'hj-opt' + (on ? ' on' : ''), 'aria-pressed': String(on), onclick: () => { j.cuts[t.k] = on ? 0 : t.save; draw(); } }, h('span', null, h('b', null, 'Trim ' + t.k.toLowerCase()), h('small', null, 'About ' + usd0(t.save) + ' a month')), on ? ic('check', 18, 3) : null)); });
      A.push(h('p', { class: 'hb-fine' }, saved(j) ? `That frees up about ${usd0(saved(j))} a month.` : 'Pick at least one to continue.'));
      const b = btn('Save my plan', act(() => { j.cutsDone = true; })); b.disabled = !saved(j); A.push(b);
    } else if (id === 'cushion') {
      A.push(why('Why this: with a small buffer, one surprise bill does not push you back to the start.'));
      if (!j.target) { CUSHION.forEach((v) => A.push(h('button', { type: 'button', class: 'hj-opt', onclick: () => { j.target = v; env.toast('Cushion goal: ' + usd0(v)); env.render(); draw(); } }, h('span', null, h('b', null, usd0(v)), h('small', null, v === 500 ? 'Recommended starting point' : v === 250 ? 'A gentle start' : 'A stronger cushion'))))); }
      else {
        A.push(row('Cushion goal', usd0(j.target)), row('Saved so far', usd0(j.buffer)), h('div', { class: 'hb-bar hj-bar' }, h('i', { style: { width: Math.min(100, Math.round(j.buffer / j.target * 100)) + '%' } })));
        const step = Math.max(25, Math.round(j.target / 5 / 5) * 5);
        A.push(btn('Move ' + usd0(Math.min(step, j.target - j.buffer)) + ' to my cushion', act(() => { j.buffer = Math.min(j.target, j.buffer + step); })));
      }
    } else if (id === 'pay') {
      A.push(why('Why this: nothing new to set up. Your job is to keep deposits on time while we work with your creditors.'), row('Debts resolved', c.settledN + ' of ' + c.n), row('Estimated time to go', c.monthsLeft + ' months'));
      A.push(btn('Finish sooner', () => { s.close(); env.accelSheet(c); }), btn('See my climb', () => { s.close(); env.go('climb'); }, 'ghost'));
    } else {
      A.push(why('You are debt free. What you build next matters more than where you started.'), btn('Choose my next peak', act(() => { j.nextPicked = true; s.close(); env.go('grow'); })));
    }
    return A;
  }

  function draw() {
    const c = calc(), st = status(j, c);
    const body = h('div', { class: 'hj-body' },
      h('div', { class: 'hj-liv' }, env.livImg('md'), h('p', null, livSays(st, c, H, j))),
      h('div', { class: 'hj-list' }, PEAKS.map((p, i) => peakTitle(i, c, st))),
      st.finished ? null : h('div', { class: 'hj-now' }, h('h4', null, 'Now: ' + PEAKS[st.cur].name), ...actions(c, st)),
      h('button', { type: 'button', class: 'hb-link', onclick: () => checkinSheet(env) }, 'Do my monthly check-in', ic('chevR', 16, 2.4)));
    s.set('Your plan', body);
  }
  draw();
}

function livSays(st, c, H, j) {
  const n = H.first;
  if (st.finished) return `${n}, you climbed all six peaks. I am proud of you.`;
  if (st.cur === 0) return `Hi ${n}. I broke your goal into six peaks. We will take them one small step at a time, starting with a clear look at your debts.`;
  if (st.cur === 4 && c.settledN) return `${c.settledN} of ${c.n} debts are resolved. Your plan is working. Keep your deposits on time.`;
  return `Nice work, ${n}. Peak ${st.cur + 1} of 6 is next. You have ${st.done.filter(Boolean).length} done already.`;
}

export function checkinSheet(env) {
  const { H, ic, sheet } = env, j = (H.journey ||= fresh());
  const Q = [['How in control of your money do you feel this month?', ['Not at all', 'Somewhat', 'Mostly']], ['If an unexpected $400 bill came, could you cover it?', ['No', 'With effort', 'Yes']], ['Do you feel on track toward your goal?', ['No', 'Mostly', 'Yes']]];
  const ans = [null, null, null], out = h('div'), s = sheet('Monthly check-in', out);
  const draw = () => {
    out.replaceChildren(h('p', { class: 'hb-fine' }, 'Three quick questions. There are no wrong answers. This helps ' + H.B.assistant + ' tune your plan.'),
      ...Q.map(([q, o], i) => h('fieldset', { class: 'hj-q' }, h('legend', null, q), h('div', { class: 'hj-ch' }, o.map((t, v) => h('button', { type: 'button', class: ans[i] === v ? 'on' : '', 'aria-pressed': String(ans[i] === v), onclick: () => { ans[i] = v; draw(); } }, t))))),
      (() => { const b = h('button', { type: 'button', class: 'btn', onclick: () => {
        const r = checkin(ans); j.checkins++;
        const msg = r.level === 'strong' ? 'You are in a strong place. Keep doing what you are doing.' : r.level === 'steady' ? 'Steady is good. Small steps add up, and I can suggest one to try.' : 'Thanks for being honest. This is exactly when to lean on your team. Want a quick call with a person?';
        out.replaceChildren(h('div', { class: 'hb-ok' }, h('div', { class: 'hb-ok-c' }, ic('check', 34, 3)), h('h4', null, 'Check-in saved'), h('p', null, msg), h('button', { type: 'button', class: 'btn', onclick: () => s.close() }, 'Done')));
      } }, 'Save check-in'); b.disabled = ans.some((a) => a == null); return b; })());
  };
  draw();
}

/* ====================== Second goal (K2): home playbook and the generic save-for-it playbook ====================== */
/* Same pattern, same library. Each step is a library component: choose, number, check (checklist) or confirm. */
export function playbookFor(goal) {
  const g = String(goal || '');
  if (/home/i.test(g)) return 'home';
  return 'save';
}
export const HOME = [
  { id: 'time', name: 'Is now the time', steps: [
    { id: 'where', c: 'choose', t: 'Where do you want to live?', why: 'Location drives price more than anything else.', o: ['Where I live now', 'Nearby', 'A new city', 'Not sure yet'] },
    { id: 'type', c: 'choose', t: 'What kind of home?', why: 'Type changes cost, upkeep and fees.', o: ['Single-family house', 'Townhome', 'Condo', 'Not sure yet'] },
    { id: 'when', c: 'choose', t: 'When would you like to buy?', why: 'Your date sets how much you need to save each month.', o: ['In 1 to 2 years', 'In 2 to 3 years', '3 to 5 years', 'Someday'] },
  ] },
  { id: 'money', name: 'Money readiness', steps: [
    { id: 'price', c: 'number', t: 'What price range feels right?', why: 'A rough number lets us test it against your income. You can change it any time.', def: 350000, min: 50000 },
    { id: 'afford', c: 'confirm', t: 'Check what fits your income', why: 'Lenders look at housing cost and total debt against income. Your debt plan comes first, and it lowers that debt ratio over time.', b: 'Got it' },
  ] },
  { id: 'save', name: 'Save and prepare', steps: [
    { id: 'down', c: 'choose', t: 'How much down payment?', why: 'Less than 20 percent usually means mortgage insurance, but a smaller down payment gets you in sooner.', o: ['3.5%', '5%', '10%', '20%'] },
    { id: 'auto', c: 'confirm', t: 'Plan a monthly set-aside', why: 'A steady automatic amount works better than a perfect plan. You start after your debt plan is rolling.', b: 'Make this my target' },
  ] },
  { id: 'path', name: 'Choose your path', steps: [
    { id: 'how', c: 'choose', t: 'How do you want to shop?', why: 'An agent costs nothing up front and does the legwork. Self-serve is faster and puts you in control. Both work.', o: ['With a real estate agent', 'Self-serve', 'Not sure, compare for me'] },
  ] },
  { id: 'approve', name: 'Get pre-approved', steps: [
    { id: 'docs', c: 'check', t: 'Gather your documents', why: 'Having these ready speeds up a lender.', o: ['Last two pay stubs', 'Last two years of tax returns', 'Two months of bank statements', 'Photo ID'] },
    { id: 'lender', c: 'confirm', t: 'Compare lenders', why: 'Compare rates, fees and loan types using each Loan Estimate. We can set up a call with a home loan specialist.', b: 'Schedule a call' },
  ] },
  { id: 'close', name: 'Find, offer and close', steps: [
    { id: 'tour', c: 'check', t: 'Before you make an offer', why: 'Inspection, budget limits and your must-haves keep an exciting moment from becoming a costly one.', o: ['Home inspection planned', 'Offer stays inside my budget', 'No new debt or job change until closing'] },
    { id: 'keys', c: 'confirm', t: 'Close and get your keys', why: 'Compare closing costs to your Loan Estimate before you sign.', b: 'I got my keys' },
  ] },
];
export const SAVE = (goal) => [
  { id: 'define', name: 'Name it and size it', steps: [
    { id: 'cost', c: 'number', t: 'About how much will ' + goal.toLowerCase() + ' cost?', why: 'A real number turns a wish into a plan. A rough guess is fine.', def: 5000, min: 100 },
    { id: 'by', c: 'choose', t: 'By when?', why: 'Your date sets the monthly amount.', o: ['In 6 months', 'In 1 year', 'In 2 years', 'In 5 years'] },
  ] },
  { id: 'plan', name: 'Make the plan', steps: [
    { id: 'plan', c: 'confirm', t: 'Your monthly amount', why: 'Small and steady beats big and rare. You start after your debt plan is rolling.', b: 'Use this amount' },
  ] },
  { id: 'fund', name: 'Set it on autopilot', steps: [
    { id: 'auto', c: 'confirm', t: 'Move the money automatically', why: 'Money you never see is money you keep.', b: 'Set up automatic saving' },
  ] },
  { id: 'do', name: 'Make it happen', steps: [
    { id: 'go', c: 'check', t: 'Ready to go?', why: 'A short checklist keeps the last mile easy.', o: ['I have the full amount or a funding plan', 'I compared options', 'I picked a date'] },
  ] },
];
export const playbook = (goal) => playbookFor(goal) === 'home' ? HOME : SAVE(goal);
const answered = (st, a) => st.c === 'check' ? (a[st.id] || []).length === st.o.length : a[st.id] != null;
export function goalStatus(peaks, a) {
  const done = peaks.map((p) => p.steps.every((s) => answered(s, a)));
  let cur = done.findIndex((d) => !d); const finished = cur < 0; if (finished) cur = peaks.length - 1;
  const step = finished ? null : peaks[cur].steps.find((s) => !answered(s, a));
  return { done, cur, finished, step };
}
/* Illustrative affordability: housing cost at 28% of gross income; 6.5% 30-year rate plus 0.25% a month tax and insurance. */
export function afford(income, down) {
  const pay = 0.28 * income / 12, f = (1 - down) * 0.00632 + 0.0025;
  return { payment: Math.round(pay), price: Math.round(pay / f / 1000) * 1000 };
}
export const downPct = (s) => (parseFloat(String(s)) || 5) / 100;
export const monthlyFor = (cost, by) => Math.ceil(cost / ({ 'In 6 months': 6, 'In 1 year': 12, 'In 2 years': 24, 'In 5 years': 60 }[by] || 12) / 5) * 5;

export function goalCard(env) {
  const { H, ic } = env, a = (H.goal2 ||= {}), g = H.goal, peaks = playbook(g), st = goalStatus(peaks, a);
  const pct = Math.round(st.done.filter(Boolean).length / peaks.length * 100);
  return h('section', { class: 'hb-card hj-card hj-k2' },
    h('div', { class: 'hj-top' }, h('small', null, 'Up next · ' + g), h('span', { class: 'hb-cnt' }, st.finished ? 'Done' : `Peak ${st.cur + 1} of ${peaks.length}`)),
    h('h3', null, st.finished ? 'Plan complete' : peaks[st.cur].name),
    h('div', { class: 'hb-bar hj-bar', role: 'img', 'aria-label': pct + ' percent done' }, h('i', { style: { width: Math.max(4, pct) + '%' } })),
    h('button', { type: 'button', class: 'hj-next', onclick: () => goalSheet(env) }, h('span', { class: 'hj-next-b' }, h('small', null, 'Start light. Your debt plan stays first.'), h('b', null, st.finished ? 'Review your plan' : st.step.t), h('span', null, st.finished ? 'Everything is set.' : st.step.why)), ic('chevR', 18, 2.4)));
}

export function goalSheet(env) {
  const { H, ic, sheet, usd0, row } = env, a = (H.goal2 ||= {}), g = H.goal, peaks = playbook(g), home = playbookFor(g) === 'home';
  const s = sheet('Your next peak: ' + g, h('div'), { tall: true });
  let closed = false;
  const save = (fn) => { const before = goalStatus(peaks, a); fn(); env.render(); const after = goalStatus(peaks, a); const hit = after.done.findIndex((d, i) => d && !before.done[i]);
    if (hit >= 0) { closed = true; s.close(); env.go('home'); env.toast('Peak reached: ' + peaks[hit].name); env.celebrate(peaks[hit].name, after.finished ? 'Your plan for ' + g.toLowerCase() + ' is complete' : 'Next: ' + peaks[after.cur].name); } if (!closed) draw(); };
  const income = () => Number(String(H.b.income).replace(/[^0-9.]/g, '')) * 12 || 60000;
  function control(st) {
    const out = [h('p', { class: 'hb-fine' }, 'Why this: ' + st.why)];
    if (st.c === 'choose') st.o.forEach((o) => out.push(h('button', { type: 'button', class: 'hj-opt', onclick: () => save(() => { a[st.id] = o; }) }, h('span', null, h('b', null, o)))));
    if (st.c === 'number') { const inp = h('input', { class: 'inp', type: 'number', min: st.min, step: 100, value: String(a[st.id] || st.def), 'aria-label': st.t }); out.push(inp, h('button', { type: 'button', class: 'btn', onclick: () => { if (Number(inp.value) >= st.min) save(() => { a[st.id] = Number(inp.value); }); else inp.focus(); } }, 'Save')); }
    if (st.c === 'check') { const have = a[st.id] || []; st.o.forEach((o) => { const on = have.includes(o); out.push(h('button', { type: 'button', class: 'hj-opt' + (on ? ' on' : ''), 'aria-pressed': String(on), onclick: () => save(() => { a[st.id] = on ? have.filter((x) => x !== o) : [...have, o]; }) }, h('span', null, h('b', null, o)), on ? ic('check', 18, 3) : null)); }); }
    if (st.c === 'confirm') {
      if (st.id === 'afford') { const r = afford(income(), downPct(a.down)); out.push(row('Housing cost that fits (28% of income)', usd0(r.payment) + '/mo'), row('Home price that fits, illustrative', usd0(r.price)), row('Your price range', usd0(a.price || 0)), h('p', { class: 'hb-fine' }, (a.price || 0) > r.price ? 'Your range is above what fits today. Saving a bigger down payment or finishing your debt plan can close the gap.' : 'Your range fits. Rates and taxes change this, so treat it as a starting point.')); }
      if (st.id === 'auto' && home) { const down = a.price * downPct(a.down), close = a.price * 0.03, mo = monthlyFor(down + close, { 'In 1 to 2 years': 'In 2 years', 'In 2 to 3 years': 'In 2 years', '3 to 5 years': 'In 5 years' }[a.when] || 'In 5 years'); out.push(row('Down payment', usd0(down)), row('Closing costs (about 3%)', usd0(close)), row('Monthly set-aside to get there', usd0(mo))); }
      if (st.id === 'plan') out.push(row('Monthly set-aside', usd0(monthlyFor(a.cost || 0, a.by))));
      out.push(h('button', { type: 'button', class: 'btn', onclick: () => save(() => { a[st.id] = 1; }) }, st.b));
    }
    return out;
  }
  function draw() {
    const st = goalStatus(peaks, a);
    s.set('Your next peak: ' + g, h('div', { class: 'hj-body' },
      h('div', { class: 'hj-liv' }, env.livImg('md'), h('p', null, st.finished ? `Your plan for ${g.toLowerCase()} is set. I will check in monthly and help when your debt plan wraps up.` : `This is your next peak. We plan it lightly now so it is ready when your debt plan is done. Nothing here moves money.`)),
      h('div', { class: 'hj-list' }, peaks.map((p, i) => h('div', { class: 'hj-pk ' + (st.done[i] ? 'done' : i === st.cur ? 'cur' : 'later') }, h('span', { class: 'hj-dot' }, st.done[i] ? ic('check', 14, 3) : i + 1), h('span', { class: 'hj-pk-b' }, h('b', null, p.name))))),
      st.finished ? null : h('div', { class: 'hj-now' }, h('h4', null, st.step.t), ...control(st.step))));
  }
  draw();
}
