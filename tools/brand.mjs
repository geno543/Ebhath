// brand/mark.png → the mark and the icons the site serves: node tools/brand.mjs
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

mkdirSync('public/brand', { recursive: true });
const mark = sharp('brand/mark.png').trim();
await mark.clone().resize(176).webp({ quality: 90 }).toFile('public/brand/mark.webp');
const square = async (size, pad, file, background) =>
  sharp(await mark.clone().resize(size - pad * 2, size - pad * 2, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer())
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: background ?? { r: 0, g: 0, b: 0, alpha: 0 } })
    .flatten(background ? { background } : false)
    .png()
    .toFile(file);
await square(192, 0, 'public/icon-192.png');
await square(512, 0, 'public/icon-512.png');
await square(180, 18, 'public/apple-icon.png', '#ffffff');
await square(48, 0, 'public/favicon.png');
console.log('brand marks written');
