/* Guided goal journeys: one pattern for every goal (define, baseline, plan, do, check in, adapt).
   This file holds the debt playbook and the screens that run it. Pure logic is exported separately so it can be tested.
   Approach doc: "Guided goal journeys: approach". Every action is one of a small set of library components. */
<<<<<<< HEAD
import { h } from './dom.js?v=rel1230f';
=======
import { h } from './dom.js?v=rel1230b';
>>>>>>> 8a79b846472bbeb7a6ef9b1d370e46da2e7c17aa

/* ---------- pure logic (no DOM) ---------- */
export const PEAKS = [
  { id: 'see', name: 'See it clearly', exit: 'Every debt is listed and you have looked at the whole picture.' },
  { id: 'stop', name: 'Stop the bleeding', exit: 'Your deposit is on autopay so nothing slips.' },
  { id: 'find', name: 'Find the money', exit: 'You have a monthly plan and at least one expense trimmed.' },
  { id: 'cushion', name: 'Starter cushion', exit: 'A small buffer is saved so one surprise does not undo your progress.' },
  { id: 'pay', name: 'Pay it down', exit: 'Your last debt is resolved.' },
  { id: 'free', name: 'Debt free and staying free', exit: 'You picked your next goal.' },
];
const LOAN_NAMES = { see: ['See your loan clearly', 'Your loan is listed and you have looked at the whole picture.'], stop: ['Protect every payment', 'Your payment is on autopay so nothing slips.'], pay: ['Pay it down', 'Your loan is paid off.'], free: ['Loan paid off and staying free', 'You picked your next goal.'] };
export const stagesFor = (loan) => loan ? PEAKS.map((p) => LOAN_NAMES[p.id] ? { ...p, name: LOAN_NAMES[p.id][0], exit: LOAN_NAMES[p.id][1] } : p) : PEAKS;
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

/* Which stages are done. c = { free, e (deposits made) } from the hub's own calc(). */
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
export function nextStep(j, c, loan) {
  const s = status(j, c);
  if (s.finished) return { peak: 5, id: 'done', t: 'You finished this journey', d: 'Pick your next goal any time.', mins: 0 };
  switch (PEAKS[s.cur].id) {
    case 'see': return { peak: 0, id: 'see', t: loan ? 'Look over your loan' : 'Look over your debts', d: loan ? 'See the amount, payment and balance in one place before we plan.' : 'See everything you owe in one place before we plan.', mins: 2 };
    case 'stop': return { peak: 1, id: 'autopay', t: loan ? 'Put your payment on autopay' : 'Put your deposit on autopay', d: loan ? 'One late payment can cost you.' : 'One late deposit can slow the whole climb.', mins: 1 };
    case 'find': return { peak: 2, id: 'trim', t: 'Find money to put toward your plan', d: 'Three small trims, picked by you.', mins: 3 };
    case 'cushion': return { peak: 3, id: 'cushion', t: j.target ? 'Add to your cushion' : 'Choose a starter cushion', d: 'A small buffer keeps a surprise from undoing your progress.', mins: 2 };
    case 'pay': return { peak: 4, id: 'pay', t: loan ? 'Keep your payments coming' : 'Keep your deposits coming', d: loan ? 'Each payment is a step up. Adding a little extra finishes sooner.' : 'Each deposit is a step up. Adding a little extra finishes sooner.', mins: 1 };
    default: return { peak: 5, id: 'next', t: 'Choose your next goal', d: 'You did it. Pick what you want to build next.', mins: 2 };
  }
}

/* ---------- screens ---------- */
/* env: { H, M, ic, sheet, toast, row, usd0, usd, calc, spendCats, accelSheet, nextPeaks, go, chatSheet, celebrateHero, render } */
export function journeyCard(env) {
  const { H, ic, calc } = env, j = (H.journey ||= fresh()), c = calc(), st = status(j, c), n = nextStep(j, c, env.loan), S = stagesFor(env.loan);
  const pct = Math.round((st.done.filter(Boolean).length / PEAKS.length) * 100);
  return h('section', { class: 'hb-card hj-card' },
    h('div', { class: 'hj-top' }, h('small', null, 'Your plan'), h('span', { class: 'hb-cnt' }, `Stage ${Math.min(st.cur + 1, 6)} of 6`)),
    h('h3', null, S[st.cur].name),
    h('div', { class: 'hb-bar hj-bar', role: 'img', 'aria-label': pct + ' percent of your plan done' }, h('i', { style: { width: Math.max(4, pct) + '%' } })),
    h('button', { type: 'button', class: 'hj-next', onclick: () => journeySheet(env) },
      h('span', { class: 'hj-next-b' }, h('small', null, `Next step · about ${n.mins || 1} min`), h('b', null, n.t), h('span', null, n.d)), ic('chevR', 18, 2.4)),
    h('button', { type: 'button', class: 'hb-link', onclick: () => journeySheet(env, true) }, 'See all six stages', ic('chevR', 16, 2.4)));
}

