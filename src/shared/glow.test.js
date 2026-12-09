// @vitest-environment jsdom
import { beforeEach, expect, it } from 'vitest';
import { setupGlow } from './glow.js';

beforeEach(() => {
  document.documentElement.className = '';
  document.body.innerHTML = '<div id="pi-palm"></div><button class="overlay"></button><div id="sea"></div>';
  setupGlow(document);
});

it('keeps glowing when empty space is clicked', () => {
  document.getElementById('sea').click();
  expect(document.documentElement.classList.contains('pi-found')).toBe(false);
});

it.each(['#pi-palm', '.overlay'])('stops glowing after a click on %s', (selector) => {
  document.querySelector(selector).click();
  expect(document.documentElement.classList.contains('pi-found')).toBe(true);
});
