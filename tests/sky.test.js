import { describe, expect, it } from 'vitest';
import { arcPosition, skyState } from '../src/js/sky.js';

describe('skyState', () => {
  it.each([
    [6, true, 0], [12, true, 0.5], [18, false, 0], [0, false, 0.5], [3, false, 0.75],
  ])('at %s h: day %s, progress %s', (hour, isDay, progress) => {
    expect(skyState(hour)).toEqual({ isDay, progress });
  });
});

describe('arcPosition', () => {
  it('goes from left to right and is highest in the middle', () => {
    expect(arcPosition(0, 18)).toEqual({ x: 5, y: 33 });
    expect(arcPosition(0.5, 18)).toEqual({ x: 40, y: 1 });
    expect(arcPosition(1, 18).x).toBe(75);
  });
});