export function journeySheet(env, map) {
  const { H, M, ic, sheet, row, usd0, calc } = env, j = (H.journey ||= fresh()), S = stagesFor(env.loan);
  const s = sheet('Your plan', h('div'), { tall: true });
  let closed = false;
  const celebrateIf = (before) => {
    const after = status(j, calc());
    const hit = after.done.findIndex((d, i) => d && !before.done[i]);
    if (hit >= 0) { closed = true; s.close(); env.go('home'); env.toast('Stage reached: ' + S[hit].name); env.celebrate(S[hit].name, hit === 0 ? 'Now we can plan with real numbers' : hit === 2 ? usd0(saved(j)) + ' a month freed up' : hit === 3 ? usd0(j.buffer) + ' cushion saved' : 'Another camp up the mountain'); }
  };
  const act = (fn) => () => { const before = status(j, calc()); fn(); env.render(); celebrateIf(before); if (!closed) draw(); };
  const peakTitle = (i, c, st) => h('div', { class: 'hj-pk ' + (st.done[i] ? 'done' : i === st.cur ? 'cur' : 'later') },
    h('span', { class: 'hj-dot' }, st.done[i] ? ic('check', 14, 3) : i + 1), h('span', { class: 'hj-pk-b' }, h('b', null, S[i].name), h('small', null, S[i].exit)));

  function actions(c, st) {
    const id = PEAKS[st.cur].id, A = [], loan = !!env.loan, total = env.total ?? H.total, mo = env.monthly ?? (H.monthly + H.extra), pay = loan ? 'payment' : 'deposit';
    const btn = (t, fn, cls) => h('button', { type: 'button', class: 'btn' + (cls ? ' ' + cls : ''), onclick: fn }, t);
    const why = (t) => h('p', { class: 'hb-fine' }, t);
    if (st.finished) return [why('You finished every stage. Well done.')];
    if (id === 'see') {
      A.push(why('Why this first: a plan only works if it starts from the full picture. Nothing here leaves your account.'));
      c.debts.forEach((d) => A.push(row(d.name, usd0(d.amt))));
      A.push(row(loan ? 'Loan amount' : 'Total enrolled', usd0(total), 'strong'), row(loan ? 'Monthly payment' : 'Monthly deposit', usd0(mo)));
      A.push(btn('This looks right', act(() => { j.seen = true; })), btn('Something is missing', () => env.chatSheet(env.loan ? 'My loan details look wrong' : 'I have a debt that is not listed'), 'ghost'));
    } else if (id === 'stop') {
      A.push(why('Why this now: autopay protects you from a missed ' + pay + ', and it is one tap.'), row(loan ? 'Payment' : 'Deposit', usd0(mo) + ' monthly'), row('From', env.bank || (H.bank + ' ••' + H.last)));
      A.push(btn('Turn on autopay', act(() => { j.autopay = true; })), btn('Not now', () => s.close(), 'ghost'));
    } else if (id === 'find') {
      const sp = env.spendCats(), tr = trims(sp), sur = surplus(H.b, mo);
      A.push(why('Why this: small, chosen trims are easier to keep than a strict budget. Pick any that feel easy.'), row('Monthly income', usd0(num(H.b.income))), row('Left after bills and your ' + pay, usd0(sur), sur < 0 ? 'bad' : ''));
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
      A.push(why('Why this: nothing new to set up. Your job is to keep ' + pay + 's on time' + (loan ? '.' : ' while we work with your creditors.')), row(loan ? 'Loans paid off' : 'Debts resolved', c.settledN + ' of ' + c.n), row('Estimated time to go', c.monthsLeft + ' months'));
      A.push(btn(loan ? 'Make a payment' : 'Finish sooner', () => { s.close(); env.accelSheet(c); }), btn('See my climb', () => { s.close(); env.go('climb'); }, 'ghost'));
    } else {
      A.push(why((loan ? 'Your loan is paid off. ' : 'You are debt free. ') + 'What you build next matters more than where you started.'), btn('Choose my next goal', act(() => { j.nextPicked = true; s.close(); env.go('grow'); })));
    }
    return A;
  }

  function draw() {
    const c = calc(), st = status(j, c);
    const body = h('div', { class: 'hj-body' },
      h('div', { class: 'hj-liv' }, env.livImg('md'), h('p', null, livSays(st, c, H, j, env.loan))),
      h('div', { class: 'hj-list' }, S.map((p, i) => peakTitle(i, c, st))),
      st.finished ? null : h('div', { class: 'hj-now' }, h('h4', null, 'Now: ' + S[st.cur].name), ...actions(c, st)),
      h('button', { type: 'button', class: 'hb-link', onclick: () => checkinSheet(env) }, 'Do my monthly check-in', ic('chevR', 16, 2.4)));
    s.set('Your plan', body);
  }
  draw();
}

