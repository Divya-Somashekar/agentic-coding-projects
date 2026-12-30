import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fine } from './fines.js';

const recorded = JSON.parse(readFileSync(new URL('recorded.json', import.meta.url), 'utf8'));

test('every recorded fine is still the same', () => {
  assert.equal(recorded.length, 144);
  for (const { daysLate, item, member, child, cents } of recorded) {
    assert.equal(fine(daysLate, item, member, child), cents,
      `${item}, ${daysLate} days late, member: ${member}, child: ${child}`);
  }
});

test('an unknown item is refused', () => {
  assert.throws(() => fine(0, 'laptop', true, false), /Unknown item: laptop/);
  assert.throws(() => fine(9, 'laptop', true, false), /Unknown item: laptop/);
});
