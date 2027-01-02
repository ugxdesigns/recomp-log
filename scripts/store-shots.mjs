// Play Store screenshots: node scripts/store-shots.mjs  (after: node scripts/build.mjs --preview)
// 1. Opens the built app (www/) with the demo profile "Alex" (tests/fixtures/seed.js) and captures each screen.
// 2. Puts each screen in a phone frame on the blue background with a caption: store/images/phone-N-*.png (1080×1920).
import { chromium } from 'playwright-core';
import http from 'http';
import fs from 'fs';
import path from 'path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const www = path.join(root, 'www'), out = path.join(root, 'store/images'), raw = path.join(root, '.dev/store-raw');
fs.mkdirSync(raw, { recursive: true });
const SEED = fs.readFileSync(path.join(root, 'tests/fixtures/seed.js'), 'utf8');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = http.createServer((q, r) => {
  const f = path.join(www, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(www) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0);
const URL0 = 'http://127.0.0.1:' + server.address().port + '/index.html';

// The screens, in store order.
const SHOTS = [
  { file: 'phone-1-howto', title: 'How to, for every exercise', sub: 'A moving figure shows the whole rep' },
  { file: 'phone-2-grip', title: 'The right grip, every time', sub: 'Hands, thumbs and width, close up' },
  { file: 'phone-3-plan', title: 'Your plan, built for you', sub: 'Fits your time, your goal and your gear' },
  { file: 'phone-4-today', title: 'Know what to lift today', sub: 'Your next workout, one tap away' },
  { file: 'phone-5-workout', title: 'One exercise at a time', sub: 'A starting weight for every lift, in kg or lb' },
  { file: 'phone-6-warmup', title: 'Warm up the right way', sub: 'A guided warm-up, fitted to each day' },
  { file: 'phone-7-progress', title: 'Watch every lift grow', sub: 'Strength by muscle, week by week' },
  { file: 'phone-8-dashboard', title: 'Losing fat, not muscle?', sub: 'Weight, body fat and strength in one view' },
];

const b = await chromium.launch({ channel: 'chrome' });
const wait = (pg, ms = 300) => pg.waitForTimeout(ms);
async function app(opts = {}) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 826 }, deviceScaleFactor: 2, colorScheme: opts.dark ? 'dark' : 'light' });
  const pg = await ctx.newPage(); pg.on('pageerror', e => console.log('page error:', e.message));
  await pg.route('**/pro.json*', r => r.fulfill({ body: '{"enabled":false}', contentType: 'application/json' }));
  await pg.goto(URL0);
  if (opts.fresh) await pg.evaluate(() => localStorage.clear());
  else {
    await pg.evaluate(SEED);
    // No pop-ups over the screens; form tips on for everyone.
    await pg.evaluate(() => { localStorage.setItem('recomp-badges-seen', JSON.stringify(['first','w10','w25','w50','w100','week','s4','s8','s12','b1','b25','b100','t10','t100'])); localStorage.setItem('recomp-tips', 'on'); localStorage.setItem('recomp-perms-v1', '1'); localStorage.setItem('recomp-pro-preview', '0'); });
  }
  await pg.reload(); await wait(pg, 900);
  await dismiss(pg);
  await pg.addStyleTag({ content: '*{caret-color:transparent!important} ::-webkit-scrollbar{display:none}' });
  return pg;
}
// Close any achievement pop-ups (the demo profile unlocks a few on open).
async function dismiss(pg) { for (let i = 0; i < 12; i++) { if (!(await pg.locator('.badge-pop.on').count())) return; await pg.locator('.badge-pop.on .bp-btns .btn').first().click().catch(() => {}); await wait(pg, 450); } }
const shot = async (pg, name) => { await dismiss(pg); await wait(pg, 500); await pg.screenshot({ path: path.join(raw, name + '.png') }); await pg.context().close(); };
async function startWorkout(pg) {
  await dismiss(pg); await pg.click('#start-btn'); await wait(pg, 600);
  await pg.click('#wu [data-wu="skip"]').catch(() => {}); await wait(pg, 400);
  // In the workout, the weigh-in box is just clutter for a store picture.
  await pg.addStyleTag({ content: '.qw{display:none!important}' }); await wait(pg, 200);
}