function livSays(st, c, H, j, loan) {
  const n = H.first;
  if (st.finished) return `${n}, you climbed all six stages. I am proud of you.`;
  if (st.cur === 0) return `Hi ${n}. I broke your goal into six stages. We will take them one small step at a time, starting with a clear look at ${loan ? 'your loan' : 'your debts'}.`;
  if (st.cur === 4 && (c.settledN || loan)) return loan ? 'Your plan is working. Keep your payments on time.' : `${c.settledN} of ${c.n} debts are resolved. Your plan is working. Keep your deposits on time.`;
  return `Nice work, ${n}. Stage ${st.cur + 1} of 6 is next. You have ${st.done.filter(Boolean).length} done already.`;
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
/* Goal categories, matched on what the person typed or picked. 'save' is the catch-all for goals outside our products. */
export const KINDS = {
  debt: { label: 'Get out of debt', re: /debt|credit card|owe|consolidat/i, offer: 'Debt relief program, Achieve personal loan for consolidation' },
  home: { label: 'Buy a home', re: /buy.*(home|house|condo)|first home|mortgage|down payment|\bhome\b(?!.*(improve|remodel|repair|update))/i, offer: 'Partner home loan specialists (placeholder)' },
  car: { label: 'Get a car', re: /\b(car|truck|suv|vehicle|auto)\b/i, offer: 'Achieve personal loan or partner auto lenders (placeholder)' },
  remodel: { label: 'Remodel or update your home', re: /remodel|renovat|kitchen|bathroom|roof|repair|home improvement|addition|update.*home|home.*(update|improve)/i, offer: 'Achieve home equity line (HELOC) or personal loan' },
  retire: { label: 'Invest for retirement', re: /retire|invest|ira\b|401|brokerage|college fund|529/i, offer: 'Partner investment providers (placeholder)' },
  bank: { label: 'Open a checking, savings or money market account', re: /checking|savings account|money market|emergency fund|rainy day|high.?yield|bank account/i, offer: 'Partner banking marketplace (placeholder)' },
  save: { label: 'Something else', re: /./, offer: 'None. Liv helps you plan and save for it.' },
};
export function classifyGoal(text) {
  const g = String(text || '');
  if (/home equity|heloc/i.test(g)) return 'remodel';
  for (const k of ['remodel', 'home', 'car', 'retire', 'bank', 'debt']) if (KINDS[k].re.test(g)) return k;
  return 'save';
}
export const playbookFor = classifyGoal;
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
export const CAR = [
  { id: 'need', name: 'What you need', steps: [
    { id: 'kind', c: 'choose', t: 'New or used?', why: 'Used usually costs less overall. New can come with a longer warranty.', o: ['New', 'Used', 'Not sure yet'] },
    { id: 'budget', c: 'number', t: 'What total price feels right?', why: 'Aim for a total car cost you can pay without squeezing your debt plan.', def: 20000, min: 2000 },
  ] },
  { id: 'money', name: 'Money check', steps: [
    { id: 'cap', c: 'confirm', t: 'Check the monthly payment', why: 'A common guide is to keep your car payment under about 10 to 15 percent of take-home pay. Your debt plan comes first.', b: 'Got it' },
  ] },
  { id: 'finance', name: 'Choose financing', steps: [
    { id: 'how', c: 'choose', t: 'How would you like to pay?', why: 'Compare rate, fees and term across lenders. A personal loan, a dealer loan and a credit union can all work.', o: ['Cash saved up', 'Achieve personal loan', 'Dealer or auto lender', 'Compare for me'] },
  ] },
  { id: 'shop', name: 'Shop smart', steps: [
    { id: 'list', c: 'check', t: 'Before you buy', why: 'These checks prevent most car-buying regrets.', o: ['Checked the total cost, not just the payment', 'Got a pre-approval to compare', 'Looked up insurance cost', 'Had it inspected (if used)'] },
  ] },
];
export const REMODEL = [
  { id: 'scope', name: 'Scope the project', steps: [
    { id: 'what', c: 'choose', t: 'What are you updating?', why: 'The type of project changes cost and timing.', o: ['Kitchen', 'Bathroom', 'Roof or exterior', 'Addition', 'Other'] },
    { id: 'cost', c: 'number', t: 'About what will it cost?', why: 'Add a buffer of 10 to 20 percent when you plan. Quotes will refine this.', def: 25000, min: 1000 },
  ] },
  { id: 'fund', name: 'Choose funding', steps: [
    { id: 'how', c: 'choose', t: 'How do you want to fund it?', why: 'A home equity line uses your home as collateral and usually has a lower rate. A personal loan is faster and does not. Cash has no interest.', o: ['Home equity line (HELOC)', 'Personal loan', 'Cash saved up', 'Compare for me'] },
  ] },
  { id: 'plan', name: 'Plan the work', steps: [
    { id: 'steps', c: 'check', t: 'Get ready', why: 'A little prep avoids most surprises.', o: ['Got at least three quotes', 'Checked contractor license and reviews', 'Built in a 10 to 20 percent buffer', 'Confirmed permits'] },
  ] },
];
export const RETIRE = [
  { id: 'target', name: 'Set your target', steps: [
    { id: 'age', c: 'choose', t: 'When would you like to retire?', why: 'Your date drives how much you need to set aside.', o: ['In 10 years', 'In 20 years', 'In 30 years', 'Not sure yet'] },
    { id: 'income', c: 'number', t: 'Monthly income you would want in retirement', why: 'A rough number is fine. Many people aim for 70 to 80 percent of what they earn now.', def: 4000, min: 500 },
  ] },
  { id: 'acct', name: 'Pick an account', steps: [
    { id: 'type', c: 'choose', t: 'What kind of account fits?', why: 'An employer 401(k) with a match comes first when you have one. IRAs and Roth IRAs add flexibility. A licensed provider can advise on your situation.', o: ['Employer 401(k) with a match', 'Traditional IRA', 'Roth IRA', 'Not sure, help me choose'] },
  ] },
  { id: 'auto', name: 'Automate it', steps: [
    { id: 'amt', c: 'number', t: 'How much each month?', why: 'Start small and raise it each year. You begin after your debt plan is rolling.', def: 200, min: 25 },
    { id: 'go', c: 'confirm', t: 'Connect to a provider', why: 'We will show a short list of partner providers. Nothing here is investment advice.', b: 'Show me providers' },
  ] },
];
export const BANK = [
  { id: 'need', name: 'What you need', steps: [
    { id: 'use', c: 'choose', t: 'What is the account for?', why: 'The job decides the account type.', o: ['Everyday spending', 'Emergency fund', 'Saving for a goal', 'Earning more on idle cash'] },
  ] },
  { id: 'acct', name: 'Choose the account', steps: [
    { id: 'type', c: 'choose', t: 'Which fits best?', why: 'Checking is for daily use. Savings and money market accounts earn interest and are best for money you do not touch every week.', o: ['Checking', 'Savings', 'Money market', 'Compare for me'] },
  ] },
  { id: 'open', name: 'Open it', steps: [
    { id: 'go', c: 'confirm', t: 'Open the account', why: 'You will choose a partner bank and confirm with Face ID. Your details come from your vault.', b: 'Start opening' },
  ] },
  { id: 'auto', name: 'Fund it on autopilot', steps: [
    { id: 'move', c: 'confirm', t: 'Set an automatic transfer', why: 'Money moved on payday gets saved.', b: 'Set it up' },
  ] },
];
export const TEMPLATES = { home: HOME, car: CAR, remodel: REMODEL, retire: RETIRE, bank: BANK };
export const playbook = (goal) => { const k = classifyGoal(goal); return k === 'debt' ? SAVE(goal) : TEMPLATES[k] || SAVE(goal); };

/* New goal outside every template: Liv "researches" and drafts a plan from the same step library. The prototype
   uses a canned research run. A live agent would fill in the same shape (see approach doc, section "Any other goal"). */
export const RESEARCH_STEPS = ['Looking at how people usually approach this', 'Listing what it takes: money, time and decisions', 'Checking common mistakes and costs', 'Turning it into steps you can follow'];
export function draftPlaybook(goal) {
  const g = String(goal || 'this goal').trim().toLowerCase();
  return [
    { id: 'learn', name: 'Understand it', steps: [
      { id: 'why', c: 'choose', t: 'What matters most about ' + g + '?', why: 'Knowing your priority shapes every choice after it.', o: ['Cost', 'Timing', 'Quality', 'Peace of mind'] },
      { id: 'know', c: 'check', t: 'Learn the basics', why: 'Most people skip this and pay for it later.', o: ['Know the main steps', 'Know the typical cost range', 'Know the biggest risks'] },
    ] },
    { id: 'cost', name: 'Cost it', steps: [{ id: 'cost', c: 'number', t: 'What do you expect it to cost?', why: 'A rough range is enough for now. Quotes or research will sharpen it.', def: 5000, min: 100 }, { id: 'by', c: 'choose', t: 'By when?', why: 'Your date sets the monthly amount.', o: ['In 6 months', 'In 1 year', 'In 2 years', 'In 5 years'] }] },
    { id: 'plan', name: 'Fund it', steps: [{ id: 'plan', c: 'confirm', t: 'Your monthly amount', why: 'Small and steady beats big and rare.', b: 'Use this amount' }] },
    { id: 'do', name: 'Do it', steps: [{ id: 'go', c: 'check', t: 'Ready to go?', why: 'A short checklist keeps the last mile easy.', o: ['I have the money or a funding plan', 'I compared options', 'I picked a date'] }] },
  ];
}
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
    h('div', { class: 'hj-top' }, h('small', null, 'Up next · ' + g), h('span', { class: 'hb-cnt' }, st.finished ? 'Done' : `Stage ${st.cur + 1} of ${peaks.length}`)),
    h('h3', null, st.finished ? 'Plan complete' : peaks[st.cur].name),
    h('div', { class: 'hb-bar hj-bar', role: 'img', 'aria-label': pct + ' percent done' }, h('i', { style: { width: Math.max(4, pct) + '%' } })),
    h('button', { type: 'button', class: 'hj-next', onclick: () => goalSheet(env) }, h('span', { class: 'hj-next-b' }, h('small', null, 'Start light. Your debt plan stays first.'), h('b', null, st.finished ? 'Review your plan' : st.step.t), h('span', null, st.finished ? 'Everything is set.' : st.step.why)), ic('chevR', 18, 2.4)));
}

