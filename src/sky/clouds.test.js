import { describe, expect, it } from 'vitest';
import { drift } from './clouds.js';

const x = (frame) => Number(/translate\((-?[\d.]+)px/.exec(frame.transform)[1]);
const scale = (frame) => Number(/scale\((-?[\d.]+)/.exec(frame.transform)[1]);
const y = (frame) => Number(/, (-?[\d.]+)px\)/.exec(frame.transform)[1]);

describe('drift', () => {
  it('goes from the right of the window to the left of it', () => {
    const { frames } = drift(1000, 700);
    expect(x(frames[0])).toBeGreaterThan(1000);
    expect(x(frames[1])).toBeLessThan(0);
  });
  it('stays in the sky above the horizon', () => {
    for (const rand of [() => 0, () => 0.5, () => 0.99]) {
      expect(y(drift(1000, 700, rand).frames[0])).toBeLessThan(0.35 * 700);
    }
  });
  it('gets smaller and slower the closer it is to the horizon', () => {
    const rands = (values) => { let i = 0; return () => values[i++]; };
    // size, direction, height, speed
    const high = drift(1000, 700, rands([0.5, 0.9, 0, 0.5]));
    const low = drift(1000, 700, rands([0.5, 0.9, 1, 0.5]));
    expect(Math.abs(scale(low.frames[0]))).toBeLessThan(Math.abs(scale(high.frames[0])));
    expect(low.duration).toBeGreaterThan(high.duration);
  });
  it('is slow: between 40 and 200 seconds', () => {
    for (const width of [300, 1000, 3000]) {
      const { duration } = drift(width, 700);
      expect(duration).toBeGreaterThanOrEqual(40000);
      expect(duration).toBeLessThanOrEqual(200000);
    }
  });
});
