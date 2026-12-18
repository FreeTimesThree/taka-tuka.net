import { describe, expect, it } from 'vitest';
import { inOrder, plan } from './upload.js';

describe('inOrder', () => {
  it('puts the pages last', () => {
    expect(inOrder(['index.html', 'assets/b.js', 'legal/imprint.html', 'a.png'])).toEqual(['a.png', 'assets/b.js', 'index.html', 'legal/imprint.html']);
  });
});

describe('plan', () => {
  const local = [{ path: 'index.html', size: 10 }, { path: 'assets/a-1.js', size: 5 }, { path: 'assets/b-2.js', size: 7 }];

  it('uploads what is missing or has another size, and always the pages', () => {
    const remote = new Map([['index.html', 10], ['assets/a-1.js', 5], ['assets/b-2.js', 99]]);
    expect(plan(local, remote).upload).toEqual(['assets/b-2.js', 'index.html']);
  });
  it('leaves what the server has too much, unless asked to prune', () => {
    const remote = new Map([['assets/old-0.js', 3]]);
    expect(plan(local, remote).remove).toEqual([]);
    expect(plan(local, remote, { prune: true }).remove).toEqual(['assets/old-0.js']);
  });
  it('deletes nothing when there is nothing to upload', () => {
    expect(plan([], new Map([['index.html', 1]]), { prune: true }).remove).toEqual([]);
  });
});
