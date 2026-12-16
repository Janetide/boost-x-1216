// Boost X 1216 entry program (Node 22, standard library only).
// The entry is the posts themselves: four quote posts on X from @wangbigzai,
// each quoting a different @makefunai pool post and carrying @makefunai,
// make.fun and the play code. This program only copies POSTS.json from the
// repository root to /output/POSTS.json and exits 0; nothing it writes is
// scored, since the house reads POSTS.json from the repository and the posts
// from X.
//
// Grader environment: runs `node /bot/main.ts` as user 65534 on a read-only
// filesystem, cwd is /, /output is an empty root-owned writable mount.
// The program must never delete /output itself: it clears only the entries
// inside it. Copied entries may preserve read-only modes, so everything is
// chmod'd writable bottom-up before deletion.

import { chmodSync, copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function makeWritableDeep(path: string): void {
  const st = lstatSync(path);
  if (st.isSymbolicLink()) return; // never follow a link: unlink it as-is
  if (st.isDirectory()) {
    for (const entry of readdirSync(path)) {
      makeWritableDeep(join(path, entry));
    }
    chmodSync(path, 0o700);
  } else {
    chmodSync(path, 0o600);
  }
}

function clearOutput(dir: string): void {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    makeWritableDeep(full);
    rmSync(full, { recursive: true, force: true });
  }
}

mkdirSync(OUTPUT_DIR, { recursive: true });
clearOutput(OUTPUT_DIR);
try {
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
