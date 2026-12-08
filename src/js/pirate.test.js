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
  const send = (type, pointerType) => palm.dispatchEvent(Object.assign(new Event(type), { pointerType }));
  const lying = () => pirate.classList.contains('pi-lying');

  it('rolls out on mouse hover and back on click', () => {
    send('pointerenter', 'mouse');
    expect(lying()).toBe(true);
    send('click', 'mouse');
    expect(lying()).toBe(false);
  });

  it('rolls out and back on every click or tap', () => {
    send('pointerenter', 'touch');
    expect(lying()).toBe(false);
    // no pointerType, as in browsers that send a plain mouse event for a click
    send('click');
    expect(lying()).toBe(true);
    send('click');
    expect(lying()).toBe(false);
  });
});
