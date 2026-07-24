/**
 * Build-time photo fetch.
 *
 * Downloads the school's photographs (currently hosted on the previous
 * thepaatashala.com site) into public/images/school/ so the deployed site
 * serves them same-origin instead of hotlinking. Runs automatically via the
 * npm `prebuild` hook; files already present on disk are kept as-is, so
 * committing real files into public/images/school/ permanently replaces the
 * download (see README → "Photography").
 *
 * Set SKIP_PHOTO_FETCH=1 to bypass entirely (e.g. offline local builds).
 */
import { mkdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';

const OUT_DIR = new URL('../public/images/school/', import.meta.url).pathname;

const PHOTOS = [
  { file: 'hero.png', url: 'https://thepaatashala.com/img/carousel/1765550190_693c286e1f496.png' },
  { file: 'classroom.jpg', url: 'https://thepaatashala.com/img/carousel/1765543319_693c0d97e8810.jpg' },
  { file: 'play.jpg', url: 'https://thepaatashala.com/img/carousel/1765548085_693c203595705.jpg' },
  { file: 'learning.jpeg', url: 'https://thepaatashala.com/img/programs/1765547509_693c1df550a6a.jpeg' },
  { file: 'creative.jpg', url: 'https://thepaatashala.com/img/programs/1765547959_693c1fb7e9d1f.jpg' },
  { file: 'library.jpeg', url: 'https://thepaatashala.com/img/programs/1765547744_693c1ee0c1b7f.jpeg' },
  { file: 'campus.jpg', url: 'https://thepaatashala.com/img/about-1.jpg' },
];

async function exists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function download(url, attempts = 3) {
  let lastError;
  for (let i = 1; i <= attempts; i += 1) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20_000);
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': 'ArkleySchools-SiteBuild/1.0' },
      });
      clearTimeout(timer);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      lastError = error;
      if (i < attempts) await new Promise((r) => setTimeout(r, 1500 * i));
    }
  }
  throw lastError;
}

if (process.env.SKIP_PHOTO_FETCH === '1') {
  console.log('[photos] SKIP_PHOTO_FETCH=1 — skipping photo download.');
  process.exit(0);
}

await mkdir(OUT_DIR, { recursive: true });
const missing = [];

for (const photo of PHOTOS) {
  const target = path.join(OUT_DIR, photo.file);
  if (await exists(target)) {
    console.log(`[photos] ${photo.file} already present — keeping existing file.`);
    continue;
  }
  try {
    const data = await download(photo.url);
    await writeFile(target, data);
    console.log(`[photos] downloaded ${photo.file} (${(data.length / 1024).toFixed(0)} KiB)`);
  } catch (error) {
    console.error(`[photos] FAILED ${photo.file} from ${photo.url}: ${error.message}`);
    missing.push(photo.file);
  }
}

if (missing.length > 0) {
  console.error(
    `\n[photos] ${missing.length} photo(s) could not be fetched: ${missing.join(', ')}.\n` +
      '[photos] Fix: commit the real image files to public/images/school/, or set ' +
      'SKIP_PHOTO_FETCH=1 to build without them (pages will show broken images).'
  );
  process.exit(1);
}

console.log('[photos] all photos in place.');
