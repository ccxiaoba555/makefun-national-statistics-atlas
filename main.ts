import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function ensureFolder(path: string): void {
  mkdirSync(path, { recursive: true });
}

function copyTree(from: string, to: string): void {
  cpSync(from, to, { recursive: true });
}

function main(): void {
  const baseDir = dirname(fileURLToPath(import.meta.url));
  const targetRoot = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

  ensureFolder(targetRoot);

  copyTree(join(baseDir, 'app'), join(targetRoot, 'app'));

  const shotsTarget = join(targetRoot, 'screenshots');
  ensureFolder(shotsTarget);

  const shotsSource = join(baseDir, 'screenshots');
  if (existsSync(shotsSource)) {
    copyTree(shotsSource, shotsTarget);
  }

  const dossierPath = join(targetRoot, 'dossier.json');
  writeFileSync(dossierPath, buildDossier(targetRoot, LIMITS));
}

main();
