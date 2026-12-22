// Prints the 29 sheets: each topic's figure (3d/figures.mjs). No words on the paper.
//   node 3d/textures.mjs   → public/stair/print.webp, a 6 x 5 atlas (white = ink), sheet n in tile n
//                          → public/sheets/<slug>.webp, each sheet on its own colour
//                          → 3d/tex/s/NN.png, ink as alpha, for the still:
//   blender -b --factory-startup -P 3d/sheets.py -- stills blue 1200 1200 56 still:0
import fs from 'node:fs';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { figures } from './figures.mjs';

const slugs = [...fs.readFileSync('src/site/lessons.ts', 'utf8').matchAll(/row\(\d+, '([^']+)'/g)].map((m) => m[1]);
const missing = slugs.filter((s) => !figures[s]);
if (missing.length) throw new Error(`no figure for ${missing.join(', ')}`);
const COLS = 6, ROWS = 5, W = 680, H = 960; // A4, and the atlas stays under 4096 px a side

// ids inside a figure are its own, so two figures never share a clip
const svg = (slug, n) => `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" fill="none" stroke="#fff" stroke-width="5">${figures[slug]().replace(/id="|url\(#/g, (m) => `${m}f${n}`)}</svg>`;
const html = `<html><style>*{margin:0}body{width:${COLS * W}px;display:grid;grid-template-columns:repeat(${COLS},${W}px);background:#000}svg{display:block}</style>${slugs.map(svg).join('')}</html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: COLS * W, height: ROWS * H } });
await page.setContent(html);
const png = await page.screenshot({ clip: { x: 0, y: 0, width: COLS * W, height: ROWS * H } });
await browser.close();

fs.mkdirSync('public/stair', { recursive: true });
fs.mkdirSync('public/sheets', { recursive: true });
fs.mkdirSync('3d/tex/s', { recursive: true });
const out = await sharp(png).resize(3072).grayscale().webp({ quality: 60 }).toFile('public/stair/print.webp');
const LOGO = [[74, 164, 246], [34, 109, 237], [58, 47, 210]];
const color = (t) => {
  const [a, b, k] = t < 0.5 ? [LOGO[0], LOGO[1], t * 2] : [LOGO[1], LOGO[2], t * 2 - 1];
  const [r, g, blue] = a.map((x, i) => Math.round(x + (b[i] - x) * k));
  return { r, g, b: blue };
};
const plate = (background) => sharp({ create: { width: W, height: H, channels: 3, background } });
await Promise.all(
  slugs.map(async (slug, n) => {
    const tile = { left: (n % COLS) * W, top: Math.floor(n / COLS) * H, width: W, height: H };
    const ink = await sharp(png).extract(tile).grayscale().raw().toBuffer();
    const raw = { raw: { width: W, height: H, channels: 1 } };
    const white = await plate('#fff').joinChannel(ink, raw).png().toBuffer();
    await plate(color(n / (slugs.length - 1))).composite([{ input: white }]).webp({ quality: 78 }).toFile(`public/sheets/${slug}.webp`);
    await plate('#000').joinChannel(ink, raw).png().toFile(`3d/tex/s/${String(n).padStart(2, '0')}.png`);
  }),
);
console.log(slugs.length, 'sheets', out.width, 'x', out.height, Math.round(out.size / 1024), 'KB');
