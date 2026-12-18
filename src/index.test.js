// @vitest-environment jsdom
// Checks that markup and scripts fit together.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { includeFragments } from '../vite-include.js';

const html = includeFragments(readFileSync('src/index.html', 'utf8'));
const page = new DOMParser().parseFromString(html, 'text/html');

describe('index.html', () => {
  const scripts = readdirSync('src', { recursive: true })
    .filter((name) => name.endsWith('.js') && !name.endsWith('.test.js'))
    .map((name) => readFileSync(`src/${name}`, 'utf8'))
    .join('\n');
  const ids = [...new Set(scripts.match(/(?<=['#])(pirate-island|pi-(?!lying|up|lift|found|still|ripe|raining)[a-z0-9-]+)/g))];

  it.each(ids)('contains #%s used by the scripts', (id) => expect(page.getElementById(id)).not.toBeNull());

  it('uses only six-digit colors, which the night darkening needs', () => {
    const values = [...page.querySelectorAll('#pirate-island *')]
      .flatMap((el) => ['fill', 'stroke', 'stop-color', 'data-night'].map((a) => el.getAttribute(a)))
      .filter((v) => v?.startsWith('#'));
    expect(values.filter((v) => !/^#[0-9a-f]{6}$/i.test(v))).toEqual([]);
  });
});
