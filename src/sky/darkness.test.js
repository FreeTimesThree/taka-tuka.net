// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { applyDarkness, blend, collectColors, darkness, glowColor, toHex, toRgb } from './darkness.js';

describe('darkness', () => {
  it.each([[12, 0], [7, 0], [17, 0], [6, 0.5], [18, 0.5], [5, 1], [19, 1], [0, 1]])(
    'at %s h is %s', (hour, expected) => expect(darkness(hour)).toBeCloseTo(expected));
});

describe('color helpers', () => {
  it('converts between hex and rgb', () => {
    expect(toRgb('#0a5cc2')).toEqual([10, 92, 194]);
    expect(toHex([10, 92, 194])).toBe('#0a5cc2');
  });
  it('blends two colors', () => expect(blend([0, 100, 200], [100, 100, 0], 0.5)).toEqual([50, 100, 100]));
});

describe('scene colors', () => {
  const setup = () => {
    document.body.innerHTML = `<svg id="scene">
      <rect id="sea" fill="#ffffff"/>
      <rect id="sky" fill="#ffffff" data-night="#000000"/>
      <rect id="gradient" fill="url(#x)"/>
      <svg id="pi-island"><rect id="sand" fill="#ffffff"/></svg>
      <g id="pi-sun"><circle fill="#ffffff"/></g>
    </svg>`;
    return collectColors(document.getElementById('scene'));
  };
  const fill = (id) => document.getElementById(id).getAttribute('fill');

  it('skips sun, moon and non-hex values', () => expect(setup()).toHaveLength(3));

  it('darkens partly, but fully towards an own night color', () => {
    applyDarkness(setup(), 1);
    expect(fill('sea')).toBe('#5b6478');
    expect(fill('sky')).toBe('#000000');
  });

  it('keeps the island brighter than the sea at night', () => {
    applyDarkness(setup(), 1);
    expect(toRgb(fill('sand'))[0]).toBeGreaterThan(toRgb(fill('sea'))[0]);
  });

  it('restores the original colors by day', () => {
    const colors = setup();
    applyDarkness(colors, 1);
    applyDarkness(colors, 0);
    expect(fill('sea')).toBe('#ffffff');
  });
});

describe('glow color', () => {
  it('is gold by day and orange at night', () => {
    expect(glowColor(0)).toBe('#ffc800');
    expect(glowColor(1)).toBe('#ff6a00');
  });
});
