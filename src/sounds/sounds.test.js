import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { attribution, LICENSES } from './attribution.js';
import { ambient, LEVEL } from './sound.js';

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
    for (const entry of attribution.filter((a) => a.license === 'CC-BY-4.0')) { expect(entry.changes).toBeTruthy(); }
  });
});

describe('ambient', () => {
  it('has waves and seagulls by day', () => expect(ambient(0)).toEqual({ sea: 1, cricket: 0, seagull: 1 }));
  it('has quieter waves and crickets at night', () => {
    const night = ambient(1);
    expect(night.sea).toBeLessThan(ambient(0).sea);
    expect(night.cricket).toBe(1);
    expect(night.seagull).toBe(0);
  });
});
