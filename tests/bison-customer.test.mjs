import { test } from 'node:test';
import assert from 'node:assert/strict';
import { monthlyPayment, balanceAfter, estimatedApr, rateFor, quote, recommend } from '../public/bison/customer/calc.js';
import { OFFERS, STAGES, TURNS, CLOSING_DOCS } from '../public/bison/customer/data.js';

test('bison customer: payment matches the standard loan formula', function () {
  // $1,000,000 at 6% over 60 months is $19,332.80 a month.
  assert.ok(Math.abs(monthlyPayment(1000000, 6, 60) - 19332.80) < 0.01);
  assert.equal(monthlyPayment(1200, 0, 12), 100);
});

test('bison customer: balance runs from the full amount down to zero', function () {
  assert.equal(balanceAfter(1000000, 8, 60, 0), 1000000);
  assert.ok(balanceAfter(1000000, 8, 60, 60) < 0.01);
  assert.ok(balanceAfter(1000000, 8, 60, 6) < 1000000);
});

test('bison customer: a fee raises the estimated APR above the rate, and no fee leaves it equal', function () {
  assert.ok(Math.abs(estimatedApr(1000000, 8, 60, 0) - 8) < 0.01);
  assert.ok(estimatedApr(1000000, 8, 60, 1) > 8.2);
});

test('bison customer: longer terms never cost less per year, and every sample offer quotes cleanly', function () {
  for (const o of OFFERS) {
    assert.ok(o.min >= 800000 && o.max > o.min, o.id);
    let last = 0;
    for (const t of o.terms) {
      const r = rateFor(o, t);
      assert.ok(r >= last, o.id);
      last = r;
      const q = quote(o, o.max, t);
      assert.ok(q.payment > 0 && q.apr >= q.rate && q.totalCost > 0, o.id + ' ' + t);
    }
  }
});

test('bison customer: every turn belongs to a stage, and three closing documents with one already held', function () {
  assert.equal(STAGES.length, 5);
  for (const t of TURNS) assert.ok(STAGES[t.stage], t.id);
  assert.equal(CLOSING_DOCS.length, 3);
  assert.equal(CLOSING_DOCS.filter(function (d) { return d.have; }).length, 1);
});

test('bison customer: the recommendation follows what the customer said matters', function () {
  const rows = OFFERS.map(function (o) { const q = quote(o, 1120000, 60); return { id: o.id, lender: o.lender, payment: q.payment, cost: q.totalCost, days: o.fundDays, guarantee: o.guarantee, early: o.early }; });
  assert.equal(recommend(rows, ['cost', 'noguarantee']).id, 'caprock');
  assert.equal(recommend(rows, ['noguarantee', 'speed']).id, 'ironline');
  assert.equal(recommend(rows, []).id, 'caprock');
  const r = recommend(rows, ['cost', 'noguarantee']);
  assert.equal(r.reasons.length, 2);
  assert.match(r.reasons[1], /personal guarantee/);
});
