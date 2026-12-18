import { describe, expect, it } from 'vitest';
import { createTally } from './weather.js';

const fixed = (value) => () => value; // random: 0 gives the lowest number, 1 the highest

describe('createTally', () => {
  it('says so when enough clicks come within the time, and starts again', () => {
    const tally = createTally({ clicks: [3, 3], window: 10, random: fixed(0) });
    expect([0, 1, 2].map((at) => tally.click(at))).toEqual([false, false, true]);
    expect([3, 4, 5].map((at) => tally.click(at))).toEqual([false, false, true]);
  });
  it('forgets clicks that are too old', () => {
    const tally = createTally({ clicks: [3, 3], window: 10, random: fixed(0) });
    expect([0, 5, 20, 25].map((at) => tally.click(at))).toEqual([false, false, false, false]);
    expect(tally.click(26)).toBe(true);
  });
  it('asks for a number of clicks from the given range', () => {
    const lowest = createTally({ clicks: [7, 12], window: 100, random: fixed(0) });
    const highest = createTally({ clicks: [7, 12], window: 100, random: fixed(1) });
    const count = (tally) => { let n = 0; while (!tally.click(n)) { n++; } return n + 1; };
    expect(count(lowest)).toBe(7);
    expect(count(highest)).toBe(12);
  });
});
