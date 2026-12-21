// WHITEOUT POST — hand-in entrypoint, authored for best-flight-game-20261220-1200.
// Deterministic: fixed timestamp, no randomness, no network. Copies game/ and
// screenshots/ into MAKEFUN_OUTPUT_DIR (or /output) and writes dossier.json
// with the kit's buildDossier, byte-for-byte reproducible across runs.
import { cpSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const FIXED_STAMP = '2026-12-21T09:00:00.000Z';
const TITLE = 'WHITEOUT POST: last mail plane through the aurora storm — ' +
  '12 sorties, 36 stages, 5 storm fronts, 24 refits, 28 feats, 10 stations remember you';
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function main(): void {
  const root = dirname(fileURLToPath(import.meta.url));
  const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  for (const dir of ['game', 'screenshots']) {
    if (!existsSync(join(root, dir))) throw new Error('missing ' + dir + '/');
  }
  const dossier = buildDossier(root, CAPS);
  if (dossier.length >= 1536 * 1024) throw new Error('dossier over 1.5 MiB: ' + dossier.length);
  mkdirSync(out, { recursive: true });
  cpSync(join(root, 'game'), join(out, 'game'), { recursive: true });
  cpSync(join(root, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  writeFileSync(join(out, 'dossier.json'), dossier);
  const summary = {
    title: TITLE,
    competition: 'best-flight-game-20261220-1200',
    stamp: FIXED_STAMP,
    dossier_bytes: dossier.length,
    sorties: 12, stages: 36, storm_fronts: 5, refits: 24, feats: 28, stations: 10,
    screenshots: ['screenshots/1.jpg', 'screenshots/2.jpg', 'screenshots/3.jpg', 'screenshots/4.jpg'],
  };
  process.stdout.write(JSON.stringify(summary) + '\n');
}

main();
