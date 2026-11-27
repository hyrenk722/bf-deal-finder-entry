/**
 * DealSieve hand-in program — black-friday-deal-finder-01.
 *
 * Copies the static site (app/) and its screenshots (screenshots/) into the
 * output directory, then writes the dossier buildDossier derives from them.
 * Runs twice with identical bytes: nothing here depends on time, randomness
 * or the network, and the copy is a plain recursive file copy.
 */

import { buildDossier } from "./vendor/makefun-frontend.ts";
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216
};

function repoRoot(): string {
  return dirname(fileURLToPath(import.meta.url));
}

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR || "/output";
}

function handIn(): void {
  const root = repoRoot();
  const out = outputDir();
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  cpSync(join(root, "app"), join(out, "app"), { recursive: true });
  cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });
  const dossier = buildDossier(out, CAPS);
  writeFileSync(join(out, "dossier.json"), dossier);
  console.log(`DealSieve entry written to ${out} (${dossier.length} byte dossier).`);
}

handIn();
