// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { setupPirate } from './pirate.js';

describe('hidden pirate', () => {
  let palm, pirate;
  beforeEach(() => {
    document.body.innerHTML = '<div id="pi-palm"></div><div id="pi-pirate"></div>';
    [palm, pirate] = ['pi-palm', 'pi-pirate'].map((id) => document.getElementById(id));
    setupPirate(document);
  });
  const click = () => palm.dispatchEvent(new Event('click'));
  const lying = () => pirate.classList.contains('pi-lying');

  it('rolls out and back on every click or tap', () => {
    click();
    expect(lying()).toBe(true);
    click();
    expect(lying()).toBe(false);
  });
});
