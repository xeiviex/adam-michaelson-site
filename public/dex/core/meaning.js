/* CORE: message MEANING as structured data, persona-neutral. Facts, figures, emphasis and required wording only; no first-person Liv lines.
   A surface turns these into its own voice (Liv on the web, the host assistant in ChatGPT, plain text on the phone mock).
   Built off to the side; the existing comparison, honest-part and payday modules are re-exported unchanged so there is one source. */
<<<<<<< HEAD
import { minPath, program, recTerm, money } from '../model.js?v=rel1230f';
import { compare, recommend, OPTIONS, PARTNER, LOAN_PATH } from '../compare.js?v=rel1230f';
import { REALITY } from '../reality.js?v=rel1230f';
import * as PAYDAY from '../payday.js?v=rel1230f';
=======
import { minPath, program, recTerm, money } from '../model.js?v=rel1230b';
import { compare, recommend, OPTIONS, PARTNER, LOAN_PATH } from '../compare.js?v=rel1230b';
import { REALITY } from '../reality.js?v=rel1230b';
import * as PAYDAY from '../payday.js?v=rel1230b';
>>>>>>> 8a79b846472bbeb7a6ef9b1d370e46da2e7c17aa

export { compare, recommend, OPTIONS, PARTNER, LOAN_PATH, REALITY, PAYDAY };

/* The program message. Rule (Adam, 2026-12-23): program figures FIRST and emphasised, minimums SECOND, never emphasised and labelled as what happens WITHOUT
   the program; then the person's own saving, only when it is real. */
export function programMeaning(debt, term) {
  const mp = minPath(debt), p = program(debt, term || recTerm(debt));
  const years = Math.floor(mp.years - p.term / 12), dollars = Math.round((mp.total - p.total) / 100) * 100;
  const saving = years >= 1 && dollars > 0 ? { years, dollars } : null;
  return {
    id: 'program',
    first: { emphasis: true, monthly: p.monthly, months: p.term, total: p.total, includes: 'fees', label: 'with this program' },
    second: { emphasis: false, monthly: mp.monthly, years: mp.years, yearsCapped: mp.capped, total: mp.total, label: 'for comparison, without the program' },
    saving, // null means: leave the savings line out
    estimate: true,
    rules: ['program figures first and emphasised', 'minimum payments second, not emphasised, labelled as without the program', 'savings only when both years and dollars are a real saving', 'never promise results'],
    money,
  };
}

/* The comparison and recommendation, including the neutral case (recommendation null = do not claim "best option"). */
export function comparisonMeaning(debt, ctx = {}) {
  const c = compare(debt), r = recommend(debt, ctx);
  return { id: 'comparison', recommendation: r, neutral: !r, rows: c.rows, options: OPTIONS(debt), honest: c.honest, figures: c.figs, legal: c.legal, partner: PARTNER, loanPath: LOAN_PATH,
    rules: ['recommend only when the person own numbers support it', 'keep rows where another option wins', 'partner path is secondary to continuing', 'loan down the road: may qualify, never a promise, starts with debt relief'] };
}

/* The honest part: four items, each reality / why it matters / why it is still better, one acknowledgement each. */
export function honestPartMeaning() {
  return { id: 'honest-part', items: REALITY.items, labels: REALITY.labels, acknowledge: REALITY.cta, rules: ['friend tone, never a legal disclosure', 'one item at a time', 'does not replace the agreement or consents', 'credit recovery is "a year or two"'] };
}

/* The draft date and its explanation (a monthly plan: one deposit a month, right after one payday). */
export function paydayMeaning(freq, paydayIso, today = new Date()) {
  const d = PAYDAY.parseIso(paydayIso);
  if (!d) return { id: 'payday', valid: false, problem: 'invalid' };
  const problem = PAYDAY.checkPayday(d, today);
  if (problem) return { id: 'payday', valid: false, problem };
  const sched = PAYDAY.monthlyDrafts({ nextPayday: d, freq, today });
  const first = sched[0];
  return { id: 'payday', valid: true, freq, schedule: sched, explanation: first ? PAYDAY.explain(first.payday, first.draft) : null,
    rules: ['first business day strictly after a payday', 'under 3 business days away rolls to the next payday', 'weekend or holiday payday counts as the business day before'] };
}