export function goalSheet(env, spec) {
  const { H, ic, sheet, usd0, row } = env, g = spec ? spec.name : H.goal, a = spec ? spec.a : (H.goal2 ||= {}), peaks = spec ? spec.peaks : playbook(g), home = classifyGoal(g) === 'home';
  const title = spec ? 'Your plan: ' + g : 'Your next goal: ' + g;
  const s = sheet(title, h('div'), { tall: true });
  let closed = false;
  const save = (fn) => { const before = goalStatus(peaks, a); fn(); env.render(); const after = goalStatus(peaks, a); const hit = after.done.findIndex((d, i) => d && !before.done[i]);
    if (hit >= 0) { closed = true; s.close(); env.go('home'); env.toast('Stage reached: ' + peaks[hit].name); env.celebrate(peaks[hit].name, after.finished ? 'Your plan for ' + g.toLowerCase() + ' is complete' : 'Next: ' + peaks[after.cur].name); } if (!closed) draw(); };
  const income = () => Number(String(H.b.income).replace(/[^0-9.]/g, '')) * 12 || 60000;
  function control(st) {
    const out = [h('p', { class: 'hb-fine' }, 'Why this: ' + st.why)];
    if (st.c === 'choose') st.o.forEach((o) => out.push(h('button', { type: 'button', class: 'hj-opt', onclick: () => save(() => { a[st.id] = o; }) }, h('span', null, h('b', null, o)))));
    if (st.c === 'number') { const inp = h('input', { class: 'inp', type: 'number', min: st.min, step: 100, value: String(a[st.id] || st.def), 'aria-label': st.t }); out.push(inp, h('button', { type: 'button', class: 'btn', onclick: () => { if (Number(inp.value) >= st.min) save(() => { a[st.id] = Number(inp.value); }); else inp.focus(); } }, 'Save')); }
    if (st.c === 'check') { const have = a[st.id] || []; st.o.forEach((o) => { const on = have.includes(o); out.push(h('button', { type: 'button', class: 'hj-opt' + (on ? ' on' : ''), 'aria-pressed': String(on), onclick: () => save(() => { a[st.id] = on ? have.filter((x) => x !== o) : [...have, o]; }) }, h('span', null, h('b', null, o)), on ? ic('check', 18, 3) : null)); }); }
    if (st.c === 'confirm') {
      if (st.id === 'afford') { const r = afford(income(), downPct(a.down)); out.push(row('Housing cost that fits (28% of income)', usd0(r.payment) + '/mo'), row('Home price that fits, illustrative', usd0(r.price)), row('Your price range', usd0(a.price || 0)), h('p', { class: 'hb-fine' }, (a.price || 0) > r.price ? 'Your range is above what fits today. Saving a bigger down payment or finishing your debt plan can close the gap.' : 'Your range fits. Rates and taxes change this, so treat it as a starting point.')); }
      if (st.id === 'auto' && home && a.price) { const down = a.price * downPct(a.down), close = a.price * 0.03, mo = monthlyFor(down + close, { 'In 1 to 2 years': 'In 2 years', 'In 2 to 3 years': 'In 2 years', '3 to 5 years': 'In 5 years' }[a.when] || 'In 5 years'); out.push(row('Down payment', usd0(down)), row('Closing costs (about 3%)', usd0(close)), row('Monthly set-aside to get there', usd0(mo))); }
      if (st.id === 'plan') out.push(row('Monthly set-aside', usd0(monthlyFor(a.cost || 0, a.by))));
      out.push(h('button', { type: 'button', class: 'btn', onclick: () => save(() => { a[st.id] = 1; }) }, st.b));
    }
    return out;
  }
  function draw() {
    const st = goalStatus(peaks, a);
    s.set(title, h('div', { class: 'hj-body' },
      spec && spec.draft ? h('p', { class: 'hj-draft' }, 'Draft plan. I researched this myself and it has not been reviewed by a person. Check the details, and ask for a specialist any time.') : null,
      h('div', { class: 'hj-liv' }, env.livImg('md'), h('p', null, st.finished ? `Your plan for ${g.toLowerCase()} is set. I will check in monthly and help when your debt plan wraps up.` : (spec ? `Here is your plan for ${g.toLowerCase()}. ` : 'This is your next goal. ') + `We plan it lightly now so it is ready when your debt plan is done. Nothing here moves money.`)),
      h('div', { class: 'hj-list' }, peaks.map((p, i) => h('div', { class: 'hj-pk ' + (st.done[i] ? 'done' : i === st.cur ? 'cur' : 'later') }, h('span', { class: 'hj-dot' }, st.done[i] ? ic('check', 14, 3) : i + 1), h('span', { class: 'hj-pk-b' }, h('b', null, p.name))))),
      st.finished ? null : h('div', { class: 'hj-now' }, h('h4', null, st.step.t), ...control(st.step))));
  }
  draw();
}

