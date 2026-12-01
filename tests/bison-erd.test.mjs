import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DOMAINS, ENTITIES, links } from '../public/bison/erd/model.js';

test('bison erd: ids are unique and every table sits in a known domain', function () {
  const ids = ENTITIES.map(function (e) { return e.id; });
  assert.equal(new Set(ids).size, ids.length);
  const doms = new Set(DOMAINS.map(function (d) { return d.id; }));
  for (const e of ENTITIES) assert.ok(doms.has(e.domain), e.id);
});

test('bison erd: every table has one primary key and unique column names', function () {
  for (const e of ENTITIES) {
    assert.equal(e.fields.filter(function (f) { return f[1] === 'pk'; }).length, 1, e.id);
    const names = e.fields.map(function (f) { return f[0]; });
    assert.equal(new Set(names).size, names.length, e.id);
  }
});

test('bison erd: every relationship points at a table that exists', function () {
  const ids = new Set(ENTITIES.map(function (e) { return e.id; }));
  for (const k of links()) assert.ok(ids.has(k.to), k.from + ' -> ' + k.to);
  for (const e of ENTITIES) for (const f of e.fields) {
    if (f[1] === 'fk' || f[1] === 'fk?' || f[1] === 'poly' || f[1] === 'operand') assert.ok(f[2], e.id + '.' + f[0] + ' needs a target');
  }
});
