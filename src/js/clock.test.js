import { describe, expect, it } from 'vitest';
import { currentDate, currentHour } from './clock.js';

const now = new Date(2026, 11, 8, 14, 45);

describe('currentHour', () => {
  it('uses the local time', () => expect(currentHour('', now)).toBe(14.75));
  it('can be overridden', () => expect(currentHour('#time=21:30', now)).toBe(21.5));
  it('accepts a full hour without minutes', () => expect(currentHour('#time=7', now)).toBe(7));
  it('wraps 24:00 to midnight', () => expect(currentHour('#time=24:00', now)).toBe(0));
});

describe('currentDate', () => {
  it('returns the current date', () => expect(currentDate('', now)).toEqual(now));
  it('overrides the day but keeps the time of day', () => {
    expect(currentDate('#date=2026-12-24', now)).toEqual(new Date(2026, 11, 24, 14, 45));
  });
  it('can be overridden together with the time', () => {
    const hash = '#date=2026-12-24&time=21:30';
    expect([currentDate(hash, now).getDate(), currentHour(hash, now)]).toEqual([24, 21.5]);
  });
});