/* "My goals": every other goal, from a ready-made template or from Liv's research. */
const mine = (H) => (H.myGoals ||= []);
export function myGoalsCard(env) {
  const { H, ic } = env, list = mine(H);
  return h('section', { class: 'hb-card hj-card' },
    h('div', { class: 'hj-top' }, h('small', null, 'Other goals'), h('span', { class: 'hb-cnt' }, list.length ? list.length + ' added' : 'Optional')),
    ...list.map((x) => { const st = goalStatus(x.peaks, x.a); return h('button', { type: 'button', class: 'hj-next', onclick: () => goalSheet(env, x) }, h('span', { class: 'hj-next-b' }, h('small', null, KINDS[x.kind].label + (x.draft ? ' · Draft' : '')), h('b', null, x.name), h('span', null, st.finished ? 'Plan complete' : peaksLabel(x, st))), ic('chevR', 18, 2.4)); }),
    h('button', { type: 'button', class: 'btn ghost', onclick: () => addGoalSheet(env) }, ic('plus', 16, 2.6), 'Add a goal'));
}
const peaksLabel = (x, st) => 'Stage ' + (st.cur + 1) + ' of ' + x.peaks.length + ': ' + x.peaks[st.cur].name;

export function addGoalSheet(env) {
  const { H, ic, sheet } = env, out = h('div'), s = sheet('Add a goal', out);
  const add = (name, kind, draft) => { mine(H).push({ id: Date.now(), name, kind, draft: !!draft, a: {}, peaks: draft ? draftPlaybook(name) : playbook(kind === 'save' ? name : name) }); s.close(); env.render(); env.toast('Goal added'); };
    function start() {
    const inp = h('input', { class: 'inp', placeholder: 'For example: remodel my kitchen, buy a car, start a garden business', 'aria-label': 'Your goal', maxlength: 80 });
    const go = () => { const v = inp.value.trim(); if (v.length < 3) { inp.focus(); return; } review(v); };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    out.replaceChildren(h('p', { class: 'hb-fine' }, 'Say it in your own words. A goal you name yourself is one you are likelier to keep.'), inp, h('button', { type: 'button', class: 'btn', onclick: go }, 'Continue'),
      h('h4', { class: 'hj-h' }, 'Or start from a ready-made plan'),
      h('div', { class: 'hj-tiles' }, ['home', 'car', 'remodel', 'retire', 'bank'].map((k) => h('button', { type: 'button', class: 'hj-opt', onclick: () => review(KINDS[k].label, k) }, h('span', null, h('b', null, KINDS[k].label), h('small', null, KINDS[k].offer))))));
    inp.focus();
  }
  function review(text, forced) {
    const kind = forced || classifyGoal(text);
    if (kind === 'save' || kind === 'debt') {
      out.replaceChildren(h('p', { class: 'hb-fine' }, kind === 'debt' ? 'Debt is already your main climb. Anything else about "' + text + '" we can plan as its own goal.' : 'We do not have a ready-made plan for "' + text + '", and that is fine. I can research it and draft one for you.'),
        h('button', { type: 'button', class: 'btn', onclick: () => research(text) }, 'Research it for me'), h('button', { type: 'button', class: 'btn ghost', onclick: start }, 'Back'));
    } else {
      out.replaceChildren(h('div', { class: 'hb-card' }, h('small', null, 'Ready-made plan'), h('h4', null, KINDS[kind].label), h('p', { class: 'hb-fine' }, 'What we can offer: ' + KINDS[kind].offer)),
        h('button', { type: 'button', class: 'btn', onclick: () => add(forced ? KINDS[kind].label : text, kind) }, 'Use this plan'), h('button', { type: 'button', class: 'btn ghost', onclick: start }, 'Back'));
    }
  }
  async function research(text) {
    const list = h('ul', { class: 'hj-res' }, RESEARCH_STEPS.map((x) => h('li', null, x)));
    out.replaceChildren(h('p', { class: 'hb-fine' }, 'Researching "' + text + '"...'), list);
    const wait = (ms) => new Promise((r) => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms));
    for (const li of list.children) { await wait(900); li.classList.add('done'); }
    await wait(500);
    out.replaceChildren(h('p', { class: 'hb-fine' }, 'Here is a draft plan with ' + draftPlaybook(text).length + ' stages. It is a draft until a person reviews it, and you can change it any time.'),
      h('button', { type: 'button', class: 'btn', onclick: () => add(text, 'save', true) }, 'Add this draft plan'), h('button', { type: 'button', class: 'btn ghost', onclick: start }, 'Cancel'));
  }
  start();
}
