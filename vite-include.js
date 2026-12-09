// Puts the markup and CSS fragments of the features into index.html.
// A line `<!-- include: sky/sun.svg -->` or `/* include: sea/sea.css */` is replaced
// by that file; paths are relative to src/. Fragments can include further fragments.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE = join(import.meta.dirname, 'src');
const PLACEHOLDER = /^[ \t]*(?:<!--|\/\*) include: (\S+) (?:-->|\*\/)\n/gm;

export const includeFragments = (text) =>
  text.replace(PLACEHOLDER, (_, path) => includeFragments(readFileSync(join(SOURCE, path), 'utf8')));

export default function include() {
  return {
    name: 'include-fragments',
    transformIndexHtml: { order: 'pre', handler: includeFragments },
    // Vite does not know that index.html depends on the fragments
    handleHotUpdate({ file, server }) {
      if (!file.startsWith(SOURCE) || !/\.(svg|css)$/.test(file)) { return; }
      server.ws.send({ type: 'full-reload' });
      return [];
    },
  };
}
