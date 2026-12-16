import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countWithinMean } from '../src/services/weatherAggregator.js';

test('conta le fonti entro 2 gradi dalla media, ignorando quelle senza dato', () => {
  assert.deepEqual(countWithinMean([20, 21, 25, null, undefined], 21), { within: 2, total: 3 });
});

test('con meno di due fonti o senza media non dice nulla', () => {
  assert.equal(countWithinMean([20], 20), null);
  assert.equal(countWithinMean([20, 21], null), null);
});
