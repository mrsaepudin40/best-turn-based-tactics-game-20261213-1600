// Hand-in for Emberfall Tactics: copy the static game and screenshots
// into the output directory and write the dossier with the kit library.
// Node 22 standard library only; MAKEFUN_OUTPUT_DIR stands in for /output.

import {
  chmodSync, cpSync, existsSync, mkdirSync, readdirSync,
  rmSync, statSync, writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Clear contents only, never the directory itself: the grader owns it
// (root-owned, 0777) and chmod on it would fail the whole run.
function clearContents(dir: string): void {
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    return;
  }
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

// Normalise modes for everything handed in, children only.
function normaliseModes(dir: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      chmodSync(path, 0o755);
      normaliseModes(path);
    } else {
      chmodSync(path, 0o644);
    }
  }
}

clearContents(outputDir);
for (const part of ["game", "screenshots"]) {
  cpSync(join(repoRoot, part), join(outputDir, part), { recursive: true });
}
normaliseModes(outputDir);

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
chmodSync(join(outputDir, "dossier.json"), 0o644);

const handedIn = readdirSync(outputDir).sort();
const dossierBytes = statSync(join(outputDir, "dossier.json")).size;
console.log("Emberfall Tactics handed in: " + handedIn.join(", ") +
  " (dossier " + dossierBytes + " bytes)");
