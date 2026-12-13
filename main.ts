import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || path.join(ROOT, 'out');

if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

function copyRecursive(src: string, dest: string) {
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
  for (const item of fs.readdirSync(src)) {
    const srcPath = path.join(src, item);
    const destPath = path.join(dest, item);
    if (fs.statSync(srcPath).isDirectory()) {
      copyRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// Clean only contents inside outDir
for (const item of fs.readdirSync(outDir)) {
  const full = path.join(outDir, item);
  if (fs.statSync(full).isDirectory()) fs.rmSync(full, { recursive: true, force: true });
  else fs.unlinkSync(full);
}

copyRecursive(path.join(ROOT, 'game'), path.join(outDir, 'game'));
copyRecursive(path.join(ROOT, 'screenshots'), path.join(outDir, 'screenshots'));

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const dossierJson = buildDossier(outDir, caps);
fs.writeFileSync(path.join(outDir, 'dossier.json'), dossierJson);
console.log('Build complete');
