// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { includeFragments } from '../../vite-include.js';
import { projects } from './projects.js';
import { setupTreasure } from './treasure.js';

describe('treasure chest', () => {
  let chest, dialog;
  const things = () => [...document.querySelectorAll('#treasure button:not(#treasure-chest)')];

  beforeEach(() => {
    document.documentElement.innerHTML = includeFragments(readFileSync('src/index.html', 'utf8'));
    [chest, dialog] = ['treasure-chest', 'treasure-dialog'].map((id) => document.getElementById(id));
    dialog.showModal = vi.fn();
    setupTreasure(document, { matches: true }); // reduced motion: no animation
  });

  it('shows one thing per project when opened and hides them again', () => {
    expect(things().filter((b) => !b.hidden)).toHaveLength(0);
    chest.click();
    expect(things().filter((b) => !b.hidden)).toHaveLength(projects.length);
    chest.click();
    expect(things().filter((b) => !b.hidden)).toHaveLength(0);
  });

  it('describes the project with its links in a dialog', () => {
    chest.click();
    things()[0].click();
    expect(dialog.showModal).toHaveBeenCalled();
    expect(dialog.querySelector('h2').textContent).toBe(projects[0].name);
    expect([...dialog.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(projects[0].links.map(([, url]) => url));
  });
});
