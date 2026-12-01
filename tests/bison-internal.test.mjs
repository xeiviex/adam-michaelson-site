import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BIZ, FUNNEL, KPIS, LEADS, POLICIES, CHOSEN, DEALS, BOARD, TASKS, NAV } from '../public/bison/internal/data.js';
import { monthlyPayment } from '../public/bison/customer/calc.js';

test('bison internal: the score equals its base plus every factor', function () {
  const pts = BIZ.score.factors.reduce(function (a, f) { return a + f[1]; }, 0);
  assert.equal(BIZ.score.base + pts, BIZ.score.value);
});

test('bison internal: the funnel narrows and agrees with the KPI tiles', function () {
  for (let i = 1; i < FUNNEL.length; i++) assert.ok(FUNNEL[i].n < FUNNEL[i - 1].n);
  const k = Object.fromEntries(KPIS.map(function (x) { return [x.id, x.value]; }));
  assert.equal(k.leads, FUNNEL[0].n);
  assert.equal(k.coverage, Math.round(FUNNEL[2].n / FUNNEL[1].n * 100));
  assert.equal(k.rate, +(FUNNEL[3].n / FUNNEL[0].n * 100).toFixed(1));
});

test('bison internal: three of four lenders match, and leads are ranked by score', function () {
  assert.equal(POLICIES.filter(function (p) { return p.rules.every(function (r) { return r[3]; }); }).length, 3);
  for (let i = 1; i < LEADS.length; i++) assert.ok(LEADS[i].score <= LEADS[i - 1].score);
  assert.equal(LEADS.filter(function (l) { return l.full; }).length, 1);
});

test('bison internal: the chosen offer is the one the customer portal ends with', function () {
  assert.equal(Math.round(monthlyPayment(CHOSEN.amount, CHOSEN.rate, CHOSEN.term)), CHOSEN.payment);
  assert.equal(BIZ.invoiced.reduce(function (a, b) { return a + b; }, 0), 8760);
});

test('bison internal: board cards and tasks point at real columns and views', function () {
  for (const d of DEALS) assert.ok(BOARD[d.col], d.name);
  const views = new Set(NAV.map(function (n) { return n.id; }).concat(['business', 'opportunity']));
  for (const t of TASKS) assert.ok(views.has(t.go), t.id);
});
