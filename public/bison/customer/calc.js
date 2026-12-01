/* Loan arithmetic for the customer portal prototype. Pure functions, covered by tests/bison-customer.test.mjs. */

/* Level monthly payment on an amortizing loan. ratePct is the yearly rate, e.g. 8.4. */
export function monthlyPayment(amount, ratePct, months) {
  const r = ratePct / 100 / 12;
  if (!r) return amount / months;
  return amount * r / (1 - Math.pow(1 + r, -months));
}

/* Balance left after `paid` monthly payments. */
export function balanceAfter(amount, ratePct, months, paid) {
  const r = ratePct / 100 / 12;
  const pay = monthlyPayment(amount, ratePct, months);
  if (!r) return Math.max(0, amount - pay * paid);
  return Math.max(0, amount * Math.pow(1 + r, paid) - pay * (Math.pow(1 + r, paid) - 1) / r);
}

/* Yearly rate that makes the payments worth the cash actually received (amount less the fee). */
export function estimatedApr(amount, ratePct, months, feePct) {
  const pay = monthlyPayment(amount, ratePct, months);
  const net = amount * (1 - feePct / 100);
  let lo = 0, hi = 1;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    const pv = mid ? pay * (1 - Math.pow(1 + mid, -months)) / mid : pay * months;
    if (pv > net) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2 * 12 * 100;
}

/* The rate for a chosen term: each offer adds a step for every 12 months beyond its shortest term. */
export function rateFor(offer, months) {
  const extraYears = Math.max(0, (months - offer.terms[0]) / 12);
  return +(offer.rate + extraYears * offer.termStep).toFixed(2);
}

/* Everything the customer sees for one configuration of an offer. */
export function quote(offer, amount, months) {
  const rate = rateFor(offer, months);
  const payment = monthlyPayment(amount, rate, months);
  const fee = amount * offer.feePct / 100;
  return {
    rate: rate, payment: payment, fee: fee,
    totalCost: payment * months - amount + fee,
    apr: estimatedApr(amount, rate, months, offer.feePct)
  };
}

export function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }
