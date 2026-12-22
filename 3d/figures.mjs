// The picture on each topic's sheet: one figure per topic, drawn in the thin repeated lines of
// Ebhath's program marks. A figure is SVG for a 680 x 960 sheet; `ink` is the line, everything is seeded
// so a rebuild gives the same drawing.
const TAU = Math.PI * 2;
const X = 340, Y = 460; // the middle of the drawing
const f = (n) => +n.toFixed(1);
const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, n > 1 ? i / (n - 1) : 0));
const random = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
const gauss = (r) => (r() + r() + r() + r() - 2) * 0.9;
const pol = (cx, cy, r, a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
const path = (pts, close = '') => `<path d="M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}${close}"/>`;
const line = (x1, y1, x2, y2, w) => `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}"${w ? ` stroke-width="${w}"` : ''}/>`;
const ring = (x, y, r, w) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"${w ? ` stroke-width="${w}"` : ''}/>`;
const dot = (x, y, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#fff" stroke="none"/>`;
const box = (x, y, w, h, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" ${extra}/>`;
const solid = 'fill="#fff" stroke="none"';
const clip = (id, shape, inner) => `<clipPath id="${id}">${shape}</clipPath><g clip-path="url(#${id})">${inner}</g>`;
/** Hatching over the whole sheet, `a` radians from level. */
const hatch = (gap, a, w = 5) => `<g transform="rotate(${f((a * 360) / TAU)} ${X} ${Y})">${range(Math.ceil(1500 / gap), (i) => line(-500, Y - 750 + i * gap, 1180, Y - 750 + i * gap, w)).join('')}</g>`;
/** A closed wobbling outline, for contours and prints. */
const blob = (cx, cy, r, seed, wob = 0.16) => {
  const q = random(seed), p = range(4, () => [q() * TAU, (q() - 0.5) * 2 * wob]);
  return path(range(90, (i) => { const a = (i / 90) * TAU; return pol(cx, cy, r * (1 + p.reduce((s, [o, k], n) => s + Math.sin(a * (n + 2) + o) * k, 0)), a); }), 'Z');
};
/** The four parts of a reference as four fills; a style is their order. */
const reference = (parts, numbered) => {
  const H = { author: 150, year: 110, title: 230, journal: 170 };
  const fill = {
    author: (y, h) => box(60, y, 560, h, solid),
    year: (y, h) => range(3, (r) => range(15, (c) => dot(78 + c * 37.4, y + 20 + (r * (h - 40)) / 2, 11)).join('')).join(''),
    title: (y, h) => range(8, (i, t) => line(60, y + 5 + t * (h - 10), 620, y + 5 + t * (h - 10), 9)).join(''),
    journal: (y, h) => clip(`j${y}`, box(60, y, 560, h), hatch(30, -TAU / 8, 9)),
    slanted: (y, h) => clip(`s${y}`, `<path d="M110 ${y}H620L570 ${y + h}H60Z"/>`, hatch(30, -TAU / 5.2, 9)),
  };
  let y = 70;
  return parts.map((p) => { const h = H[p === 'slanted' ? 'journal' : p]; const s = fill[p](y, h); y += h + 36; return s; }).join('') + (numbered ? `<circle cx="112" cy="145" r="40" fill="#000" stroke="none"/>` : '');
};

export const figures = {
  // the program mark, wound on
  'introduction-to-the-course': () => range(26, (i, t) => { const s = 500 - i * 17.5; return box(X - s / 2, Y - s / 2, s, s, `rx="${f(s * 0.24)}" transform="rotate(${f(20 + i * 6.2)} ${X} ${Y})"`); }).join(''),
  // ask, test, ask again: rounds that close in
  'scientific-method': () => path(range(700, (i, t) => pol(X, Y, 285 * (1 - t) ** 0.8, t * TAU * 11))) + dot(X, Y, 17),
  // your own data, and what others have written
  'types-of-research': () => clip('l', box(0, 0, X - 9, 960), range(17, (r) => range(17, (c) => { const x = X - 288 + c * 36, y = Y - 288 + r * 36; return Math.hypot(x - X, y - Y) < 286 ? dot(x, y, 10.5) : ''; }).join('')).join('')) + clip('r', `<path d="M${X + 9} ${Y - 290}A290 290 0 0 1 ${X + 9} ${Y + 290}Z"/>`, hatch(18, 0, 6)),
  // a question coming out of a field of points
  'research-question': () => {
    const near = (x, y) => { // distance to the mark's centre line
      let d = Math.hypot(x - 340, y - 760) - 16;
      const bow = Math.atan2(y - 330, x - 340), on = bow > -Math.PI && bow < TAU / 5.4 ? true : bow > 3;
      if (on) d = Math.min(d, Math.abs(Math.hypot(x - 340, y - 330) - 150));
      const t = Math.max(0, Math.min(1, (y - 450) / 170)); d = Math.min(d, Math.hypot(x - (423 - 83 * Math.min(1, t * 1.9)), y - Math.max(450, Math.min(630, y))));
      return d;
    };
    return range(39, (r) => range(27, (c) => { const x = 54 + c * 22, y = 62 + r * 22, d = near(x, y); return dot(x, y, d < 40 ? 11.2 : Math.max(2.6, 6 - d * 0.03)); }).join('')).join('');
  },
  // one idea, its parts, and theirs
  outline: () => {
    const out = [], grow = (x, y, w, n) => { out.push(dot(x, y, [18, 13, 9, 6][n])); if (n === 3) return; const k = [3, 3, 3][n], y2 = y + 235; range(k, (i) => { const x2 = x - w / 2 + (w * (i + 0.5)) / k; out.push(`<path d="M${f(x)} ${y}C${f(x)} ${y + 120} ${f(x2)} ${y2 - 120} ${f(x2)} ${y2}"/>`); grow(x2, y2, w / k, n + 1); }); };
    grow(X, 110, 580, 0); return out.join('');
  },
  // the whole paper, small
  abstract: () => { const k = (i) => 0.8 ** i, at = (i) => [430 - 370 * k(i), 640 - 570 * k(i), 560 * k(i), 790 * k(i)]; return range(8, (i) => box(...at(i))).join('') + box(...at(8), solid); },
  // wide, then narrower, then your question
  introduction: () => range(31, (i, t) => { const w = 570 * (1 - t) ** 0.9 + 16; return line(X - w / 2, 80 + t * 740, X + w / 2, 80 + t * 740, 9); }).join('') + dot(X, 860, 20),
  // who wrote about what, and who sits near whom
  'literature-review': () => {
    const r = random(41), hubs = [[205, 235, 21], [475, 455, 19], [215, 705, 20]], p = hubs.flatMap(([x, y, n], h) => range(n, () => [x + gauss(r) * 172, y + gauss(r) * 172, h, 5 + r() * 9]).concat([[x, y, h, 26]]));
    const e = p.flatMap((a, i) => p.slice(i + 1).filter((b) => (a[2] === b[2] && (b[3] === 26 || Math.hypot(a[0] - b[0], a[1] - b[1]) < 82)) || (a[3] === 26 && b[3] === 26)).map((b) => line(a[0], a[1], b[0], b[1], 3.4)));
    return e.join('') + p.map((a) => dot(a[0], a[1], a[3])).join('');
  },
  // two slits, the same result for whoever repeats it
  methods: () => clip('m', box(50, 70, 580, 790), [240, 440].map((x) => range(27, (i) => ring(x, 858, 26 + i * 31)).join('')).join('')),
  // measurements, and the line through them
  results: () => {
    const r = random(9), at = (x) => 790 - x * 0.98 - 20;
    return line(60, 70, 60, 860, 7) + line(60, 860, 625, 860, 7) + range(13, (i) => { const x = 108 + i * 40, y = at(x - 60) + gauss(r) * 78, e = 26 + r() * 40; return line(x, y - e, x, y + e, 4) + line(x - 11, y - e, x + 11, y - e, 4) + line(x - 11, y + e, x + 11, y + e, 4) + dot(x, y, 13); }).join('') + line(80, at(20), 620, at(560), 9);
  },
  // your findings laid over everyone else's
  discussion: () => clip('d1', ring(250, 365, 205), hatch(17, TAU / 8, 6)) + clip('d2', ring(430, 570, 205), hatch(17, -TAU / 8, 6)) + ring(250, 365, 205) + ring(430, 570, 205),
  // every thread, one end
  conclusion: () => range(25, (i, t) => { const x = 55 + t * 570; return `<path d="M${f(x)} 70C${f(x)} 420 ${X} 470 ${X} 800"/>`; }).join('') + dot(X, 815, 46),
  // the people in the room
  acknowledgements: () => range(5, (r) => range(r % 2 ? 4 : 5, (c, t) => { const x = X + (c - (r % 2 ? 1.5 : 2)) * 122, y = 128 + r * 160; return `<path d="M${f(x - 49)} ${y + 98}A49 49 0 0 1 ${f(x + 49)} ${y + 98}Z" ${solid}/>` + dot(x, y + 14, 27); }).join('')).join(''),
  // each paper leaning on the ones before it
  citations: () => { const r = random(5); return range(15, (i) => dot(60 + i * 40, 690, 9 + (i * 7) % 8)).join('') + range(38, () => { const a = Math.floor(r() * 14), b = a + 1 + Math.floor(r() * (14 - a)), x1 = 60 + a * 40, x2 = 60 + b * 40, w = (x2 - x1) / 2; return `<path d="M${x1} 690A${w} ${f(w * 2.15)} 0 0 1 ${x2} 690" stroke-width="4"/>`; }).join(''); },
  apa: () => reference(['author', 'year', 'title', 'journal']),
  mla: () => reference(['author', 'title', 'journal', 'year']),
  ama: () => reference(['author', 'title', 'slanted', 'year'], true),
  vancouver: () => reference(['author', 'title', 'journal', 'year'], true),
  // the same print, twice
  plagiarism: () => [[245, 300], [435, 640]].map(([x, y]) => `<g>${range(12, (i) => blob(x, y, 205 - i * 17, 77, 0.075)).join('')}</g>`).join(''),
  // one thing, said another way
  paraphrasing: () => range(17, (i, t) => { const s = 285 - i * 15.5, n = 2 + 14 * (1 - t) ** 2; return path(range(120, (k) => { const a = (k / 120) * TAU, c = Math.cos(a), d = Math.sin(a), q = (Math.abs(c) ** n + Math.abs(d) ** n) ** (-1 / n); return [X + c * q * s, Y + d * q * s]; }), 'Z'); }).join(''),
  // everything leaning one way
  bias: () => range(17, (r) => range(12, (c) => { const x = 62 + c * 50.5, y = 80 + r * 48, d = Math.hypot(x - 470, y - 300), a = Math.PI / 2 + (Math.atan2(y - 300, x - 470) - Math.PI / 2) * Math.exp(-((d / 330) ** 2)), l = 20; return d < 58 ? '' : line(x - Math.cos(a) * l, y - Math.sin(a) * l, x + Math.cos(a) * l, y + Math.sin(a) * l, 7); }).join('')).join('') + dot(470, 300, 36),
  // a map with one place worth walking to
  'finding-sources': () => clip('c', box(50, 70, 580, 790), range(23, (i) => blob(400, 380, 44 + i * 29, 19, 0.11)).join('')) + dot(400, 380, 21),
  // five questions to put to a source
  'craap-test': () => { const at = (i, r) => pol(X, Y, r, -TAU / 4 + (i * TAU) / 5), five = (r) => range(5, (i) => at(i, r)); return range(6, (i) => path(five(300 - i * 48), 'Z')).join('') + range(5, (i) => line(X, Y, ...at(i, 300))).join('') + `<path d="M${[250, 185, 285, 150, 230].map((r, i) => at(i, r).map(f).join(' ')).join('L')}Z" fill="#fff" fill-opacity=".92" stroke="none"/>`; },
  // not from the first line to the last
  'reading-papers': () => { const r = random(3), stops = [[120, 110], [540, 190], [180, 330], [520, 800], [150, 720], [470, 470], [210, 560]]; return range(24, (i) => line(60, 85 + i * 33.5, i % 6 === 5 ? 60 + 200 + r() * 200 : 620, 85 + i * 33.5, 4)).join('') + `<g stroke-width="13" stroke-linejoin="round">${path(stops)}</g>` + stops.map(([x, y]) => dot(x, y, 25)).join(''); },
  // out of your hands and into the world
  publishing: () => range(73, (i, t) => { const a = Math.PI + t * Math.PI, l = [330, 560, 430, 700, 380, 620][i % 6]; const [x1, y1] = pol(X, 850, 90, a), [x2, y2] = pol(X, 850, l, a); return line(x1, y1, x2, y2, 5) + dot(x2, y2, 7); }).join('').replace(/^/, '<clipPath id="p"><rect x="40" y="60" width="600" height="800"/></clipPath><g clip-path="url(#p)">') + '</g>' + `<path d="M${X - 62} 850A62 62 0 0 1 ${X + 62} 850Z" ${solid}/>`,
  // issue on issue
  'high-school-journals': () => range(17, (i) => { const y = 760 - i * 33; return `<path d="M${X} ${y - 150}L${X + 280} ${y}L${X} ${y + 150 - 45}L${X - 280} ${y}Z" ${i === 16 ? solid : 'fill="#000"'}/>`; }).join(''),
  // ridge after ridge
  'programs-and-competitions': () => { const r = random(12); return range(21, (i, t) => { const y = 250 + i * 29, k = range(4, () => [90 + r() * 500, 26 + r() * 34, r()]); const pts = range(150, (j, u) => { const x = 50 + u * 580, env = Math.exp(-(((x - X) / 200) ** 4)); return [x, y - env * k.reduce((s, [c, w, h]) => s + h * 115 * Math.exp(-(((x - c) / w) ** 2)), 0)]; }); return path(pts).replace('/>', ' fill="#000"/>'); }).join(''); },
  // layers that pass a signal on
  'tools-and-ai': () => { const L = [5, 8, 8, 4].map((n, l) => range(n, (i) => [75 + l * 177, Y + (i - (n - 1) / 2) * 96])); return L.slice(1).flatMap((b, l) => L[l].flatMap((p) => b.map((q) => line(...p, ...q, 2.4)))).join('') + L.flat().map(([x, y]) => dot(x, y, 19)).join(''); },
  // what it is all for
  closing: () => ring(X, Y, 288) + range(7, (i) => `<ellipse cx="${X}" cy="${Y}" rx="${f(288 * Math.sin(((i + 0.5) / 7) * (TAU / 4)))}" ry="288"/>`).join('') + range(13, (i) => { const y = -288 + ((i + 1) * 576) / 14, w = Math.sqrt(288 ** 2 - y ** 2); return line(X - w, Y + y, X + w, Y + y); }).join(''),
};
