import test from 'node:test';
import assert from 'node:assert/strict';
import { approximatePlotTotal, PROJECT_REFERENCE_RATE } from '../plot-estimate.js';

test('300 sq.yd at the project reference rate is 1.05 crore', () => {
  assert.equal(approximatePlotTotal(300), 10500000);
  assert.equal(PROJECT_REFERENCE_RATE, 35000);
});

test('each size option multiplies area by the reference rate', () => {
  for (const size of [150, 200, 300, 500]) {
    assert.equal(approximatePlotTotal(size), size * 35000);
  }
});

test('invalid sizes cannot produce an estimate', () => {
  for (const size of [0, -5, 1.5, 100001, 'abc', '', null]) {
    assert.throws(() => approximatePlotTotal(size));
  }
});
