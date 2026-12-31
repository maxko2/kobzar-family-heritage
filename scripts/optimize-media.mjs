import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const INBOX = path.resolve('media-inbox');
const OUT = path.resolve('public/media');
fs.mkdirSync(INBOX, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

const SUPPORTED = new Set(['.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff', '.avif']);
const files = fs.readdirSync(INBOX).filter(f => SUPPORTED.has(path.extname(f).toLowerCase()));

if (!files.length) {
  console.log('No images found in media-inbox/. Drop JPG/PNG files there and re-run `npm run optimize-media`.');
  process.exit(0);
}

for (const file of files) {
  const src = path.join(INBOX, file);
  const base = path.parse(file).name.toLowerCase().replace(/[^a-z0-9_-]+/g, '_');
  const fullOut = path.join(OUT, `${base}.webp`);
  const thumbOut = path.join(OUT, `${base}_thumb.webp`);

  await sharp(src)
    .rotate()
    .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(fullOut);

  await sharp(src)
    .rotate()
    .resize({ width: 320, height: 320, fit: 'cover', position: 'attention' })
    .webp({ quality: 78 })
    .toFile(thumbOut);

  const fKb = Math.round(fs.statSync(fullOut).size / 1024);
  const tKb = Math.round(fs.statSync(thumbOut).size / 1024);
  console.log(`✓ ${file} -> public/media/${base}.webp (${fKb} KB) + ${base}_thumb.webp (${tKb} KB)`);
}
