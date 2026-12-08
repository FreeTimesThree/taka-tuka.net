import { describe, expect, it } from 'vitest';
import { arcPosition, skyState } from '../src/js/sky.js';

const at = (h, m = 0) => skyState(h + m / 60);

describe('skyState', () => {
  it.each([
    [12, 0.5, null], [0, null, 0.5], [3, null, 0.75],
  ])('at %s h shows only one body', (hour, sun, moon) => {
    expect(at(hour)).toEqual({ sun, moon });
  });

  it.each([[5, 55], [6, 0], [6, 5], [17, 55], [18, 0], [18, 5]])('shows both at %s:%s', (h, m) => {
    expect(at(h, m).sun).not.toBeNull();
    expect(at(h, m).moon).not.toBeNull();
  });

  it.each([[5, 54, 'sun'], [6, 6, 'moon'], [17, 54, 'moon'], [18, 6, 'sun']])('at %s:%s there is no %s', (h, m, body) => {
    expect(at(h, m)[body]).toBeNull();
  });

  it('lets one body set on the right while the other rises on the left', () => {
    expect(at(17, 55).moon).toBeLessThan(0);
    expect(at(18, 5).sun).toBeGreaterThan(1);
    expect(at(5, 55).sun).toBeLessThan(0);
    expect(at(6, 5).moon).toBeGreaterThan(1);
  });
});

describe('arcPosition', () => {
  it('goes from left to right and is highest in the middle', () => {
    expect(arcPosition(0, 18)).toEqual({ x: 5, y: 33 });
    expect(arcPosition(0.5, 18)).toEqual({ x: 40, y: 1 });
    expect(arcPosition(1, 18).x).toBe(75);
  });
});
