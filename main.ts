// Kamar 13 hand-in program (Node 22, standard library only).
//
// Copies game/ and screenshots/ from this repository into the output
// directory and writes dossier.json — the summary the judge reads — with
// make.fun's vendored buildDossier. Validates its own output first: the
// game entry page must exist, screenshots must number 3 or 4 and fit the
// per-image cap, and the dossier must fit the scorer's caps.
// Deterministic: two runs over the same tree write identical output.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

if (!existsSync(join(gameDir, 'index.html'))) {
  throw new Error('game/index.html is missing — nothing to hand in');
}
const screenshots = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((name) => /\.(png|jpe?g)$/i.test(name)).sort()
  : [];
if (screenshots.length < 3 || screenshots.length > 4) {
  throw new Error(`screenshots/ must hold 3 or 4 images, found ${screenshots.length}`);
}
for (const name of screenshots) {
  const bytes = statSync(join(shotsDir, name)).size;
  if (bytes > 262144) {
    throw new Error(`screenshots/${name} is ${bytes} bytes, over the 256 KiB cap`);
  }
}

mkdirSync(out, { recursive: true });
cpSync(gameDir, join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// Caps mirror the scorer's gate: at most 4 screenshots of 256 KiB, at
// most 993 files / 48 MiB under game/, paths under 1000 bytes, dossier
// text capped at 160 KiB.
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);

console.log(
  `Kamar 13 handed in: game/ + ${screenshots.length} screenshots (${screenshots.join(', ')}), `
  + `dossier.json ${Buffer.byteLength(dossier)} bytes -> ${out}`,
);