// 1–2. How to: the figure, then the grip.
{ const pg = await app(); await startWorkout(pg);
  await pg.click('#log-cards .cur [data-howto]'); await wait(pg, 900);
  await shot(pg, 'phone-1-howto'); }
{ const pg = await app(); await startWorkout(pg);
  await pg.click('#log-cards .cur [data-howto]'); await wait(pg, 700);
  await pg.click('[data-ht-d="2"]'); await wait(pg, 700);
  await shot(pg, 'phone-2-grip'); }
// 3. The plan builder in sign-up.
{ const pg = await app({ fresh: true });
  await pg.click('#setup-form input[name="bgoal"][value="recomp"]', { force: true }); await pg.click('#su-next'); await wait(pg, 400);
  await pg.click('#setup-form input[name="su-days"][value="4"]', { force: true });
  await pg.click('#setup-form input[name="su-where"][value="db"]', { force: true });
  await pg.click('#setup-form input[name="su-bench"][value="yes"]', { force: true });
  await pg.click('#setup-form input[name="su-mins"][value="60"]', { force: true }).catch(() => {});
  await pg.click('#setup-form input[name="su-cardio"][value="z2"]', { force: true }); await wait(pg, 400);
  await pg.evaluate(() => { const f = document.querySelector('#setup-form [data-bench-q]') || document.querySelector('#setup-form fieldset:nth-of-type(2)'); if (f) f.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); });
  await shot(pg, 'phone-3-plan'); }
// 4. Today.
{ const pg = await app(); await shot(pg, 'phone-4-today'); }
// 5. A workout card with sets.
{ const pg = await app(); await startWorkout(pg); await shot(pg, 'phone-5-workout'); }
// 6. Warm-up, started.
{ const pg = await app(); await pg.click('#start-btn'); await wait(pg, 600);
  await pg.click('#wu [data-wu="go"]').catch(() => {}); await wait(pg, 2600);
  await pg.click('#wu [data-wu="pause"]').catch(() => {}); await wait(pg, 200);
  await shot(pg, 'phone-6-warmup'); }
// 7. Progress.
{ const pg = await app(); await pg.click('#tab-progress'); await wait(pg, 600); await shot(pg, 'phone-7-progress'); }
// 8. The Recomp dashboard (Progress → Body).
{ const pg = await app(); await pg.click('#tab-progress'); await wait(pg, 400); await pg.click('#ptab-body'); await wait(pg, 600);
  await pg.evaluate(() => { const d = document.querySelector('#pane-body .dash'); if (d) { d.scrollIntoView({ block: 'start' }); window.scrollBy(0, -16); } });
  await shot(pg, 'phone-8-dashboard'); }

// Frame each screen: 1080×1920, blue gradient, caption, phone.
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(path.join(www, 'fonts', f)).toString('base64');
const css = `@font-face{font-family:BC;font-weight:700;src:url(${font('barlow-condensed-latin-700-normal.woff2')})}
@font-face{font-family:B;font-weight:500;src:url(${font('barlow-latin-500-normal.woff2')})}
*{margin:0;box-sizing:border-box} body{width:1080px;height:1920px;overflow:hidden;background:linear-gradient(160deg,#2a63d4 0%,#1e4fc0 55%,#1a43a6 100%);font-family:B;color:#fff;text-align:center}
h1{font-family:BC;font-weight:700;font-size:92px;letter-spacing:.5px;text-transform:uppercase;margin-top:118px;line-height:1}
p{font-size:42px;opacity:.9;margin-top:26px}
.ph{position:absolute;left:50%;top:372px;transform:translateX(-50%);width:760px;height:1520px;border-radius:78px;background:#0c0f14;padding:22px;box-shadow:0 40px 90px rgba(5,15,50,.45)}
.ph img{width:716px;border-radius:58px;display:block}`;
const fr = await b.newPage({ viewport: { width: 1080, height: 1920 } });
for (const s of SHOTS) {
  const img = 'data:image/png;base64,' + fs.readFileSync(path.join(raw, s.file + '.png')).toString('base64');
  await fr.setContent(`<style>${css}</style><h1>${s.title}</h1><p>${s.sub}</p><div class="ph"><img src="${img}"></div>`);
  await fr.evaluate(() => document.fonts.ready); await wait(fr, 150);
  await fr.screenshot({ path: path.join(out, s.file + '.png') });
  console.log('saved', s.file + '.png');
}
await b.close(); server.close();
