// Play feature graphic (1024×500): node scripts/feature-graphic.mjs → store/images/feature-graphic-1024x500.png
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const b64 = f => fs.readFileSync(path.join(root, f)).toString('base64');
const font = f => 'data:font/woff2;base64,' + b64('src/fonts/' + f);
const icon = 'data:image/png;base64,' + b64('store/images/icon-512.png');
const NAME = 'Fortilean', TAG = 'Fat down. Muscle up.', SUB = 'Lifting, cardio, body fat, steps and recovery in one app';
const html = `<style>
@font-face{font-family:BC;font-weight:700;src:url(${font('barlow-condensed-latin-700-normal.woff2')})}
@font-face{font-family:B;font-weight:500;src:url(${font('barlow-latin-500-normal.woff2')})}
*{margin:0;box-sizing:border-box}
body{width:1024px;height:500px;overflow:hidden;background:linear-gradient(135deg,#2a63d4 0%,#1e4fc0 55%,#173f93 100%);font-family:B;color:#fff;position:relative}
body:before{content:'';position:absolute;right:-120px;top:-160px;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.14),rgba(255,255,255,0) 70%)}
.ic{position:absolute;left:92px;top:135px;width:230px;height:230px;border-radius:52px;overflow:hidden;box-shadow:0 24px 50px rgba(5,15,50,.45)}
.ic img{width:100%;height:100%;display:block}
.t{position:absolute;left:378px;top:118px;right:40px}
h1{font-family:BC;font-weight:700;font-size:112px;line-height:.95;text-transform:uppercase;letter-spacing:1px}
h2{font-family:BC;font-weight:700;font-size:46px;line-height:1.1;text-transform:uppercase;letter-spacing:.5px;margin-top:14px;color:#cfe0ff}
p{font-size:27px;opacity:.88;margin-top:16px;line-height:1.3;max-width:450px}
</style><div class="ic"><img src="${icon}"></div><div class="t"><h1>${NAME}</h1><h2>${TAG}</h2><p>${SUB}</p></div>`;
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1024, height: 500 } });
await pg.setContent(html); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(200);
await pg.screenshot({ path: path.join(root, 'store/images/feature-graphic-1024x500.png') });
await b.close(); console.log('saved store/images/feature-graphic-1024x500.png');
