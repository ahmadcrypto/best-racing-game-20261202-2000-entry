// Ojek Kilat — the hand-in program for the best-racing-game bounty.
//
// The game is the static files in game/ (a desktop browser loads them offline:
// game/index.html and its ES modules, no library, no network request). This
// program copies game/ and screenshots/ beside it into the output directory
// and writes output/dossier.json, the summary the judge reads, with the
// vendored make.fun library.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally: node serve.ts, then open http://localhost:8080

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps (this bounty's gate.json): only text_max_bytes shapes
// the dossier's bytes; the others refuse an entry the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(from, to) {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

copyTree(join(here, 'game'), join(outDir, 'game'));
if (existsSync(join(here, 'screenshots'))) {
  copyTree(join(here, 'screenshots'), join(outDir, 'screenshots'));
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  console.log(`dossier.json written to ${join(outDir, 'dossier.json')}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(handInReport(outDir, err));
    process.exitCode = 1;
  } else {
    throw err;
  }
}

// What to print when buildDossier refuses: the refusal itself, plus a short
// inventory of the two folders so the cause is visible at a glance.
function handInReport(dir, err) {
  const lines = [`main.ts: no dossier.json written: ${err.message}`];
  const shotsDir = join(dir, 'screenshots');
  try {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile())
      .map((e) => e.name)
      .sort();
    lines.push(`screenshots/: ${shots.length} file(s)`);
    for (const name of shots) {
      lines.push(`  ${name}: ${lstatSync(join(shotsDir, name)).size} bytes (max ${caps.screenshots?.max_bytes})`);
    }
  } catch {
    lines.push('screenshots/: cannot be read');
  }
  const gameDir = join(dir, 'game');
  try {
    lines.push(`game/index.html: ${lstatSync(join(gameDir, 'index.html')).size} bytes`);
  } catch {
    lines.push('game/index.html: missing');
  }
  return lines.join('\n');
}
