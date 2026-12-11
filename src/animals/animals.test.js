import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createScheduler } from './animals.js';
import { SHARK_GAP } from '../timing-configuration.js';

// minimal stand-in for the document that records every appearance
function fakeDocument(log) {
  return {
    hidden: false,
    getElementById: (id) => ({
      setAttribute() {},
      firstElementChild: {
        animate(_, { duration }) {
          log.push({ id, start: Date.now(), end: Date.now() + duration });
          const animation = {};
          setTimeout(() => animation.onfinish(), duration);
          return animation;
        },
      },
    }),
  };
}

describe('nowAndThen', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const run = (doc, reducedMotion = { matches: false }) => {
    const nowAndThen = createScheduler(doc, reducedMotion);
    nowAndThen('shark', [], 3200, 20, 45, { bigShark: true });
    nowAndThen('fin', [], 6000, 12, 30, { bigShark: true });
    vi.advanceTimersByTime(60 * 60 * 1000);
  };

  it('keeps the gap between shark and front fin', () => {
    const log = [];
    run(fakeDocument(log));
    const gaps = log.slice(1).map((entry, i) => entry.start - log[i].end);
    expect(new Set(log.map((e) => e.id))).toEqual(new Set(['shark', 'fin']));
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(SHARK_GAP * 1000);
  });

  it('shows nothing with reduced motion', () => {
    const log = [];
    run(fakeDocument(log), { matches: true });
    expect(log).toEqual([]);
  });

  it('shows nothing in a background tab', () => {
    const log = [];
    run(Object.assign(fakeDocument(log), { hidden: true }));
    expect(log).toEqual([]);
  });
});
