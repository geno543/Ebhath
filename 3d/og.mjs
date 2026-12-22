// The picture a shared link shows: node 3d/og.mjs → public/og.png (1200 x 630)
import fs from 'node:fs';
import { chromium } from '@playwright/test';
const { hero } = JSON.parse(fs.readFileSync('messages/en.json', 'utf8'));
const data = (f, type) => `data:${type};base64,${fs.readFileSync(f).toString('base64')}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@700;800&display=block"><style>*{margin:0}body{position:relative;width:1200px;height:630px;overflow:hidden;background:#fff;color:#0d1b3e;font-family:'Schibsted Grotesk'}
.b{position:absolute;left:64px;top:52px;display:flex;align-items:center;gap:14px;font-size:34px;font-weight:700}.b img{width:58px}h1{position:absolute;left:64px;bottom:64px;width:600px;font-size:78px;line-height:1.02;font-weight:800;letter-spacing:-.035em;text-wrap:balance}.s{position:absolute;right:-40px;top:-50px;width:730px}</style>
<img class="s" src="${data('public/stair/still.webp', 'image/webp')}"><div class="b"><img src="${data('public/brand/mark.webp', 'image/webp')}">Ebhath</div><h1>${hero.title}</h1>`, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'public/og.png' });
await browser.close();
