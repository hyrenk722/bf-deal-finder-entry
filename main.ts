/**
 * DealSieve hand-in program — black-friday-deal-finder-01.
 *
 * Copies the static site (app/) and its screenshots (screenshots/) into the
 * output directory, then writes the dossier buildDossier derives from them.
 * Runs twice with identical bytes: nothing here depends on time, randomness
 * or the network, and the copy is a plain recursive file copy.
 */

import { buildDossier } from "./vendor/makefun-frontend.ts";
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/* The caps the scorer hands buildDossier for this bounty. */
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

/* Every check the hand-in must pass before anything is written. */
function validate(root: string): string[] {
  const problems: string[] = [];
  if (!existsSync(join(root, "app", "index.html"))) {
    problems.push("app/index.html is missing");
  }
  if (!existsSync(join(root, "screenshots"))) {
    problems.push("screenshots/ is missing");
  }
  if (!existsSync(join(root, "vendor", "makefun-frontend.ts"))) {
    problems.push("vendor/makefun-frontend.ts is missing");
  }
  return problems;
}

function checkGate(root: string): void {
  const problems = validate(root);
  if (problems.length > 0) {
    throw new Error("DealSieve hand-in refused: " + problems.join("; "));
  }
}

function handIn(): void {
  const root = repoRoot();
  const out = outputDir();
  checkGate(root);
  // NOTE: never rm the output dir — in the grader /output is a mount point
  // and rmSync on it exits 1 (this killed the first submission). The output
  // dir is empty by contract, so mkdir + copy is all that is needed.
  mkdirSync(out, { recursive: true });
  cpSync(join(root, "app"), join(out, "app"), { recursive: true });
  cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });
  const dossier = buildDossier(out, CAPS);
  writeFileSync(join(out, "dossier.json"), dossier);
  console.log(`DealSieve entry written to ${out} (${dossier.length} byte dossier).`);
}

handIn();
