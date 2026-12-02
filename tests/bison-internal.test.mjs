import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NAV, TOTALS, CASES, DEALS, STAGES, DEAL, BIZ, KPIS, AUTO } from '../public/bison/internal/data.js';

test('bison internal: the score equals its base plus every factor', function () {
  const pts = BIZ.score.factors.reduce(function (a, f) { return a + f[1]; }, 0);
  assert.equal(BIZ.score.base + pts, BIZ.score.value);
});

test('bison internal: every case gives a reason, evidence with sources, options with consequences, and a recommendation', function () {
  assert.equal(CASES.length, 4);
  for (const c of CASES) {
    assert.ok(c.why && c.summary && c.title, c.id);
    assert.ok(c.options.length >= 2 && c.options[c.rec], c.id);
    for (const o of c.options) assert.ok(o.label && o.then, c.id);
    for (const f of c.facts) assert.equal(f.length, 3, c.id + ': each fact needs a source');
    assert.ok(c.after.length >= 3, c.id);
  }
});

test('bison internal: deals that need a person point at a real case, and stages are known', function () {
  const ids = new Set(CASES.map(function (c) { return c.id; }));
  for (const d of DEALS) { assert.ok(STAGES.includes(d.stage), d.biz); if (d.needs) assert.ok(ids.has(d.needs), d.biz); }
  assert.equal(DEALS.filter(function (d) { return d.needs; }).length, CASES.length);
  assert.equal(DEALS.filter(function (d) { return d.open; })[0].id, DEAL.id);
});

test('bison internal: the headline figures agree with each other', function () {
  assert.equal(Math.round((1 - AUTO.touched / AUTO.deals) * 100), TOTALS.noTouch);
  assert.equal(AUTO.why.reduce(function (a, w) { return a + w.n; }, 0), AUTO.touched);
  assert.equal(KPIS.length, 6);
  assert.equal(NAV.length, 4);
  for (const v of BIZ.values) assert.equal(v.length, 4, 'each fact needs a source and a date');
});
