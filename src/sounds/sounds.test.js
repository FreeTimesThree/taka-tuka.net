import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { attribution, LICENSES } from './attribution.js';
import { LEVEL } from './sound.js';

const files = readdirSync(import.meta.dirname).filter((name) => name.endsWith('.mp3'));

describe('sound files', () => {
  it('each has an attribution, a level and no attribution is left over', () => {
    expect(attribution.map((a) => a.file).sort()).toEqual([...files].sort());
    expect(Object.keys(LEVEL).sort()).toEqual(files.map((f) => f.replace('.mp3', '')).sort());
  });
  it.each(attribution)('$file names a known license, the source and the author', (entry) => {
    expect(LICENSES[entry.license]).toBeDefined();
    expect(entry.url).toMatch(/^https:\/\/freesound\.org\/s\/\d+\/$/);
    expect(entry.author).toBeTruthy();
  });
  it('states changes where CC BY asks for it', () => {
    for (const entry of attribution.filter((a) => a.license.startsWith('CC-BY'))) { expect(entry.changes).toBeTruthy(); }
  });
});
