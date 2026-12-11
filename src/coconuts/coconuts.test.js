import { describe, expect, it } from 'vitest';
import { rollFrames, sandY } from './coconuts.js';

describe('coconuts', () => {
  it('has the sand highest in the middle and down at the water on both sides', () => {
    expect(sandY(300)).toBe(390);
    expect(sandY(0)).toBe(520);
    expect(sandY(600)).toBe(520);
  });
  it('rolls away on its side and ends in the water', () => {
    const nut = { x: 350, y: 140, r: 20 };
    for (const side of [1, -1]) {
      const { frames } = rollFrames(nut, side);
      const last = frames.at(-1);
      expect(last.opacity).toBe(0);
      expect(last.offset).toBe(1);
      expect(last.transform).toContain(`translate(${side * 12}px`);
    }
  });
});
