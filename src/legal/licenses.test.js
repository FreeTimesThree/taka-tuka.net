import { describe, expect, it } from 'vitest';
import { licensesHtml } from './licenses.js';

describe('licenses page', () => {
  const html = licensesHtml();

  it('contains the licenses of the website and of the font', () => {
    expect(html).toContain('GNU GENERAL PUBLIC LICENSE');
    expect(html).toContain('SIL OPEN FONT LICENSE');
  });
  it('names the build tools', () => expect(html).toContain('>vite</a>'));
});
