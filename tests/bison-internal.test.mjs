import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NAV, TOTALS, CASES, DEALS, STAGES, DEAL, BIZ, KPIS, AUTO, FUNNEL, AT, LIVE, LIVE_TEAM } from '../public/bison/internal/data.js';

test('bison internal: the score equals its base plus every factor', function () {
  const pts = BIZ.score.factors.reduce(function (a, f) { return a + f[1]; }, 0);
  assert.equal(BIZ.score.base + pts, BIZ.score.value);
});

test('bison internal: every case gives a reason, evidence with sources, options with consequences, and a recommendation', function () {
  assert.equal(CASES.length, 4);
  for (const c of CASES) {
    assert.ok(c.why && c.summary && c.title, c.id);
    assert.ok(c.options.length >= 2 && c.options[c.rec], c.id);
    for (const o of c.options) assert.ok(o.label && o.then && o.after.length >= 3, c.id + ': each option says what was done with it');
    for (const f of c.facts) assert.equal(f.length, 3, c.id + ': each fact needs a source');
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
  assert.equal(NAV.length, 5);
  for (const v of BIZ.values) assert.equal(v.length, 4, 'each fact needs a source and a date');
});

import { local, tidy } from '../public/bison/internal/agent.js';

test('bison internal: the offline agent answers in the shape the portal can show', function () {
  const go = function (scope, q) { return tidy(local(scope, q)); };
  assert.deepEqual(go('global', 'Which deals are slower than normal?').go, { view: 'work', filter: 'slow' });
  assert.deepEqual(go('global', 'How are we doing against target this quarter?').go, { view: 'results' });
  const rep = go('global', 'Create a report of deals by stage');
  assert.equal(rep.go, undefined);
  assert.equal(rep.blocks[0].type, 'report');
  assert.equal(rep.blocks[0].rows.length, STAGES.length);
  assert.equal(rep.blocks[0].rows.reduce(function (a, r) { return a + +r[1]; }, 0), DEALS.length);
  assert.equal(go('global', 'Raise the approval limit to $3.5 million').blocks[0].to, 'Above $3,500,000');
  assert.match(go('case-fraud', 'why?').say, /71/);
  assert.ok(go('global', 'hello').say.length > 20);
});

test('bison internal: answers from any agent are trimmed to what the portal knows', function () {
  assert.equal(tidy({ say: '' }), null);
  assert.equal(tidy({ say: 'x', go: { view: 'admin' } }).go, undefined);
  assert.equal(tidy({ say: 'x', go: { view: 'case', case: 'nope' } }).go, undefined);
  assert.equal(tidy({ say: 'x', go: { view: 'work', filter: 'DROP' } }).go.filter, 'all');
  assert.equal(tidy({ say: 'x', blocks: [{ type: 'script' }, { type: 'report', columns: ['a'], rows: [['1']] }] }).blocks.length, 1);
});

test('bison internal: every business has a place on the journey, and live activity names real businesses', function () {
  for (const d of DEALS) { assert.ok(FUNNEL[AT[d.id]], d.biz); if (STAGES.includes(FUNNEL[AT[d.id]])) assert.equal(FUNNEL[AT[d.id]], d.stage, d.biz); }
  for (const id of Object.keys(LIVE)) { assert.ok(DEALS.some(function (d) { return d.id === id; }), id); assert.ok(LIVE[id].lines.length >= 3 && LIVE[id].who && LIVE[id].by, id); }
  assert.equal(LIVE_TEAM.length, CASES[0].options.length);
  for (const l of LIVE_TEAM) assert.ok(l.lines.length >= 3 && l.who && l.by);
  assert.deepEqual(tidy(local('global', 'what is happening right now?')).go, { view: 'activity' });
});

test('bison internal: asking for a reminder names a real business, and anything else is dropped', function () {
  const out = tidy(local('today', 'Remind me to follow up with Tejas Coil Services tomorrow'));
  assert.deepEqual(out.remind, { deal: 'tejas', biz: 'Tejas Coil Services', when: 'Tomorrow' });
  assert.match(out.say, /bottom of your list/);
  assert.equal(tidy(local('today', 'remind me to follow up with Acme')).remind, undefined);
  assert.equal(tidy({ say: 'x', remind: { biz: 'Nobody Inc' } }).remind, undefined);
});

import { round } from '../public/bison/internal/agent.js';
import { shares, chartHtml, KINDS } from '../public/bison/internal/chart.js';

test('bison internal: charts come in several kinds, and numbers are printed whole', function () {
  assert.equal(tidy(local('global', 'same report but with a pie chart at the top')).blocks.find(function (b) { return b.type === 'chart'; }).kind, 'pie');
  assert.equal(tidy({ say: 'x', blocks: [{ type: 'chart', kind: 'radar', bars: [] }] }).blocks[0].kind, 'bar');
  assert.equal(round('4 are in Application (36.4%), 2.6 days, $1.6M, $2.5 million, 1,204.7 loans'), '4 are in Application (36%), 3 days, $1.6M, $2.5 million, 1,205 loans');
  assert.equal(tidy({ say: '18.2% each' }).say, '18% each');
  assert.deepEqual(shares([4, 2, 2, 2, 1]), [36, 18, 18, 18, 9]);
  const bars = [{ label: 'A', value: 4, show: '4' }, { label: 'B', value: 2, show: '2' }];
  for (const k of KINDS) assert.ok(chartHtml({ kind: k, bars: bars }).length > 50, k);
});

import { PROFILE, CONTACTS, FIN, DOCS } from '../public/bison/internal/data.js';

test('bison internal: the business record adds up', function () {
  assert.equal(CONTACTS.reduce(function (a, c) { return a + c.own; }, 0), 100);
  const last4 = function (m) { return Math.round(m.series.slice(4).reduce(function (a, v) { return a + v; }, 0) * 1e6); }, prior = function (m) { return m.series.slice(0, 4).reduce(function (a, v) { return a + v; }, 0) * 1e6; };
  for (const m of [FIN.revenue, FIN.profit]) { assert.equal(last4(m), m.value, m.name); assert.equal(Math.round((m.value / prior(m) - 1) * 100), m.change, m.name); }
  for (const a of FIN.accounts) { let b = a.balance; for (const t of a.tx) { assert.ok(b >= 0, a.name + ' never goes below zero'); b -= t[2]; } assert.ok(b >= 0, a.name); }
  for (const l of FIN.loans) assert.equal(l.status === 'Open', l.balance > 0, l.lender);
  for (const d of DOCS) assert.ok(d.id && d.name && d.type && d.from && d.read.length, d.id);
  assert.ok(PROFILE.every(function (p) { return p.length === 4; }));
  assert.equal(tidy({ say: 'x', go: { view: 'deal', tab: 'financials' } }).go.tab, 'financials');
  assert.equal(tidy({ say: 'x', go: { view: 'deal', tab: 'business' } }).go.tab, 'details');
});
