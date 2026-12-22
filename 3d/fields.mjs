// The research areas a student can choose, one line drawing each: node 3d/fields.mjs → public/fields/<id>.webp
import fs from 'node:fs';
import sharp from 'sharp';
const W = 960, H = 720, X = W / 2, Y = H / 2, TAU = Math.PI * 2;
const f = (n) => +n.toFixed(1);
const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, n > 1 ? i / (n - 1) : 0));
const random = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
const path = (pts, extra = '') => `<path d="M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}"${extra}/>`;
const dots = (list) => `<path d="${list.map(([x, y, r]) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0`).join('')}" fill="#fff" stroke="none"/>`;

const fields = {
  // a double helix
  biology: () => {
    const at = (x, s) => Y + s * 215 * Math.sin((x / W) * TAU * 1.5 + 0.5), near = (x, s) => Math.cos((x / W) * TAU * 1.5 + 0.5) * s;
    const xs = range(43, (i) => 10 + i * 22.5);
    return xs.map((x) => path([[x, at(x, 1)], [x, at(x, -1)]])).join('') + [1, -1].map((s) => dots(xs.map((x) => [x, at(x, s), 10 + 5 * near(x, s)]))).join('');
  },
  // a stream parting round a cylinder
  physics: () => {
    const R = 118, flow = (c) => range(121, (i) => { const x = i * 8 - X; let y = c + Math.sign(c) * R * Math.exp(-((x / 150) ** 2)); for (let k = 0; k < 30; k++) { const r2 = x * x + y * y, g = y * (1 - (R * R) / r2) - c, d = 1 - (R * R) / r2 + (2 * y * y * R * R) / (r2 * r2); y -= g / Math.max(0.35, d); } return [x + X, y + Y]; });
    return range(15, (i) => 6 + i * 25).flatMap((c) => [flow(c), flow(-c)]).map((p) => path(p)).join('') + dots([[X, Y, R - 16]]);
  },
  // the primes, wound in a square spiral
  mathematics: () => {
    const prime = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
    const out = []; let x = 0, y = 0, dx = 1, dy = 0, run = 1, left = 1, turn = 0;
    for (let n = 1; n < 4300; n++) { const px = X + x * 15.5, py = Y + y * 15.5; if (px > 0 && px < W && py > 0 && py < H) { if (prime(n)) out.push([px, py, 5.6]); else if (n % 2 === 0) out.push([px, py, 1.3]); } x += dx; y += dy; if (--left === 0) { [dx, dy] = [dy, -dx]; if (++turn % 2 === 0) run++; left = run; } }
    return dots(out);
  },
  // a cable-stayed bridge
  engineering: () => {
    const deck = 560, mast = (x) => range(19, (i) => { const reach = 24 + i * 11.6, y = 120 + i * 17; return path([[x - reach * 1.02 * (1 + (18 - i) * 0.0), deck], [x, 540 - (i + 1) * 23]]) + path([[x + reach, deck], [x, 540 - (i + 1) * 23]]); }).join('') + path([[x, 70], [x, 720]], ' stroke-width="13"');
    return mast(240) + mast(720) + path([[0, deck], [W, deck]], ' stroke-width="15"') + range(40, (i) => path([[i * 24 + 12, deck], [i * 24 + 12, deck + 26]])).join('') + path([[0, deck + 28], [W, deck + 28]]);
  },
  // one short rule, run line after line
  'computer-science': () => {
    const s = 12, cols = 161, rows = 58; let row = Array(cols).fill(0); row[80] = 1; let d = '';
    for (let r = 0; r < rows; r++) { row.forEach((v, c) => { const x = X + (c - 80) * s - s / 2; if (v && x > -s && x < W) d += `M${x} ${12 + r * s}h${s - 1.6}v${s - 1.6}h${1.6 - s}z`; }); row = row.map((v, c) => (row[c - 1] ?? 0) ^ (v | (row[c + 1] ?? 0))); }
    return `<path d="${d}" fill="#fff" stroke="none"/>`;
  },
  // rings of carbon
  chemistry: () => {
    const R = 62, w = R * Math.sqrt(3), out = [], at = [];
    for (let r = -1; r < 9; r++) for (let c = -1; c < 11; c++) { const cx = c * w + (r % 2 ? w / 2 : 0), cy = r * R * 1.5, v = range(6, (i) => [cx + R * Math.cos((i / 6) * TAU + TAU / 12), cy + R * Math.sin((i / 6) * TAU + TAU / 12)]); out.push(path([v[2], v[3], v[4], v[5]])); const inner = v.map(([x, y]) => [cx + (x - cx) * 0.8, cy + (y - cy) * 0.8]); if ((r + 3 * c) % 2 === 0) out.push(path([inner[2], inner[3]]), path([inner[4], inner[5]])); at.push([...v[3], 10], [...v[4], 10]); }
    return out.join('') + dots(at);
  },
  // sea level
  'environmental-science': () => range(27, (i, t) => path(range(121, (j) => { const x = j * 8; return [x, 40 + i * 25.5 + (10 + 34 * t) * Math.sin(x / (62 + 70 * t) + i * 0.62) * (0.62 + 0.38 * Math.sin(x / 260 + i * 0.3))]; }), ` stroke-width="${f(3 + t * 6)}"`)).join(''),
  // who is tied to whom
  'social-sciences': () => {
    const r = random(23), R = 318, at = (a) => [X + Math.cos(a) * R, Y + Math.sin(a) * R], n = 72, group = (i) => Math.floor(i / 12);
    return range(150, () => { const a = Math.floor(r() * n); let b = Math.floor(r() * n); if (r() < 0.45) b = group(a) * 12 + Math.floor(r() * 12); if (a === b) return ''; const p = at((a / n) * TAU), q = at((b / n) * TAU); return `<path d="M${p.map(f).join(' ')}Q${X} ${Y} ${q.map(f).join(' ')}" stroke-width="2.6"/>`; }).join('') + dots(range(n, (i) => [...at((i / n) * TAU), i % 12 === 0 ? 13 : 7.5]));
  },
  // what is offered, what is wanted
  business: () => range(17, (i) => { const o = (i - 8) * 26; const curve = (s) => range(61, (j, u) => { const x = u * 980 - 10; return [x, s > 0 ? 80 + 520 * u ** 1.7 + o : 640 - 560 * u ** 1.7 - o]; }); return path(curve(1)) + path(curve(-1)); }).join(''),
};
fs.mkdirSync('public/fields', { recursive: true });
let kb = 0;
for (const [id, draw] of Object.entries(fields)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round">${draw()}</svg>`;
  // A finished picture: the browser would redraw thousands of dots while the page is moving.
  const { size } = await sharp(Buffer.from(svg)).webp({ quality: 80, alphaQuality: 80 }).toFile(`public/fields/${id}.webp`);
  kb += size / 1024;
}
console.log(Object.keys(fields).length, 'fields', Math.round(kb), 'KB');
