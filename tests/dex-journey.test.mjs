import test from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../public/dex/journey.js';

const open = { free: false }, free = { free: true };
test('a new journey starts at peak 1 with a next step', () => {
  const j = J.fresh(), s = J.status(j, open);
  assert.equal(s.cur, 0); assert.equal(J.nextStep(j, open).id, 'see');
});
test('peaks complete in order and the cushion needs its target', () => {
  const j = J.fresh(); j.seen = true; j.autopay = true; j.cuts = { Dining: 20 }; j.cutsDone = true;
  assert.equal(J.status(j, open).cur, 3);
  j.target = 500; assert.equal(J.status(j, open).done[3], false);
  j.buffer = 500; assert.equal(J.status(j, open).cur, 4);
});
test('debt free finishes peak 5 and choosing a next peak finishes the journey', () => {
  const j = J.fresh(); Object.assign(j, { seen: true, autopay: true, cuts: { Dining: 20 }, cutsDone: true, target: 250, buffer: 250 });
  assert.equal(J.status(j, free).cur, 5);
  j.nextPicked = true; assert.equal(J.status(j, free).finished, true);
});
test('trims are rounded suggestions from discretionary spending and the surplus nets out the deposit', () => {
  const t = J.trims([{ k: 'Dining', spent: 100, budget: 120 }, { k: 'Housing', spent: 2000, budget: 2000 }]);
  assert.deepEqual(t, [{ k: 'Dining', save: 30 }]);
  assert.equal(J.surplus({ income: '5000', housing: '2000', transport: '400', food: '350', utilities: '250', misc: '0' }, 644), 1356);
});
test('check-in scores into levels', () => {
  assert.equal(J.checkin([2, 2, 2]).level, 'strong'); assert.equal(J.checkin([1, 1, 1]).level, 'steady'); assert.equal(J.checkin([0, 1, 0]).level, 'support');
});

test('home goals get the home playbook and others get the generic save playbook', () => {
  assert.equal(J.playbookFor('Buy a home'), 'home'); assert.equal(J.playbookFor('A new car'), 'save');
  assert.equal(J.playbook('Buy a home').length, 6); assert.equal(J.playbook('Travel').length, 4);
});
test('a peak completes only when all of its steps are answered, checklists need every item', () => {
  const pb = J.playbook('Buy a home'), a = {};
  assert.equal(J.goalStatus(pb, a).cur, 0);
  Object.assign(a, { where: 'Nearby', type: 'Condo', when: 'In 1 to 2 years' });
  const s = J.goalStatus(pb, a); assert.equal(s.cur, 1); assert.equal(s.done[0], true);
  Object.assign(a, { price: 300000, afford: 1, down: '5%', auto: 1, how: 'Self-serve', docs: ['Photo ID'] });
  assert.equal(J.goalStatus(pb, a).step.id, 'docs');
});
test('affordability uses the 28 percent rule and a bigger down payment raises the price that fits', () => {
  const a = J.afford(60000, 0.05), b = J.afford(60000, 0.2);
  assert.equal(a.payment, 1400); assert.ok(b.price > a.price);
  assert.equal(J.downPct('3.5%'), 0.035); assert.equal(J.monthlyFor(12000, 'In 1 year'), 1000);
});
