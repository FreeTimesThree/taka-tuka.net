import { describe, expect, it, vi } from 'vitest';
import { between, playTransition } from './transition.js';

describe('between', () => {
  const from = { hour: 22, phase: 0.9 };
  const to = { hour: 2, phase: 0.1 };

  it('crosses midnight and new moon the short way', () => {
    const middle = between(from, to, 0.5);
    expect(middle.hour).toBeCloseTo(0);
    expect(middle.phase).toBeCloseTo(0);
  });
  it('moves backward if that is shorter', () => {
    const middle = between({ hour: 1, phase: 0.1 }, { hour: 23, phase: 0.9 }, 0.5);
    expect(middle.hour).toBeCloseTo(0);
    expect(middle.phase).toBeCloseTo(0);
  });
  it('ends exactly at the target', () => expect(between(from, to, 1)).toEqual(to));
});

describe('playTransition', () => {
  const to = { hour: 23, phase: 0.5 };

  it('jumps straight to the target with reduced motion', () => {
    const render = vi.fn();
    playTransition({ hour: 12, phase: 0 }, to, render, { matches: true });
    expect(render.mock.calls).toEqual([[to]]);
  });
  it('does not animate if nothing changes', () => {
    const render = vi.fn();
    playTransition({ ...to }, to, render, { matches: false });
    expect(render.mock.calls).toEqual([[to]]);
  });
});
