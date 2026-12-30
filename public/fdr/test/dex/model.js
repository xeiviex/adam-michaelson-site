/* The numbers behind the estimate and offer. Pure functions, no DOM. All figures are illustrative.
   Calibrated so a $38,800 balance gives about $1,003/mo in minimums, 48 months at about $644/mo, and $30,912 total. */
export const money = (n) => '$' + Math.round(Number(n) || 0).toLocaleString('en-US');
export const num = (s) => Number(String(s == null ? '' : s).replace(/[^0-9.]/g, '')) || 0;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const SETTLE_RATE = 30912 / 38800; // total program cost as a share of enrolled debt, fees included

/* What happens if you only pay minimums: payments shrink as the balance falls; capped at 40 years. */
export function minPath(debt) {
  const apr = 0.19 / 12;
  let bal = debt, months = 0, paid = 0;
  const first = Math.round(debt * (0.01 + apr));
  while (bal > 1 && months < 480) {
    const interest = bal * apr;
    const pay = Math.min(bal + interest, Math.max(35, interest + bal * 0.01));
    bal -= pay - interest; paid += pay; months++;
  }
  return { monthly: first, years: Math.min(40, Math.round(months / 12)), capped: months >= 480, total: Math.round(paid) };
}

/* An illustrative consolidation loan: fixed payments at an assumed rate and term (a real rate depends on credit). */
export function loanTotal(debt, apr, months) {
  const a = apr || 0.15, n = months || 60, r = a / 12;
  const pmt = (debt * r) / (1 - Math.pow(1 + r, -n));
  return { monthly: Math.round(pmt), total: Math.round(pmt * n), apr: a, months: n };
}
export const recTerm =(debt) => clamp(Math.round(debt / 808), 24, 48);
export function program(debt, term) {
  const t = term || recTerm(debt);
  const total = Math.round(debt * SETTLE_RATE);
  const monthly = Math.round(total / t);
  /* Payments are whole dollars, so the last one absorbs the rounding and the schedule adds up to the total exactly. */
  return { term: t, total, monthly, last: total - monthly * (t - 1), savings: Math.max(0, debt - total) };
}
export function termOptions(debt) {
  const r = recTerm(debt);
  return [...new Set([Math.max(24, r - 12), Math.max(24, r - 6), r])].sort((a, b) => a - b);
}
/* A first look before anything is verified: a range, not a promise. */
export function ballpark(debt) {
  const r = recTerm(debt), p = program(debt, r);
  const lo = Math.max(24, r - 12), hi = 48;
  return { months: [lo, hi], monthly: [Math.round(p.total / hi), Math.round(p.total / lo)], total: p.total };
}
export function budget(b) {
  const income = num(b.income) + num(b.other);
  const living = num(b.housing) + num(b.transport) + num(b.food) + num(b.utilities) + num(b.misc) + num(b.otherdebt);
  return { income, living, left: income - living };
}

/* The payoff sentence for the program message: time and money saved versus minimums, from the person's own numbers (estimates, rounded).
   Returns '' unless both are a real saving, so a thin case never claims one. Wording by Adam, 2026-12-23. */
export function savedLine(mp, p) {
  const yrs = Math.floor(mp.years - p.term / 12), usd = Math.round((mp.total - p.total) / 100) * 100;
  if (!(yrs >= 1) || !(usd > 0)) return '';
  return ` That means with debt relief, you would be out of debt about <b>${yrs} ${yrs === 1 ? 'year' : 'years'}</b> sooner and pay about <b>${money(usd)}</b> less, based on estimates.`;
}

/* The plan's payment schedule in words; the same sentence everywhere the plan is shown. */
export function scheduleText(p) {
  return p.last === p.monthly ? `${money(p.monthly)} × ${p.term} months.` : `${p.term - 1} payments of ${money(p.monthly)}, then a final payment of ${money(p.last)}.`;
}
