/* "Your options, side by side" (Adam, 2026-12-23): shown before the honest part, so people see why a debt relief plan is arguably the best fit
   for them, and where another option genuinely wins. Pure data from the person's own numbers; no DOM. Illustrative figures, not offers.
   Each option has an id and a null `cta` so a "go down another path" button (for example a partner) can be added later without a redesign;
   that button is an open question pending validation at Achieve and is deliberately not built. */
<<<<<<< HEAD
import { minPath, loanTotal, program, recTerm, money } from './model.js?v=rel1230f';
=======
import { minPath, loanTotal, program, recTerm, money } from './model.js?v=rel1230b';
>>>>>>> 8a79b846472bbeb7a6ef9b1d370e46da2e7c17aa

/* Partner paths (Adam, 2026-12-23: "Dennis says we have partners and it's a thing"). Which partner covers which option is unknown, so the partner is a
   neutral placeholder: no names, terms or rates. The button is secondary to continuing, and people can come straight back to where they were. */
export const PARTNER = {
  name: 'a trusted partner',
  back: 'Back to my plan',
  body: (o) => `If ${o.toLowerCase()} fits you better than a debt relief plan, we would rather point you to the right place than keep you here. We work with partners who help with this. We would connect you with ${'a trusted partner'}, and your place here stays saved so you can come back any time.`,
  note: 'Partner details and terms are placeholders in this prototype.',
};
export const OPTIONS = (debt) => [
  { id: 'min', name: 'Paying minimums', cta: null },
  { id: 'loan', name: 'A consolidation loan', cta: { label: 'Explore a loan with a partner' } },
  { id: 'cc', name: 'Credit counseling', cta: { label: 'Explore credit counseling with a partner' } },
  { id: 'bk', name: 'Bankruptcy', cta: { label: 'Talk to a partner about bankruptcy' } },
  { id: 'plan', name: 'A debt relief plan', cta: null, mine: true },
];

export function compare(debt) {
  const mp = minPath(debt), lo = loanTotal(debt), pl = program(debt, recTerm(debt));
  /* credit counseling = a debt management plan: you repay in full at a negotiated lower rate, with a small monthly fee. Rate, term and fee are assumed. */
  const cc = loanTotal(debt, 0.08, 60), ccFee = 40, ccTotal = cc.total + ccFee * 60;
  const yrs = `about ${mp.years}${mp.capped ? '+' : ''} years`;
  const row = (id, label, cells, win, why) => ({ id, label, cells, win, why });
  return {
    figs: { min: mp, loan: lo, cc: { total: ccTotal, monthly: cc.monthly + ccFee }, plan: pl },
    rows: [
      row('pay', 'What you pay back in total', {
        min: `${money(mp.total)}, most of it interest`,
        loan: `${money(lo.total)}, the full balance plus interest`,
        cc: `About ${money(ccTotal)}: the full balance at a lower rate, plus a small monthly fee`,
        bk: 'Often much of it is erased, plus court and attorney fees',
        plan: `About ${money(pl.total)}, fees included`,
      }, ['plan'], 'Of the options that keep you out of court, this is the lowest.'),
      row('time', 'How long it takes', {
        min: yrs, loan: `${lo.months / 12} years`, cc: 'About 5 years', bk: 'A few months, or 3 to 5 years',
        plan: `About ${pl.term} months`,
      }, ['bk'], 'Bankruptcy is the fastest when it fits.'),
      row('credit', 'What happens to your credit', {
        min: 'Stays steady while you keep up',
        loan: 'A small dip, then improves if you pay on time',
        cc: 'Accounts are usually closed, then your score builds back steadily as you pay on time',
        bk: 'A severe hit that stays on your report for up to 10 years',
        plan: 'Drops while you save, and many people recover in a year or two once accounts are resolved',
      }, ['min', 'loan', 'cc'], 'Keeping accounts current protects your score the most.'),
      row('who', 'Who can use it', {
        min: 'Anyone, as long as you can keep paying',
        loan: 'You need good credit and enough income to qualify',
        cc: 'You need steady income to repay the full balance',
        bk: 'Income limits and court approval',
        plan: 'You have a real hardship and can set aside a monthly deposit',
      }, ['min'], 'Good credit is not required. Final approval comes after we confirm your details.'),
      row('cost', 'What it asks of you', {
        min: 'Years of interest on the full balance',
        loan: 'You still owe the full balance, now with a new loan',
        cc: 'You repay everything you owe, usually without new credit while you are on it',
        bk: 'A public court record, and some assets may be at risk',
        plan: 'Stop paying creditors for a while, and expect collection calls',
      }, [], ''),
    ],
    honest: 'A loan is the better choice if you qualify for a low rate and can keep up with the payments. Credit counseling is the better choice if you can afford to repay everything and want to protect your credit. Bankruptcy can be the better choice when debt is far more than you could ever repay. A debt relief plan is built for the middle: you cannot keep up, you do not want bankruptcy, and you want to repay less than you owe.',
    legal: `Illustration only, based on about ${money(debt)} of enrolled debt. Minimums assume about 19% APR. Credit counseling assumes about 8% APR over 5 years plus a $40 monthly fee; real rates and fees vary by agency. The loan assumes ${lo.months / 12} years at about ${Math.round(lo.apr * 100)}% APR; your actual rate would depend on your credit. The plan figure is an estimate that includes fees. Bankruptcy outcomes depend on your situation and the court. Results vary and are not guaranteed.`,
  };
}

