// Runs at build time (Vite plugin): fills the licenses page, so it follows package.json.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { attribution, LICENSES } from '../sounds/attribution.js';

const ROOT = join(import.meta.dirname, '../..');

// shipped files that did not come with a package
const ASSETS = [{ name: 'Short Stack (font) by Sorkin Type', license: 'OFL-1.1', file: 'src/sign/OFL.txt' }];

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const read = (path) => readFileSync(join(ROOT, path), 'utf8');
const manifest = (name) => JSON.parse(read(`node_modules/${name}/package.json`));

const entry = (name, license, text) =>
  `<h3>${escape(name)}</h3>\n<details><summary>${escape(license)}</summary><pre>${escape(text.trim())}</pre></details>`;

// the sounds, with the credit their licenses ask for
function sounds() {
  const items = attribution.map(({ file, title, author, url, license, changes }) => {
    const { name, url: licenseUrl } = LICENSES[license];
    return `<li><strong>${escape(title)}</strong> by ${escape(author)} – <a href="${url}">${url}</a> – License: <a href="${licenseUrl}">${escape(name)}</a>${changes ? ` – ${escape(changes)}` : ''} <small>(${file})</small></li>`;
  });
  return ['<h3>Sounds from Freesound</h3>', `<ul>\n${items.join('\n')}\n</ul>`];
}

function licenseText(folder) {
  return readdirSync(folder)
    .filter((file) => /^(licen[cs]e|copying|notice)/i.test(file))
    .map((file) => readFileSync(join(folder, file), 'utf8'))
    .join('\n\n');
}

// runtime dependencies including their own dependencies; there are none so far
function packages() {
  if (Object.keys(JSON.parse(read('package.json')).dependencies ?? {}).length === 0) { return []; }
  const list = JSON.parse(execFileSync('pnpm', ['licenses', 'list', '--json', '--prod'], { cwd: ROOT, encoding: 'utf8' }));
  return Object.entries(list).flatMap(([license, found]) =>
    found.map(({ name, paths }) => entry(name, license, paths.map(licenseText).join('\n\n'))),
  );
}

export function licensesHtml() {
  const tools = Object.keys(JSON.parse(read('package.json')).devDependencies ?? {}).map((name) => {
    const { version, license } = manifest(name);
    return `<li><a href="https://www.npmjs.com/package/${name}">${name}</a> ${version} (${escape(license)})</li>`;
  });
  return [
    '<h2>This website</h2>',
    '<p>© Dominik Schopper. Free software under the GNU General Public License, version 3 or (at your option) any later version. It comes without any warranty.</p>',
    `<details><summary>GPL-3.0-or-later</summary><pre>${escape(read('LICENSE').trim())}</pre></details>`,
    '<h2>Delivered with the website</h2>',
    ...ASSETS.map(({ name, license, file }) => entry(name, license, read(file))),
    ...sounds(),
    ...packages(),
    '<h2>Inspiration</h2>',
    '<p>The firework takes its kinds of bursts from the <a href="https://codepen.io/MillerTime/pen/XgpNwb">Fireworks Simulator</a> by Caleb Miller. No code was taken over.</p>',
    '<h2>Used to build and test it</h2>',
    '<p>These tools are not part of the delivered website.</p>',
    `<ul>\n${tools.join('\n')}\n</ul>`,
  ].join('\n');
}

export default function licenses() {
  return {
    name: 'licenses-page',
    transformIndexHtml: { order: 'pre', handler: (html) => html.replace('<!-- licenses -->', licensesHtml) },
  };
}
