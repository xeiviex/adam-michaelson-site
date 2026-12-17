import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../public/dex/model.js';

test('a $38,800 balance reproduces the figures in the current flow', () => {
  const mp = M.minPath(38800), p = M.program(38800);
  assert.equal(p.term, 48); assert.equal(p.monthly, 644); assert.equal(p.total, 30912); assert.equal(p.savings, 7888);
  assert.ok(Math.abs(mp.monthly - 1003) < 10);
});
test('program length is bounded and the options include the recommended term', () => {
  for (const d of [5000, 12000, 38800, 100000]) { const r = M.recTerm(d); assert.ok(r >= 24 && r <= 48); assert.ok(M.termOptions(d).includes(r)); }
});
test('the first-look range brackets the recommended payment', () => {
  const b = M.ballpark(25000), p = M.program(25000);
  assert.ok(b.monthly[0] <= p.monthly && p.monthly <= b.monthly[1]);
});
test('budget leaves income minus expenses', () => {
  assert.equal(M.budget({ income: '5,000', other: '0', housing: '2,000', transport: '400', food: '350', utilities: '250', misc: '0', otherdebt: '0' }).left, 2000);
});
