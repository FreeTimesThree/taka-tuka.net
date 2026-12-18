import { describe, expect, it } from 'vitest';
import { SHELLS, burstPlaces, chooseShells } from './fireworks.js';

describe('fireworks', () => {
  it('gives every kind of burst sparks that fly away', () => {
    for (const make of Object.values(SHELLS)) {
      const shell = make(Math.random);
      expect(shell.sparks.length).toBeGreaterThan(10);
      expect(shell.sparks.every(({ vx, vy }) => Math.hypot(vx, vy) > 0)).toBe(true);
    }
  });
  it('fires every kind at least once, then more of them', () => {
    const kinds = chooseShells(5);
    expect(kinds).toHaveLength(5);
    expect(new Set(kinds)).toEqual(new Set(Object.keys(SHELLS)));
  });
  it('spreads the bursts over the sky', () => {
    const sky = { left: 0, right: 600, top: -400, bottom: -100 };
    const places = burstPlaces(5, Math.random, sky);
    expect(places).toHaveLength(5);
    expect(places.every(({ x, y }) => x >= 0 && x <= 600 && y >= -400 && y <= -100)).toBe(true);
    expect(new Set(places.map(({ x }) => Math.floor(x / 120))).size).toBe(5);
  });
});
