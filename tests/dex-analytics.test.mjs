import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeParams, validateTesterId, init, track, setStep, CLARITY_ENABLED, _lifecycle, _resetForTest } from '../public/dex/analytics.js';

test('validateTesterId enforces ^[a-z0-9_-]{1,24}$ and falls back to anonymous', () => {
  assert.equal(validateTesterId('brad'), 'brad');
  assert.equal(validateTesterId('Brad_01-test'), 'brad_01-test');
  assert.equal(validateTesterId('bad email@x.com'), 'anonymous');
  assert.equal(validateTesterId('a'.repeat(25)), 'anonymous');
  assert.equal(validateTesterId(''), 'anonymous');
});

test('sanitizeParams drops unknown keys and strings over 40 chars', () => {
  const clean = sanitizeParams('field_change', {
    field_id: 'ssn',
    field_type: 'text',
    value: '123-45-6789',
    transcript: 'user said hello',
    tester_id: 'brad',
  });
  assert.deepEqual(clean, {
    field_id: 'ssn',
    field_type: 'text',
    tester_id: 'brad',
  });
  assert.equal('value' in clean, false);
  assert.equal('transcript' in clean, false);

  const longStr = sanitizeParams('button_tap', {
    element_id: 'x'.repeat(41),
  });
  assert.deepEqual(longStr, {});
});

test('track never forwards fake field values or transcript strings to the sink', () => {
  const captured = [];
  init({
    brand: 'achieve1',
    testerId: 'brad',
    env: 'preview',
    device: 'mobile',
    language: 'en',
    sink: (name, params) => captured.push({ name, params }),
  });

  track('field_change', {
    field_id: 'income',
    field_type: 'number',
    value: '95000',
    transcript: 'my ssn is 123-45-6789',
  });

  assert.equal(captured.length, 1);
  assert.equal(captured[0].name, 'field_change');
  assert.equal(captured[0].params.field_id, 'income');
  assert.equal(captured[0].params.value, undefined);
  assert.equal(captured[0].params.transcript, undefined);
});

function fresh() {
  const captured = [];
  _resetForTest({ brand: 'fdr', testerId: 'brad', env: 'preview', device: 'mobile', language: 'en', sink: (name, params) => captured.push({ name, params }) });
  return captured;
}

test('hide then show: a later setStep still emits exactly one step_duration, and hide is not a drop_off', () => {
  const captured = fresh();
  setStep('a');
  captured.length = 0;
  _lifecycle.onHidden();
  assert.deepEqual(captured.map((c) => c.name), ['step_duration']);
  _lifecycle.onVisible();
  captured.length = 0;
  setStep('b');
  const durations = captured.filter((c) => c.name === 'step_duration');
  assert.equal(durations.length, 1);
  assert.equal(durations[0].params.step_id, 'a');
  assert.equal(captured.some((c) => c.name === 'drop_off'), false);
});

test('pagehide emits step_duration and drop_off once, and not twice on repeat', () => {
  const captured = fresh();
  setStep('a');
  captured.length = 0;
  _lifecycle.onPageHide();
  _lifecycle.onPageHide();
  assert.equal(captured.filter((c) => c.name === 'drop_off').length, 1);
  assert.equal(captured.filter((c) => c.name === 'step_duration').length, 1);
});

test('session replay stays off until masking is verified', () => {
  assert.equal(CLARITY_ENABLED, false);
});
