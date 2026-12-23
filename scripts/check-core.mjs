/* Smoke test for the shared core: step order matches dex.js, the meaning functions return what the rules say, the knowledge base builds.
   Usage: node scripts/check-core.mjs */
import assert from 'assert';
import './check-core-parity.mjs';
const C = await import('../public/dex/core/index.js');
const p = C.programMeaning(38800);
assert.ok(p.first.emphasis && !p.second.emphasis, 'program first and emphasised, minimums second and not');
assert.deepEqual(p.saving, { years: 29, dollars: 67900 });
assert.equal(C.programMeaning(500).saving, null, 'no saving claimed when it is not real');
assert.ok(C.comparisonMeaning(38800, { bills: 'cant' }).recommendation, 'recommendation for a fitting case');
assert.ok(C.comparisonMeaning(2000).neutral, 'neutral when numbers do not support the claim');
assert.equal(C.honestPartMeaning().items.length, 4);
assert.ok(C.paydayMeaning('biweekly', '2027-01-08', new Date(2026, 11, 23)).valid);
assert.equal(C.paydayMeaning('biweekly', 'banana').valid, false);
assert.ok(C.isSensitive('ssn') && C.isSensitive('dob') && !C.isSensitive('state'));
assert.ok(C.releasesFor('program.offer').includes('monthly_deposit'));
assert.ok(!C.releasesFor('enroll.ssn').includes('ssn'), 'sensitive values are never released');
assert.ok(C.knowledge.SECTIONS.length >= 10);
console.log('core ok');
