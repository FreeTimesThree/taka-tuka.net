import { describe, expect, it } from 'vitest';
import { CYCLE, moonPhase, moonShape } from '../src/js/moon.js';

const noon = (iso) => new Date(`${iso}T12:00:00Z`);

describe('moonPhase', () => {
  // known dates; the approximation may be off by more than half a day
  it('finds the new moon', () => {
    const p = moonPhase(noon('2026-12-09'));
    expect(Math.min(p, 1 - p)).toBeLessThan(0.034);
  });
  it('finds the full moon', () => expect(moonPhase(noon('2026-12-24'))).toBeCloseTo(0.5, 1));
  it('stays within 0..1 before the reference date', () => {
    const p = moonPhase(noon('1990-06-15'));
    expect(p).toBeGreaterThanOrEqual(0);
    expect(p).toBeLessThan(1);
  });
});

describe('moonShape', () => {
  it('shows only the pale full moon at new moon', () => {
    expect(moonShape(0.01)).toMatchObject({ litOpacity: 0, paleOpacity: 0.16 });
    expect(moonShape(0.99)).toMatchObject({ litOpacity: 0, paleOpacity: 0.16 });
  });
  it('cross-fades between one and two days from new moon', () => {
    const { litOpacity, paleOpacity } = moonShape(1.5 / CYCLE);
    expect(litOpacity).toBeCloseTo(0.5);
    expect(paleOpacity).toBeCloseTo(0.08);
  });
  it('shows no pale moon otherwise', () => expect(moonShape(0.25)).toMatchObject({ litOpacity: 1, paleOpacity: 0 }));
  it('is sharp at full moon and softest at half moon', () => {
    expect(moonShape(0.5).blur).toBeCloseTo(0);
    expect(moonShape(0.25).blur).toBeGreaterThan(moonShape(0.12).blur);
  });
  it('mirrors the waning moon', () => {
    expect(moonShape(0.25).transform).toBe('');
    expect(moonShape(0.75).transform).toContain('scale(-1 1)');
  });
  it('bends the terminator the other way after half moon', () => {
    expect(moonShape(0.12).path).toMatch(/0 0 0 50 6 Z$/);
    expect(moonShape(0.37).path).toMatch(/0 0 1 50 6 Z$/);
  });
});
