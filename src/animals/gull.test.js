import { describe, expect, it } from 'vitest';
import { flight, flock } from './gull.js';

const x = (frame) => Number(/translate\((-?[\d.]+)px/.exec(frame.transform)[1]);

describe('flight', () => {
  it('starts and ends outside the window, to the right', () => {
    const { frames } = flight(1000, 700, () => 0);
    expect(x(frames[0])).toBeLessThan(0);
    expect(x(frames.at(-1))).toBeGreaterThan(1000);
  });
  it('flies to the left and looks the other way', () => {
    const { frames } = flight(1000, 700, () => 0.9);
    expect(x(frames[0])).toBeGreaterThan(1000);
    expect(x(frames.at(-1))).toBeLessThan(0);
    expect(frames[0].transform).toMatch(/scale\(-/);
  });
  it('stays in the sky above the horizon', () => {
    const { frames } = flight(1000, 700, () => 0.99);
    for (const { transform } of frames) {
      expect(Number(/, (-?[\d.]+)px\)/.exec(transform)[1])).toBeLessThan(0.43 * 700);
    }
  });
  it('takes between 6 and 14 seconds', () => {
    for (const width of [300, 1000, 3000]) {
      const { duration } = flight(width, 700);
      expect(duration).toBeGreaterThanOrEqual(6000);
      expect(duration).toBeLessThanOrEqual(14000);
    }
  });
});

describe('flock', () => {
  const rands = (values) => { let i = 0; return () => values[i++ % values.length]; };

  it('has two or three gulls', () => {
    expect(flock(1000, 700, () => 0.2)).toHaveLength(2);
    expect(flock(1000, 700, () => 0.6)).toHaveLength(3);
  });
  it('flies in one direction, one gull after the other', () => {
    for (const rand of [rands([0.1, 0.5, 0.9]), rands([0.9, 0.3, 0.7, 0.2])]) {
      const birds = flock(1000, 700, rand);
      const directions = birds.map((bird) => bird.frames[0].transform.includes('scale(-') ? -1 : 1);
      expect(new Set(directions).size).toBe(1);
      birds.slice(1).forEach((bird, i) => expect(bird.delay).toBeGreaterThan(birds[i].delay));
      expect(birds[0].delay).toBe(0);
    }
  });
});