/* "This is your best option, and why" (Adam, 2026-12-23). Only for someone who qualifies, and only when their own numbers back it up: the plan must cost
   clearly less than every option that keeps them out of court (10% margin) and its deposit must not exceed today's minimums. Otherwise null, and the
   comparison stays neutral. Reasons use only what we know at this point: debt, hardship and the plan's own figures (budget comes later). */
export function recommend(debt, ctx = {}) {
  if (!ctx.qualifies && ctx.qualifies !== undefined) return null;
  const C = compare(debt), { min, loan, cc, plan } = C.figs;
  const others = { 'paying minimums': min.total, 'a consolidation loan': loan.total, 'credit counseling': cc.total };
  const [bestName, bestTotal] = Object.entries(others).sort((a, b) => a[1] - b[1])[0];
  if (!(plan.total <= bestTotal * 0.9) || plan.monthly > min.monthly) return null;
  const h = ctx.hardship ? String(ctx.hardship).toLowerCase() : '';
  const BILLS = { cant: 'you cannot always pay all of your bills', behind: 'you are behind on some of your bills', stretch: 'you are keeping up, but it is a stretch' };
  const reasons = [
    ctx.bills && BILLS[ctx.bills] ? `You told me ${BILLS[ctx.bills]}. One deposit sized to your budget ${ctx.accounts === 1 ? 'keeps it to a single payment' : ctx.accounts ? `replaces ${ctx.accounts} separate payments` : 'replaces many separate payments'}, so there is less to juggle each month.` : null,
    `With about ${money(debt)} to pay off${ctx.accounts ? (ctx.accounts === 1 ? ' on 1 account' : ` across ${ctx.accounts} accounts`) : ''}, minimums run about ${money(min.monthly)} a month for ${min.capped ? 'more than ' : 'about '}${min.years} years, and most of it is interest. That is more debt than a monthly payment can realistically clear.`,
    `You would pay back about ${money(plan.total)}, fees included. The next cheapest option that keeps you out of court is ${bestName} at about ${money(bestTotal)}, so about ${money(bestTotal - plan.total)} more.`,
    `One deposit of about ${money(plan.monthly)} a month, compared with about ${money(min.monthly)} a month in minimums today, and most of those minimums go to interest.`,
    `About ${plan.term} months to be done, instead of ${min.capped ? 'more than ' : 'about '}${min.years} years on minimums.`,
    h ? `You told me ${h} made this hard. That is the situation this plan is built for, and the kind of hardship that can make a loan harder to qualify for.` : `You have a real hardship, which is the situation this plan is built for and can make a loan harder to qualify for.`,
    'Bankruptcy is a bigger step, with a public record that can stay on your report for up to 10 years. This plan can let you avoid it, if you can keep up with the deposits.',
  ].filter(Boolean);
  return { headline: 'Based on what you told me, a debt relief plan looks like your best option', reasons, tail: 'Where another option comes out ahead below, I have said so, and why this still wins for you.' };
}

/* A loan later, through the program (Adam with Carlyn, 2026-12-23). People who came looking for a consolidation loan can see the program as a way there:
   after several on-time deposits they MAY qualify for a loan that settles the remaining debts sooner, leaving one payment. Always "may qualify", never a promise.
   The recommendation and savings numbers never depend on it. Timing, eligibility, rate, term and which brand offers it are unconfirmed placeholders. */
export const LOAN_PATH = {
  title: 'Want a loan down the road? It starts with debt relief',
  body: 'A lot of people start out looking for a consolidation loan. This loan is only open to people who start debt relief first. Your on-time deposits are your track record: they show us you can handle a loan, and that is what we would look at. After several on-time payments you may qualify for a loan that settles your remaining debts sooner, so you end up with one payment to us. This is not a promise, and whether you qualify depends on your situation.',
  placeholder: 'Placeholders in this prototype: timing (after several deposits), eligibility, rate, term and which brand offers the loan are not confirmed.',
};
