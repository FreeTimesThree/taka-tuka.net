import { describe, expect, it } from 'vitest';
import { arcCenter, skyState } from '../src/js/sky.js';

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

describe('arcCenter', () => {
  const horizon = 43;
  const radius = 9;
  const edge = 5 / 720;

  it.each([
    ['fully below the horizon', -edge, horizon + radius],
    ['half risen', 0, horizon],
    ['resting on the horizon', edge, horizon - radius],
    ['highest at noon', 0.5, 10],
    ['half set', 1, horizon],
    ['gone', 1 + edge, horizon + radius],
  ])('is %s', (_, p, center) => expect(arcCenter(p, radius)).toBeCloseTo(center));
});
