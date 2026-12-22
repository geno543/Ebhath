// The team, cut out for the coloured panels.
//   photos-src/team/*.png → public/people/<id>.webp   the three teachers, trimmed
//                         → public/team/<id>.webp     everyone else, one size, eyes on one line
// Only the background, the framing and the overall light are touched; the people are as photographed.
// `*-cut.png` are the photos that came with a background, already cut out of it.
import fs from 'node:fs';
import sharp from 'sharp';

fs.mkdirSync('public/people', { recursive: true });
fs.mkdirSync('public/team', { recursive: true });
/** The photo without the faint leftovers of its old background. */
async function clean(file) {
  const { data, info } = await sharp(`photos-src/team/${file}`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 3; i < data.length; i += 4) data[i] = data[i] < 60 ? 0 : data[i];
  return sharp(data, { raw: info }).png().toBuffer();
}

for (const id of ['founder', 'jake', 'olive']) {
  await sharp(await clean(`${id}.png`)).trim().webp({ quality: 88 }).toFile(`public/people/${id}.webp`);
}

// In source pixels: the top of the hair, the chin, the middle of the head; then the height of the head
// in the panel, and the light. A new person needs one more line here and one in src/site/people.ts.
const W = 600, H = 800, CROWN = 84;
const crew = {
  dahman: { file: 'dahman-cut.png', crown: 40, chin: 454, x: 404, head: 420, sharpen: 1.1 },
  abdelaziz: { file: 'abdelaziz-cut.png', crown: 42, chin: 414, x: 372, head: 440 },
  emam: { file: 'emam-wide.png', crown: 84, chin: 316, x: 276, head: 450 },
  negm: { file: 'negm.png', crown: 125, chin: 486, x: 512, head: 440, contrast: 1.12 },
  abdelrahim: { file: 'abdelrahim.png', crown: 58, chin: 261, x: 121, head: 506 },
  atia: { file: 'atia-cut.png', crown: 36, chin: 604, x: 532, head: 460 },
  talaat: { file: 'talaat-cut.png', crown: 0, chin: 868, x: 480, head: 660, contrast: 1.08, saturation: 1.12, round: true },
};
for (const [id, p] of Object.entries(crew)) {
  const k = p.head / (p.chin - p.crown);
  let src = await clean(p.file);
  const { width, height } = await sharp(src).metadata();
  if (p.round) {
    // This photo ends inside the hair: the corners are rounded off so the cut follows the head.
    const mask = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><path d="M0 ${height}V182H151C157 122 285 0 480 0C668 0 786 118 794 182H${width}V${height}z"/></svg>`;
    src = await sharp(src).composite([{ input: Buffer.from(mask), blend: 'dest-in' }]).png().toBuffer();
  }
  let img = sharp(src).resize(Math.round(width * k), Math.round(height * k), { kernel: 'lanczos3' });
  if (p.saturation) img = img.modulate({ saturation: p.saturation });
  if (p.contrast) img = img.linear([p.contrast, p.contrast, p.contrast, 1], [-128 * (p.contrast - 1), -128 * (p.contrast - 1), -128 * (p.contrast - 1), 0]);
  if (p.sharpen) img = img.sharpen({ sigma: p.sharpen });
  const big = await img.png().toBuffer({ resolveWithObject: true });
  const left = Math.round(W / 2 - p.x * k), top = Math.round(CROWN - p.crown * k);
  const cut = { left: Math.max(0, -left), top: Math.max(0, -top) };
  const part = await sharp(big.data)
    .extract({ ...cut, width: Math.min(big.info.width - cut.left, W - Math.max(0, left)), height: Math.min(big.info.height - cut.top, H - Math.max(0, top)) })
    .toBuffer({ resolveWithObject: true });
  const bottom = Math.max(0, top) + part.info.height;
  const out = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: part.data, left: Math.max(0, left), top: Math.max(0, top) }])
    .webp({ quality: 86, alphaQuality: 90 })
    .toFile(`public/team/${id}.webp`);
  console.log(id, `${Math.round(out.size / 1024)} KB`, bottom < H ? `SHORT by ${H - bottom}` : '', left > 0 ? `left gap ${left}` : '', left + big.info.width < W ? `right gap ${W - left - big.info.width}` : '');
}
