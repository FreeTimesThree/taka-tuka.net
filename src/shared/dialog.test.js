import { expect, it } from 'vitest';
import { paragraphs } from './dialog.js';

it('makes paragraphs of blank lines and keeps single line breaks', () => {
  const text = `
    First line
    second line

    Next paragraph  `;
  expect(paragraphs(text)).toBe('<p>First line\nsecond line</p><p>Next paragraph</p>');
});
