/* "Your options, side by side" (Adam, 2026-12-23): shown before the honest part, so people see why a debt relief plan is arguably the best fit
   for them, and where another option genuinely wins. Pure data from the person's own numbers; no DOM. Illustrative figures, not offers.
   Each option has an id and a null `cta` so a "go down another path" button (for example a partner) can be added later without a redesign;
   that button is an open question pending validation at Achieve and is deliberately not built. */
import { minPath, loanTotal, program, recTerm, money } from './model.js';

export const OPTIONS = (debt) => [
  { id: 'min', name: 'Paying minimums', cta: null },
  { id: 'loan', name: 'A consolidation loan', cta: null },
  { id: 'bk', name: 'Bankruptcy', cta: null },
  { id: 'plan', name: 'A debt relief plan', cta: null, mine: true },
];

export function compare(debt) {
  const mp = minPath(debt), lo = loanTotal(debt), pl = program(debt, recTerm(debt));
  const yrs = `about ${mp.years}${mp.capped ? '+' : ''} years`;
  const row = (id, label, cells, win, why) => ({ id, label, cells, win, why });
  return {
    figs: { min: mp, loan: lo, plan: pl },
    rows: [
      row('pay', 'What you pay back in total', {
        min: `${money(mp.total)}, most of it interest`,
        loan: `${money(lo.total)}, the full balance plus interest`,
        bk: 'Often much of it is erased, plus court and attorney fees',
        plan: `About ${money(pl.total)}, fees included`,
      }, ['plan'], 'Of the options that keep you out of court, this is the lowest.'),
      row('time', 'How long it takes', {
        min: yrs, loan: `${lo.months / 12} years`, bk: 'A few months, or 3 to 5 years',
        plan: `About ${pl.term} months`,
      }, ['bk'], 'Bankruptcy is the fastest when it fits.'),
      row('credit', 'What happens to your credit', {
        min: 'Stays steady while you keep up',
        loan: 'A small dip, then improves if you pay on time',
        bk: 'A severe hit that stays on your report for up to 10 years',
        plan: 'Drops while you save, and many people recover in a year or two once accounts are resolved',
      }, ['min', 'loan'], 'Keeping accounts current protects your score the most.'),
      row('who', 'Who can use it', {
        min: 'Anyone, as long as you can keep paying',
        loan: 'You need good credit and enough income to qualify',
        bk: 'Income limits and court approval',
        plan: 'You have a real hardship and can set aside a monthly deposit',
      }, ['min'], 'Nothing to qualify for.'),
      row('cost', 'What it asks of you', {
        min: 'Years of interest on the full balance',
        loan: 'You still owe the full balance, now with a new loan',
        bk: 'A public court record, and some assets may be at risk',
        plan: 'Stop paying creditors for a while, and expect collection calls',
      }, [], ''),
    ],
    honest: 'A loan is the better choice if you qualify for a low rate and can keep up with the payments. Bankruptcy can be the better choice when debt is far more than you could ever repay. A debt relief plan is built for the middle: you cannot keep up, you do not want bankruptcy, and you want to repay less than you owe.',
    legal: `Illustration only, based on about ${money(debt)} of enrolled debt. Minimums assume about 19% APR. The loan assumes ${lo.months / 12} years at about ${Math.round(lo.apr * 100)}% APR; your actual rate would depend on your credit. The plan figure is an estimate that includes fees. Bankruptcy outcomes depend on your situation and the court. Results vary and are not guaranteed.`,
  };
}
