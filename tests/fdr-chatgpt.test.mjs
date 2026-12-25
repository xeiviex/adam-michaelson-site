import test from 'node:test';
import assert from 'node:assert/strict';
import { getScenes, SERVICING, matchChoice } from '../public/fdr/chatgpt/script.js';
import { M, FOUND, totalOf } from '../public/fdr/chatgpt/data.js';

test('every goto, branch and choice target is a scene that exists', () => {
  const sc = getScenes();
  const names = Object.keys(sc);
  for (const [n, steps] of Object.entries(sc)) {
    for (const s of steps) {
      if (s.t === 'goto' || s.t === 'branch') assert.ok(sc[s.scene], n + ' -> ' + s.scene);
      if (s.t === 'choice') for (const o of s.options) if (o.go) assert.ok(sc[o.go], n + ' choice -> ' + o.go);
    }
  }
  for (const m of SERVICING()) assert.ok(names.includes(m.scene), m.scene);
});

test('the sample numbers match /fdr/: $38,800 gives $644 a month for 48 months and $30,912', () => {
  assert.equal(totalOf(FOUND), 38800);
  const p = M.program(38800, M.recTerm(38800));
  assert.deepEqual([p.monthly, p.term, p.total, p.savings], [644, 48, 30912, 7888]);
});

test('a bare yes takes the one open reply, a bare no takes the decline', () => {
  const opts = [{ label: 'Yes, let’s look', say: 'Yes, let’s look.', yes: true }, { label: 'Not right now', say: 'Not right now.', neg: true }];
  assert.equal(matchChoice('sure', opts), opts[0]);
  assert.equal(matchChoice('not now', opts), opts[1]);
});

/* The shared core (public/dex/core/steps.js) owns the order of the journey. This surface keeps its own scenes, and this test fails if they drift from the core's order rules. */
import { ORDER_RULES, STAGES, isSensitive, sensitiveKeys } from '../public/dex/core/steps.js';
import { factsFor } from '../public/fdr/chatgpt/script.js';

const journey = () => {
  const sc = getScenes(), out = [];
  for (const n of ['intake', 'contact', 'look', 'verify', 'debts', 'budget', 'program', 'enroll']) {
    for (const s of sc[n] || []) out.push({ scene: n, t: s.t, title: s.title, text: typeof s.text === 'string' ? s.text : '' });
  }
  return out;
};
const at = (j, f) => j.findIndex(f);

test('the journey respects the core order rules', () => {
  const j = journey();
  const options = at(j, (x) => x.t === 'options');
  const honest = at(j, (x) => x.text.startsWith('**1. '));
  const sign = at(j, (x) => x.t === 'contract');
  const budget = at(j, (x) => x.scene === 'budget' && x.t === 'form');
  const offer = at(j, (x) => x.t === 'program');
  assert.ok(options >= 0 && honest >= 0 && sign >= 0 && budget >= 0 && offer >= 0, 'markers found');
  assert.ok(options < honest, 'comparison before the honest part');
  assert.ok(honest < sign, 'honest part before signing');
  assert.ok(budget < offer, 'budget before the plan');
  const ids = ORDER_RULES.map((r) => r.id);
  for (const id of ['comparison-before-honest-part', 'honest-part-before-signing', 'budget-before-plan']) assert.ok(ids.includes(id), id + ' still a core rule');
  const stages = STAGES.map((s) => s.id);
  assert.deepEqual(stages, ['start', 'verify', 'debts', 'budget', 'program', 'enroll']);
});

test('sensitive values are never released to the live agent', () => {
  const S = { v: { ssn: '123456789', dob: '04/12/1985', idAnswers: 'x', bank: 'Chase 1234', signedName: 'Jordan Rivera', income: 4200, total: 38800, state: 'UT' } };
  const facts = JSON.stringify(factsFor(S));
  assert.ok(sensitiveKeys().length > 0);
  for (const k of sensitiveKeys()) assert.ok(!isSensitive('total') && !facts.includes('"' + k + '"'), k + ' leaked');
  for (const v of ['123456789', '04/12/1985', 'Chase 1234']) assert.ok(!facts.includes(v), v + ' leaked');
});

import { CORE_IDS } from '../public/fdr/chatgpt/script.js';
import { flat, HOST_STEPS, AFTER_ENROLL } from '../public/dex/core/steps.js';
test('every core id this surface maps to exists in the shared core', () => {
  const known = new Set([...flat().map((x) => x.path), ...HOST_STEPS.map((x) => 'host.' + x.id), ...AFTER_ENROLL.map((x) => 'after.' + x.id)]);
  const sc = getScenes();
  for (const [scene, ids] of Object.entries(CORE_IDS)) {
    assert.ok(sc[scene], scene + ' is a scene here');
    for (const id of [].concat(ids)) assert.ok(known.has(id), scene + ' -> ' + id + ' not in core');
  }
});
