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
