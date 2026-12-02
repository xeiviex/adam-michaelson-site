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

/* Which offer best fits what the customer said matters, and why, in numbers.
   rows: [{ id, lender, payment, cost, days, guarantee, early }]   (early: 1 any time, 0.5 after a year, 0 never free)
   prefs: ordered list from 'payment', 'cost', 'speed', 'noguarantee', 'early'. The first counts most.
   Returns { id, scores: { id: number }, reasons: [sentence] }. */
export function recommend(rows, prefs) {
  const want = prefs && prefs.length ? prefs : ['cost'];
  const money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  const low = function (key) {
    const v = rows.map(function (r) { return r[key]; }), mn = Math.min.apply(null, v), mx = Math.max.apply(null, v);
    return function (r) { return mx === mn ? 1 : (mx - r[key]) / (mx - mn); };
  };
  const fit = { payment: low('payment'), cost: low('cost'), speed: low('days'),
    noguarantee: function (r) { return r.guarantee ? 0 : 1; }, early: function (r) { return r.early; } };
  const scores = {};
  rows.forEach(function (r) { scores[r.id] = want.reduce(function (a, p, i) { return a + fit[p](r) * (want.length - i); }, 0); });
  const best = rows.slice().sort(function (a, b) { return scores[b.id] - scores[a.id] || a.cost - b.cost; })[0];
  const others = rows.filter(function (r) { return r !== best; });
  const cmp = function (key, label, unit) {
    const lowest = rows.slice().sort(function (a, b) { return a[key] - b[key]; });
    if (lowest[0] === best) return 'Lowest ' + label + ': ' + unit(best[key]) + ', ' + unit(lowest[1][key] - best[key]) + ' less than the next best.';
    return label.charAt(0).toUpperCase() + label.slice(1) + ' is ' + unit(best[key]) + ', ' + unit(best[key] - lowest[0][key]) + ' more than the lowest (' + lowest[0].lender + ').';
  };
  const say = {
    payment: function () { return cmp('payment', 'monthly payment', money); },
    cost: function () { return cmp('cost', 'total cost', money); },
    speed: function () {
      const f = rows.slice().sort(function (a, b) { return a.days - b.days; })[0];
      return f === best ? 'Fastest: money to your seller in ' + best.days + ' days.' : 'Money to your seller in ' + best.days + ' days, ' + (best.days - f.days) + ' slower than the fastest (' + f.lender + ').';
    },
    noguarantee: function () {
      if (!best.guarantee) return 'No personal guarantee.';
      const free = others.filter(function (r) { return !r.guarantee; }).sort(function (a, b) { return a.cost - b.cost; })[0];
      return 'It does ask for a personal guarantee.' + (free ? ' ' + free.lender + ' does not, but costs ' + money(free.cost - best.cost) + ' more in total.' : ' So do the others.');
    },
    early: function () { return best.early === 1 ? 'Pay it off early any time, with no fee.' : best.early ? 'No fee to pay it off early after the first year.' : 'Paying it off early carries a cost.'; }
  };
  return { id: best.id, scores: scores, reasons: want.map(function (p) { return say[p](); }) };
}
