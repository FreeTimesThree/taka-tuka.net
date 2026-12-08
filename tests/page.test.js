// @vitest-environment jsdom
// Checks that markup and scripts fit together.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { setupPirate } from '../src/js/pirate.js';

const html = readFileSync('src/index.html', 'utf8');
const page = new DOMParser().parseFromString(html, 'text/html');

describe('index.html', () => {
  const scripts = readdirSync('src/js').map((name) => readFileSync(`src/js/${name}`, 'utf8')).join('\n');
  const ids = [...new Set(scripts.match(/(?<=['#])(pirate-island|pi-(?!lying)[a-z0-9-]+)/g))];

  it.each(ids)('contains #%s used by the scripts', (id) => expect(page.getElementById(id)).not.toBeNull());

  it('uses only six-digit colors, which the night darkening needs', () => {
    const values = [...page.querySelectorAll('#pirate-island *')]
      .flatMap((el) => ['fill', 'stroke', 'stop-color', 'data-night'].map((a) => el.getAttribute(a)))
      .filter((v) => v?.startsWith('#'));
    expect(values.filter((v) => !/^#[0-9a-f]{6}$/i.test(v))).toEqual([]);
  });
});

describe('hidden pirate', () => {
  let palm, pirate;
  beforeEach(() => {
    document.body.innerHTML = '<div id="pi-palm"></div><div id="pi-pirate"></div>';
    [palm, pirate] = ['pi-palm', 'pi-pirate'].map((id) => document.getElementById(id));
    setupPirate(document);
  });
  const send = (type, pointerType) => palm.dispatchEvent(Object.assign(new Event(type), { pointerType }));
  const lying = () => pirate.classList.contains('pi-lying');

  it('rolls out on mouse hover and back on click', () => {
    send('pointerenter', 'mouse');
    expect(lying()).toBe(true);
    send('click', 'mouse');
    expect(lying()).toBe(false);
  });

  it('toggles on every tap', () => {
    send('pointerenter', 'touch');
    expect(lying()).toBe(false);
    send('click', 'touch');
    expect(lying()).toBe(true);
    send('click', 'touch');
    expect(lying()).toBe(false);
  });
});
