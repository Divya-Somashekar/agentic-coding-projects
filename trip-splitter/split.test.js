import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitBill } from './split.js';

const shares = (cents, ...names) => splitBill(cents, names).map((person) => person.cents);

test('an even bill is split equally', () => {
  assert.deepEqual(shares(9000, 'Asha', 'Ben', 'Chen'), [3000, 3000, 3000]);
});

test('left-over cents go to the first people', () => {
  assert.deepEqual(shares(10000, 'Asha', 'Ben', 'Chen'), [3334, 3333, 3333]);
  assert.deepEqual(shares(2, 'Asha', 'Ben', 'Chen'), [1, 1, 0]);
});

test('the shares always add up to the bill', () => {
  for (let cents = 1; cents <= 500; cents++) {
    const total = shares(cents, 'a', 'b', 'c', 'd', 'e', 'f', 'g').reduce((a, b) => a + b, 0);
    assert.equal(total, cents);
  }
});

test('each share keeps its name', () => {
  assert.deepEqual(splitBill(100, ['Asha']), [{ name: 'Asha', cents: 100 }]);
});

test('a bill without people is refused', () => {
  assert.throws(() => splitBill(100, []), /Add at least one person/);
});

test('a bill that is not a positive number of cents is refused', () => {
  for (const bad of [0, -5, 10.5, NaN, '100']) {
    assert.throws(() => splitBill(bad, ['Asha']), /Enter an amount above zero/);
  }
});
