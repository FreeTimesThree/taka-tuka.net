import { describe, expect, it } from 'vitest';
import { licensesHtml } from './licenses.js';

describe('licenses page', () => {
  const html = licensesHtml();

  it('contains the licenses of the website and of the font', () => {
    expect(html).toContain('GNU GENERAL PUBLIC LICENSE');
    expect(html).toContain('SIL OPEN FONT LICENSE');
  });
  it('credits the sounds with source, license and changes', () => {
    expect(html).toContain('https://freesound.org/s/743342/');
    expect(html).toContain('Gentle lapping waves - Sand Point Beach 6-20-24');
    expect(html).toContain('Attribution 4.0');
    expect(html).toContain('Converted to MP3.');
  });
  it('names the build tools', () => expect(html).toContain('>vite</a>'));
});
