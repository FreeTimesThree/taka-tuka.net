// Uploads the built site (`dist/`) to the web server by SFTP. `pnpm ship` runs lint, tests and the build first.
//   pnpm upload                 uploads what is new or changed, and deletes what is not in `dist/` any more (--prune)
//   pnpm upload -- --dry        only says what would happen
// The settings come from `.env` (not in git, see `.env.example`); a missing password is asked for.
import { readdirSync, statSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { join, posix, relative, sep } from 'node:path';
import Client from 'ssh2-sftp-client';

// every file below the folder, as paths with `/` relative to it
export function walk(folder, base = folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    return entry.isDirectory() ? walk(path, base) : [relative(base, path).split(sep).join('/')];
  });
}

// the pages go last, so that nobody gets a page whose files are not there yet
export const inOrder = (files) => [...files].sort((a, b) => Number(a.endsWith('.html')) - Number(b.endsWith('.html')) || a.localeCompare(b));

// what to do: upload what is not on the server or has another size (the pages always, their name stays the same),
// delete what the server has too much
export function plan(local, remote, { prune = false } = {}) {
  const upload = local.filter(({ path, size }) => path.endsWith('.html') || remote.get(path) !== size).map(({ path }) => path);
  const known = new Set(local.map(({ path }) => path));
  const remove = prune && local.length > 0 ? [...remote.keys()].filter((path) => !known.has(path)) : [];
  return { upload: inOrder(upload), remove: remove.sort() };
}

// the files on the server below the folder, with their sizes
async function listRemote(sftp, folder, base = folder) {
  const found = new Map();
  for (const entry of await sftp.list(folder)) {
    const path = posix.join(folder, entry.name);
    if (entry.type === 'd') {
      for (const [name, size] of await listRemote(sftp, path, base)) { found.set(name, size); }
    } else {
      found.set(posix.relative(base, path), entry.size);
    }
  }
  return found;
}

function ask(question, { hidden = false } = {}) {
  const lines = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  if (hidden) { lines._writeToOutput = () => {}; }
  return new Promise((resolve) => lines.question(question, (answer) => {
    lines.close();
    if (hidden) { console.log(''); }
    resolve(answer);
  }));
}

const asBase64 = (hex) => Buffer.from(hex, 'hex').toString('base64').replace(/=+$/, '');

async function main() {
  const { SFTP_HOST, SFTP_PORT = '22', SFTP_USER, SFTP_REMOTE_DIR = '/site', SFTP_LOCAL_DIR = './dist', SFTP_FINGERPRINT } = process.env;
  const dry = process.argv.includes('--dry');
  const prune = process.argv.includes('--prune');
  const missing = Object.entries({ SFTP_HOST, SFTP_USER }).filter(([, value]) => !value).map(([name]) => name);
  if (missing.length > 0) { throw new Error(`${missing.join(' and ')} must be set in .env (see .env.example)`); }

  const files = walk(SFTP_LOCAL_DIR);
  if (!files.includes('index.html')) { throw new Error(`${SFTP_LOCAL_DIR} has no index.html: run "pnpm build" first`); }
  const local = files.map((path) => ({ path, size: statSync(join(SFTP_LOCAL_DIR, path)).size }));

  const password = process.env.SFTP_PASSWORD || await ask(`Password for ${SFTP_USER}@${SFTP_HOST}: `, { hidden: true });
  const sftp = new Client();
  let trusted = false;
  await sftp.connect({
    host: SFTP_HOST,
    port: Number(SFTP_PORT),
    username: SFTP_USER,
    password,
    hostHash: 'sha256',
    // password login is only safe with the right server: the fingerprint is pinned in .env
    hostVerifier: (hash) => {
      const found = `SHA256:${asBase64(hash)}`;
      trusted = found === SFTP_FINGERPRINT;
      if (!trusted) { console.log(`Fingerprint of the server: ${found}`); }
      return trusted || !SFTP_FINGERPRINT;
    },
  });
  try {
    if (!trusted) {
      if (SFTP_FINGERPRINT) { throw new Error('the fingerprint of the server is not the one in .env'); }
      if (!/^y(es)?$/i.test(await ask('No fingerprint is set in .env. Is this the right server? (y/N) '))) { throw new Error('stopped'); }
      console.log('Put the line above into .env as SFTP_FINGERPRINT=..., then the question does not come again.');
    }
    const remote = await sftp.exists(SFTP_REMOTE_DIR) ? await listRemote(sftp, SFTP_REMOTE_DIR) : new Map();
    const { upload, remove } = plan(local, remote, { prune });
    console.log(`${upload.length} of ${local.length} files to upload, ${remove.length} to delete${dry ? ' (dry run: nothing is done)' : ''}`);
    for (const path of upload) { console.log(`  + ${path}`); }
    for (const path of remove) { console.log(`  - ${path}`); }
    if (dry) { return; }
    for (const path of upload) {
      const target = posix.join(SFTP_REMOTE_DIR, path);
      await sftp.mkdir(posix.dirname(target), true);
      await sftp.fastPut(join(SFTP_LOCAL_DIR, path), target);
    }
    for (const path of remove) { await sftp.delete(posix.join(SFTP_REMOTE_DIR, path)); }
    console.log('Done.');
  } finally {
    await sftp.end();
  }
}

// not when the tests import the functions above
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => { console.error(`Upload failed: ${error.message}`); process.exit(1); });
}
