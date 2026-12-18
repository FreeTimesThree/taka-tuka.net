import { describe, expect, it } from 'vitest';
import { boltPoints, createTally } from './weather.js';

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

describe('boltPoints', () => {
  const from = { x: 100, y: 50 };
  const to = { x: 300, y: 400 };
  it('runs from the cloud to the target and branches off the way', () => {
    const { main, branch } = boltPoints(from, to, Math.random);
    expect(main[0]).toEqual(from);
    expect(main.at(-1)).toEqual(to);
    expect(main.length).toBeGreaterThan(5);
    expect(branch.length).toBeGreaterThan(1);
    expect(main).toContainEqual(branch[0]);
  });
  it('wobbles sideways, but not out of the picture', () => {
    const { main } = boltPoints(from, to, Math.random);
    expect(main.every(({ x }) => x > 0 && x < 500)).toBe(true);
  });
});
