import { describe, expect, it } from 'vitest';
import { formatDate, formatTime, fragment, stepDay, stepHour, stepMinute } from './time.js';

describe('stepDay', () => {
  it('goes across month and year ends', () => {
    expect(formatDate(stepDay(new Date(2026, 11, 31), 1))).toBe('2027-01-01');
    expect(formatDate(stepDay(new Date(2026, 2, 1), -1))).toBe('2026-02-28');
  });
});

describe('stepHour', () => {
  it('keeps the minutes and wraps around midnight', () => {
    expect(stepHour(23 * 60 + 30, 1)).toBe(30);
    expect(stepHour(30, -1)).toBe(23 * 60 + 30);
  });
});

describe('stepMinute', () => {
  it.each([[0, 1, 15], [14, 1, 15], [15, 1, 30], [45, 1, 60], [60, -1, 45], [37, -1, 30], [30, -1, 15], [0, -1, 23 * 60 + 45]])(
    'from %s minutes (%s) to %s', (from, direction, to) => expect(stepMinute(from, direction)).toBe(to));
  it('wraps around midnight', () => expect(stepMinute(23 * 60 + 45, 1)).toBe(0));
});

it('writes the fragment that clock.js reads', () => {
  expect(formatTime(9 * 60 + 5)).toBe('09:05');
  expect(fragment(new Date(2026, 11, 24), 23 * 60)).toBe('#date=2026-12-24&time=23:00');
});
