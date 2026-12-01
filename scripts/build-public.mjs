import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __rootDir = path.resolve(path.dirname(__filename), '..');
const publicDir = path.join(__rootDir, 'public');

const FILES_TO_COPY = [
  'index.html',
  'styles.css',
  'src/app.js',
  'src/cacheDb.js',
  'src/compare.js',
  'src/search.js',
  'data/formasi.js',
  'data/extendedFormasi.js'
];

const OPTIONAL_FILES = ['data/live-2026.json'];

await fs.rm(publicDir, { recursive: true, force: true });
for (const relPath of FILES_TO_COPY) {
  const src = path.join(__rootDir, relPath);
  const dest = path.join(publicDir, relPath);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.copyFile(src, dest);
}

let copiedCount = FILES_TO_COPY.length;
for (const relPath of OPTIONAL_FILES) {
  const src = path.join(__rootDir, relPath);
  const exists = await fs.stat(src).then((s) => s.isFile()).catch(() => false);
  if (exists) {
    const dest = path.join(publicDir, relPath);
    await fs.mkdir(path.dirname(dest), { recursive: true });
    await fs.copyFile(src, dest);
    copiedCount += 1;
  }
}

console.log(`Built public/ with ${copiedCount} frontend assets.`);
