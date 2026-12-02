// SALT MIRROR — Submit ke-8 entrypoint for best-arcade-game-20261201-2000.
// The playable game lives in game/ as plain static files (canvas + ES modules,
// no network, no library). This program hands the entry in: it copies game/
// and screenshots/ into the output folder and writes dossier.json with the
// vendored make.fun library, after checking the scorer's caps itself so a
// local run fails loudly instead of at grading time.
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Local play: node serve.ts  →  http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// Finisher pass (Submit ke-8): sentry perimeter spacing de-overlapped and the
// staged game-over killer corrected to a real bolt kind before screenshots.
const ENTRY = {
  name: 'SALT MIRROR',
  submit: 8,
  competition: 'best-arcade-game-20261201-2000',
  hook: 'parry-only arena — 120ms perfect window pays x2, chain to x8, 6 bolt kinds, boss every 5 waves',
};

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

console.log(`${ENTRY.name} · Submit ke-${ENTRY.submit} · ${ENTRY.competition}`);
console.log(`hook: ${ENTRY.hook}`);
console.log(`handing in game/ + screenshots/ -> ${out}`);

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Caps mirrored from the scorer: at most 4 screenshots of 256 KiB each, the
// dossier text budget, and the game/ file-count and byte ceilings.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`dossier.json written: ${Buffer.byteLength(dossier)} bytes`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exit(1);
  }
  throw err;
}
