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

  it('has the landmarks and headings for screen readers', () => {
    expect(page.querySelectorAll('h1')).toHaveLength(1);
    expect(page.querySelectorAll('header, main, footer')).toHaveLength(3);
    expect([...page.querySelectorAll('nav')].every((nav) => nav.getAttribute('aria-label') || nav.getAttribute('aria-labelledby'))).toBe(true);
    expect(page.querySelector('#toggles').getAttribute('role')).toBe('group');
    expect(page.querySelector('.skip').getAttribute('href')).toBe('#treasure-chest');
    expect(page.querySelector('main #about')).not.toBeNull();
  });
  it('has no id twice', () => {
    const ids = [...page.querySelectorAll('[id]')].map((el) => el.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });
  it('uses only six-digit colors, which the night darkening needs', () => {
    const values = [...page.querySelectorAll('#pirate-island *')]
      .flatMap((el) => ['fill', 'stroke', 'stop-color', 'data-night'].map((a) => el.getAttribute(a)))
      .filter((v) => v?.startsWith('#'));
    expect(values.filter((v) => !/^#[0-9a-f]{6}$/i.test(v))).toEqual([]);
  });
});
