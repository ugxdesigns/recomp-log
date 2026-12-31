// Workflow tests: open the built app (www/) in Chrome and walk through real screens.
// Run after `node scripts/build.mjs --preview`:  node tests/workflow.test.mjs
// Uses the Chrome already on the machine (CHROME_PATH, or /usr/bin/google-chrome).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const www = path.join(root, 'www');
const SEED = fs.readFileSync(path.join(root, 'tests/fixtures/seed.js'), 'utf8');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const f = path.join(www, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
  if (!f.startsWith(www) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const APP_URL = 'http://127.0.0.1:' + server.address().port + '/index.html';

let fails = 0, passes = 0;
const ok = (cond, name, extra) => { if (cond) { passes++; console.log('ok   ' + name); } else { fails++; console.log('FAIL ' + name + (extra ? ' :: ' + extra : '')); } };

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
async function fresh(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: opts.dark ? 'dark' : 'light' });
  const pg = await ctx.newPage();
  pg.errors = []; pg.on('pageerror', e => pg.errors.push(String(e)));
  // Mark every badge as already seen so a pop-up never covers what a test taps (the badge test resets this).
  await pg.goto(APP_URL); await pg.evaluate(SEED); await pg.evaluate(() => localStorage.setItem('recomp-badges-seen', JSON.stringify(['first','w10','w25','w50','w100','week','s4','s8','s12','b1','b25','b100','t10','t100','weigh10','weigh50','ss','back','goal','w250','s26','month','b250','pu1','pu10','sqbw','benchbw','dl15','t250','t500','sets500','sets1000','cmin300','cmin1000','ss10','try10','try25','kb1','hiit1','z2','allgroups','weigh100','wkweek','bfgoal']))); await pg.evaluate(() => localStorage.setItem('recomp-warmup', 'off')); await pg.reload(); await pg.waitForTimeout(700);
  return pg;
}
const wait = (pg, ms = 250) => pg.waitForTimeout(ms);
const tickAll = async pg => { const n = await pg.locator('#log-cards .cur [data-done]').count(); for (let i = 0; i < n; i++) { await pg.locator('#log-cards .cur [data-done]').nth(i).click(); await wait(pg, 150); } };
const curName = pg => pg.evaluate(() => (document.querySelector('#log-cards .cur h3') || {}).textContent || '');
const opts = async pg => { if (!(await pg.locator('#log-cards .cur .ex-more').count())) { await pg.click('#log-cards .cur [data-more]'); await pg.waitForTimeout(250); } };
const prog = pg => pg.evaluate(() => [...document.querySelectorAll('#fx-prog i')].map(i => i.className));

try {
  // ---- Workout flow: one exercise at a time, rest wait, later/skip, resume, wrap-up ----
  {
    const pg = await fresh();
    await pg.click('#start-btn'); await wait(pg);
    const first = await curName(pg);
    ok(first && (await pg.locator('#view-log.focus').count()) === 1, 'Start workout opens the first exercise', first);
    await tickAll(pg); await wait(pg, 300);
    ok((await curName(pg)) === first && (await pg.locator('.fx-wait').count()) === 1, 'finished exercise waits for the rest timer');
    await pg.click('#rest button:has-text("Skip")'); await wait(pg, 350);
    const second = await curName(pg);
    ok(second && second !== first, 'skipping rest moves to the next exercise', second);
    await opts(pg); await pg.click('#log-cards .cur [data-later]'); await wait(pg, 350);
    const third = await curName(pg);
    ok(third !== second && (await prog(pg)).at(-1).includes('later'), 'Do later moves on and puts it last (amber)');
    await pg.locator('#log-cards .cur [data-done]').first().click(); await wait(pg, 200);
    await opts(pg); await pg.click('#log-cards .cur [data-skip]'); await wait(pg, 350);
    const fourth = await curName(pg);
    ok(fourth !== third && (await prog(pg)).some(c => c.includes('skip')), 'Skip moves on and marks it skipped');
    await pg.click('#fx-close'); await wait(pg); await pg.click('#tab-body'); await wait(pg); await pg.click('#tab-log'); await wait(pg, 300);
    await pg.click('#start-btn'); await wait(pg);
    ok((await curName(pg)) === fourth, 'Resume returns to the same exercise', await curName(pg));
    await pg.click('#fx-after [data-fx="wrap"]'); await wait(pg, 350);
    ok(await pg.locator('#log-rate .rate').isVisible(), 'End workout now shows the wrap-up with the rating');
    ok((await pg.locator('#fx-after .wl-row').count()) >= 1, 'wrap-up lists what is not done yet');
    await pg.click('#fx-after [data-fx="finish"]'); await wait(pg, 300);
    ok((await pg.locator('#view-log.focus').count()) === 0, 'Finish workout leaves the workout');
    ok(!pg.errors.length, 'no page errors in the workout flow', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- Supersets: partner straight after a set, rest after the round, then back ----
  {
    const pg = await fresh();
    await pg.evaluate(() => { const d = JSON.parse(localStorage.getItem('recomp-profile-v1')); d.profile.routine.days.forEach(day => { if (day.ex.length > 2) { day.ex[1].ss = 'sA'; day.ex[2].ss = 'sA'; } }); localStorage.setItem('recomp-profile-v1', JSON.stringify(d)); });
    await pg.reload(); await wait(pg, 700);
    await pg.click('#start-btn'); await wait(pg);
    await tickAll(pg); await wait(pg, 300); await pg.click('#rest button:has-text("Skip")'); await wait(pg, 300);
    const A = await curName(pg);
    ok((await pg.locator('#log-cards .cur .ss-tag').count()) === 1, 'superset exercise is labelled');
    await pg.locator('#log-cards .cur [data-done]').first().click(); await wait(pg, 300);
    const B = await curName(pg);
    ok(B !== A && (await pg.locator('#rest:not([hidden])').count()) === 0, 'after a superset set: straight to the partner, no rest', B);
    await pg.locator('#log-cards .cur [data-done]').first().click(); await wait(pg, 300);
    ok((await curName(pg)) === B && (await pg.locator('#rest:not([hidden])').count()) === 1, 'after the partner: rest');
    await pg.click('#rest button:has-text("Skip")'); await wait(pg, 300);
    ok((await curName(pg)) === A, 'after the rest: back to the first of the pair');
    ok(!pg.errors.length, 'no page errors in supersets', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- Starting guess, warm-ups, rest time ----
  {
    const pg = await fresh();
    await pg.evaluate(() => { const d = JSON.parse(localStorage.getItem('recomp-profile-v1')); d.sessions = {}; localStorage.setItem('recomp-profile-v1', JSON.stringify(d)); });
    await pg.reload(); await wait(pg, 700);
    await pg.click('#start-btn'); await wait(pg);
    ok(/Starting guess/i.test(await pg.innerText('#log-cards .cur .sug')), 'a never-logged exercise gets a starting guess');
    await pg.locator('#log-cards .cur [data-done]').first().click(); await wait(pg, 300);
    await pg.click('#rest [data-rest="plus"]'); await wait(pg, 150);
    ok(await pg.locator('#rest [data-rest="keep"]').isVisible(), 'changing the rest offers to keep it for this exercise');
    await pg.click('#rest [data-rest="keep"]'); await wait(pg, 1200);
    const saved = await pg.evaluate(() => JSON.parse(localStorage.getItem('recomp-profile-v1')).profile.routine.days.flatMap(x => x.ex).some(e => e.rest > 0));
    ok(saved, 'kept rest time is saved on the exercise');
    ok(!pg.errors.length, 'no page errors with starting guesses', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- Simpler card: options drawer, superset on the day, add an exercise for today ----
  {
    const pg = await fresh();
    await pg.click('#start-btn'); await wait(pg);
    ok((await pg.locator('#log-cards .cur .ex-foot [data-later]').count()) === 1 && (await pg.locator('#log-cards .cur .ex-foot [data-skip]').count()) === 1 && (await pg.locator('#log-cards .cur [data-more]').count()) === 1, 'Do later and Skip are on the card, the rest under Options');
    await opts(pg);
    ok((await pg.locator('#log-cards .cur .ex-more [data-pair]').count()) > 0, 'Options offers a superset with another exercise today');
    const A = await curName(pg);
    await pg.locator('#log-cards .cur [data-pair]').first().click(); await wait(pg, 300);
    ok(/Superset with/i.test((await pg.locator('#log-cards .cur .ss-tag').allInnerTexts()).join(' ')), 'paired exercise is labelled');
    await pg.locator('#log-cards .cur [data-done]').first().click(); await wait(pg, 300);
    ok((await curName(pg)) !== A && (await pg.locator('#rest:not([hidden])').count()) === 0, 'a pairing made today works like a planned superset');
    await pg.click('#fx-close'); await wait(pg, 300);
    await pg.click('#log-add [data-addtoday]'); await wait(pg, 300);
    await pg.fill('#lib-q', 'shrug'); await pg.click('#lib-list .lib-row[data-lib]:has-text("Dumbbell shrug")'); await wait(pg, 500);
    ok((await pg.locator('#log-cards [data-card] h3:has-text("Dumbbell shrug")').count()) === 1, 'Add an exercise for today puts it in today’s list');
    const inPlan = await pg.evaluate(() => JSON.parse(localStorage.getItem('recomp-profile-v1')).profile.routine.days.some(d => d.ex.some(e => e.name === 'Dumbbell shrug')));
    ok(!inPlan, '…without changing the plan');
    ok(!pg.errors.length, 'no page errors in the new card', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- Back (Escape stands in for the Android back button) ----
  {
    const pg = await fresh();
    const back = async () => { await pg.keyboard.press('Escape'); await wait(pg, 300); };
    await pg.click('#start-btn'); await wait(pg);
    await opts(pg); await back();
    ok((await pg.locator('#log-cards .cur .ex-more').count()) === 0 && (await pg.locator('#view-log.focus').count()) === 1, 'back closes Options and stays in the workout');
    await back();
    ok((await pg.locator('#view-log.focus').count()) === 0, 'back from the workout goes to the exercise list');
    await pg.click('#tab-progress'); await wait(pg); await back();
    ok(await pg.locator('#view-log.on').count() === 1, 'back from another tab goes to Today');
    await pg.click('#tab-plan'); await wait(pg); await pg.click('#plan-root details.day-acc > summary'); await wait(pg);
    await pg.click('#plan-root details[open] [data-ract="ex-add"]'); await wait(pg, 350);
    await back(); await wait(pg, 200);
    ok(await pg.locator('#lib-sheet').isHidden() && await pg.locator('#view-plan.on').count() === 1, 'back closes a sheet first');
    ok(!pg.errors.length, 'no page errors with back', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- 1.4.0: badges, badge pop-up, coming-back nudges ----
  {
    const pg = await fresh();
    await pg.evaluate(() => localStorage.removeItem('recomp-badges-seen')); await pg.reload(); await wait(pg, 1500);
    ok((await pg.locator('.badge-pop').count()) === 0, 'first run records earned badges without a flood of pop-ups');
    await pg.evaluate(() => localStorage.setItem('recomp-badges-seen', '["first"]'));
    await pg.reload(); await wait(pg, 1500);
    ok((await pg.locator('.badge-pop').count()) === 1, 'a newly earned badge pops up');
    await pg.keyboard.press('Escape'); await wait(pg, 400);
    ok((await pg.locator('.badge-pop').count()) === 0, 'back closes the badge pop-up');
    await pg.click('#tab-profile'); await wait(pg); await pg.click('details[data-acc="badges"] > summary'); await wait(pg);
    ok((await pg.locator('.badge.on').count()) >= 5 && (await pg.locator('.badge:not(.on)').count()) >= 1, 'Profile shows earned and locked badges');
    ok(!pg.errors.length, 'no page errors with badges', pg.errors.join(' | '));
    await pg.context().close();
  }
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
    await pg.clock.setFixedTime(new Date('2027-01-12T10:00:00'));
    await pg.goto(APP_URL); await pg.evaluate(SEED); await pg.reload(); await wait(pg, 1200);
    ok(/Welcome back/.test(await pg.innerText('#nudge-card')), 'after a week off, Today says welcome back');
    ok(!errs.length, 'no page errors with nudges', errs.join(' | '));
    await ctx.close();
  }
  // ---- New best ----
  {
    const pg = await fresh();
    await pg.click('#start-btn'); await wait(pg);
    const w = pg.locator('#log-cards .cur [data-f="w"]').first(); await w.fill('60'); await w.dispatchEvent('input'); await wait(pg, 150);
    await tickAll(pg); await wait(pg, 300);
    ok((await pg.locator('#fx-after .pr-banner').count()) === 1, 'a heavier top set shows the New best banner');
    ok(/New best/.test(await pg.innerText('#log-cards .cur .ex-status')), 'card status says New best');
    ok(!pg.errors.length, 'no page errors with new bests', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- History sheet ----
  {
    const pg = await fresh();
    await pg.click('#start-btn'); await wait(pg);
    await opts(pg); await pg.click('#log-cards .cur [data-hist]'); await wait(pg, 350);
    ok(await pg.locator('#hist-sheet').isVisible() && (await pg.locator('#hist-body li').count()) > 0, 'History opens with past workouts');
    await pg.context().close();
  }
  // ---- Exercise library: add, custom, swap ----
  {
    const pg = await fresh();
    const lastEx = () => pg.evaluate(() => { const d = JSON.parse(localStorage.getItem('recomp-profile-v1')).profile.routine.days[1].ex; return d[d.length - 1]; });
    await pg.click('#tab-plan'); await wait(pg); await pg.click('#plan-root details.day-acc:nth-of-type(2) > summary'); await wait(pg);
    await pg.click('#plan-root details[open] [data-ract="ex-add"]'); await wait(pg, 350);
    ok((await pg.locator('#lib-list .lib-row').count()) > 150, 'library lists 150+ exercises');
    await pg.fill('#lib-q', 'barbell row'); await wait(pg);
    await pg.click('#lib-list .lib-row[data-lib]:has-text("Barbell row")'); await wait(pg, 400);
    const a = await lastEx();
    ok(a.name === 'Barbell row' && a.load === 'barbell' && a.kind === 'main', 'picking from the library adds it with its settings', JSON.stringify(a));
    await pg.click('#plan-root details[open] [data-ract="ex-add"]'); await wait(pg, 300);
    await pg.fill('#lib-q', 'zercher squat'); await pg.click('#lib-list [data-lib-custom]'); await wait(pg, 400);
    ok((await lastEx()).name === 'zercher squat', 'Add … as your own makes a custom exercise');
    ok(!pg.errors.length, 'no page errors in the library', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- Profile: feedback, troubleshooting, reminders ----
  {
    const pg = await fresh();
    await pg.evaluate(() => { window.NativeApp.native = true; window.NativeApp.setReminders = async l => { window.__rem = l; return 'ok'; }; window.NativeApp.alertStatus = async () => ({ notify: true, exact: true }); });
    await pg.click('#tab-profile'); await wait(pg);
    await pg.click('details[data-acc="rem"] > summary'); await wait(pg);
    await pg.click('[data-rem="train"] [data-rem-on]'); await wait(pg, 350);
    const rem = await pg.evaluate(() => window.__rem || []);
    ok(rem.length === 5 && rem.every(r => r.title === 'Training day'), 'turning on training reminders schedules 5 days', JSON.stringify(rem.map(r => r.weekday)));
    ok((await pg.locator('details[data-acc="help"]').count()) === 1, 'Troubleshooting is in Profile');
    ok(!pg.errors.length, 'no page errors in Profile', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- 1.5.0: sign-up builds a plan from goal, days, equipment, time and cardio ----
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); const pg = await ctx.newPage();
    pg.errors = []; pg.on('pageerror', e => pg.errors.push(String(e)));
    await pg.goto(APP_URL); await pg.evaluate(() => localStorage.clear()); await pg.reload(); await wait(pg, 700);
    ok((await pg.locator('#setup-form input[name="bgoal"]').count()) === 5, 'sign-up offers 5 goals');
    await pg.click('#setup-form input[name="bgoal"][value="muscle"]', { force: true });
    await pg.click('#setup-form input[name="su-days"][value="3"]', { force: true });
    await pg.click('#setup-form input[name="su-where"][value="kb"]', { force: true });
    await pg.click('#setup-form input[name="su-cardio"][value="hiit"]', { force: true }); await wait(pg);
    const sum = await pg.textContent('#su-sum');
    ok(/^3 days: Full body A, Full body B, Full body C/.test(sum) && /HIIT/.test(sum) && /Kettlebell/.test(sum), 'the preview updates as you answer', sum.slice(0, 120));
    await pg.click('#setup-form input[name="tpl"][value="ul4"]', { force: true }); await wait(pg);
    ok(await pg.locator('#su-build').isHidden(), 'picking a ready-made plan hides the builder');
    await pg.click('#setup-form input[name="tpl"][value="build"]', { force: true }); await wait(pg);
    await pg.fill('#su-w', '72'); await pg.fill('#su-tw', '76'); await pg.click('#setup-form button[type="submit"]'); await wait(pg, 700);
    const rt = await pg.evaluate(() => { const m = JSON.parse(localStorage.getItem('recomp-profile-v1')); return m.profile; });
    ok(rt.routine.template === 'build' && rt.routine.days.length === 3 && rt.routine.build.where === 'kb' && rt.goal.direction === 'gain', 'the built plan is saved: 3 days, kettlebells, build muscle', JSON.stringify(rt.routine.build));
    ok(rt.routine.days.every(d => d.ex.some(e => e.load === 'kb')) && rt.routine.days.some(d => d.ex.some(e => e.load === 'hiit')), 'kettlebell lifts on every day, HIIT on some');
    ok(!pg.errors.length, 'no page errors in sign-up', pg.errors.join(' | '));
    await ctx.close();
  }
  // ---- 1.5.0: Change my plan ----
  {
    const pg = await fresh();
    await pg.click('#tab-plan'); await wait(pg);
    await pg.click('[data-ract="rebuild"]'); await wait(pg, 300);
    ok(await pg.locator('#plan-sheet').isVisible(), 'Change my plan opens the builder');
    await pg.click('#plan-sheet input[name="pb-days"][value="2"]', { force: true });
    await pg.click('#plan-sheet input[name="pb-where"][value="bw"]', { force: true }); await wait(pg);
    ok(/^2 days: Full body A, Full body B/.test(await pg.textContent('#pb-sum')), 'its preview follows the answers');
    await pg.evaluate(() => document.activeElement && document.activeElement.blur()); await pg.keyboard.press('Escape'); await wait(pg, 300);
    ok(await pg.locator('#plan-sheet').isHidden(), 'back closes the plan sheet');
    await pg.click('[data-ract="rebuild"]'); await wait(pg, 300);
    await pg.click('#plan-sheet input[name="pb-days"][value="2"]', { force: true });
    await pg.click('#plan-sheet input[name="pb-where"][value="bw"]', { force: true });
    await pg.click('[data-pb="use"]'); await wait(pg, 150);
    ok((await pg.textContent('[data-pb="use"]')).includes('Tap again'), 'replacing the plan asks to confirm');
    await pg.click('[data-pb="use"]'); await wait(pg, 500);
    const r = await pg.evaluate(() => { const m = JSON.parse(localStorage.getItem('recomp-profile-v1')); return { n: m.profile.routine.days.length, ret: (m.profile.routine.retired || []).length, bw: m.profile.routine.days.every(d => d.ex.every(e => ['bw', 'band', 'time', 'cardio', 'hiit'].indexOf(e.load) !== -1)) }; });
    ok(r.n === 2 && r.bw, 'the new plan replaces the days', JSON.stringify(r));
    ok(r.ret >= 10, 'old exercises with history stay findable under Progress', String(r.ret));
    ok(!pg.errors.length, 'no page errors changing the plan', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- 1.5.0: kettlebells, Zone 2 with heart rate, HIIT interval timer ----
  {
    const pg = await fresh();
    await pg.evaluate(() => { const real = Date.now; window.__off = 0; Date.now = () => real() + window.__off; });
    await pg.evaluate(() => { const N = window.NativeApp; N.native = true; N.health = true; N.restStart = () => {}; N.restStop = () => {}; N.intervalStart = (end, label, ph) => { window.__iv = ph; }; N.intervalStop = () => { window.__ivStop = (window.__ivStop || 0) + 1; };
      N.healthHrCheck = async () => true; N.healthHr = async (a, b) => { const xs = []; for (let t = a; t <= b; t += 5000) xs.push({ t: t, bpm: 118 }); return xs; }; localStorage.setItem('recomp-health-hr', '1'); });
    // Age 40 → max 180, Zone 2 108–126
    await pg.click('#tab-profile'); await wait(pg);
    await pg.click('details[data-acc="zones"] > summary'); await wait(pg);
    await pg.fill('[data-hrs-age]', '40'); await pg.press('[data-hrs-age]', 'Tab'); await wait(pg, 300);
    ok((await pg.textContent('.zone-grid')).includes('108–126'), 'age 40 shows Zone 2 as 108–126 bpm');
    await pg.click('#tab-log'); await wait(pg); await pg.click('#start-btn'); await wait(pg);
    const addToday = async q => { await pg.click('#log-cards .cur [data-more]').catch(() => {}); await pg.evaluate(() => document.querySelector('[data-addtoday]') && document.querySelector('[data-addtoday]').click()); await wait(pg, 250); await pg.fill('#lib-q', q); await wait(pg); await pg.locator('#lib-list .lib-row:not(.custom)').first().click(); await wait(pg, 400); };
    await addToday('kettlebell swing');
    ok((await curName(pg)) === 'Kettlebell swing' && (await pg.textContent('#log-cards .cur')).includes('Weight of the kettlebell'), 'a kettlebell exercise opens with its own card');
    await pg.fill('#log-cards .cur [data-f="w"][data-i="0"]', '16'); await pg.click('#log-cards .cur [data-act="inc"]'); await wait(pg);
    ok((await pg.inputValue('#log-cards .cur [data-f="w"][data-i="0"]')) === '18', 'kettlebell − / + moves 2 kg at a time');
    await addToday('brisk walk');
    ok((await pg.textContent('#log-cards .cur .zone-line')).includes('108–126 bpm'), 'Zone 2 cardio shows the heart rate to aim for');
    await pg.fill('#log-cards .cur [data-f="r"][data-i="0"]', '20'); await pg.click('#log-cards .cur [data-done]'); await wait(pg, 800);
    await pg.click('#rest button:has-text("Skip")').catch(() => {});
    const hr = await pg.evaluate(() => { const c = document.querySelector('[data-card*="brisk"]') || [...document.querySelectorAll('[data-card]')].find(x => /Brisk walk/.test(x.textContent)); return c ? c.textContent : ''; });
    const st = await pg.evaluate(() => { const m = JSON.parse(localStorage.getItem('recomp-profile-v1')); const s = Object.values(m.sessions).find(x => Object.keys(x.ex || {}).some(id => x.ex[id].hr)); if (!s) return null; const id = Object.keys(s.ex).find(i => s.ex[i].hr); return s.ex[id].hr; });
    ok(st && st.avg === 118 && st.zones[2] >= 1100, 'heart rate from Health Connect is saved with the walk (avg, time in zone)', JSON.stringify(st));
    await addToday('bike sprints');
    ok((await pg.locator('#log-cards .cur [data-ivstart]').count()) === 1, 'a HIIT exercise has Start intervals');
    await pg.click('#log-cards .cur [data-ivstart]'); await wait(pg, 400);
    ok(await pg.locator('#iv').isVisible() && (await pg.textContent('#iv-phase')) === 'Get ready', 'the interval timer opens with Get ready');
    const ph = await pg.evaluate(() => window.__iv || []);
    ok(ph.length === 12 && /Go! Round 1 of 6/.test(ph[0].title) && ph[1].title === 'Easy', 'lock-screen alerts are set for every switch (6 rounds)', ph.length + ' ' + (ph[0] && ph[0].title));
    await pg.evaluate(() => { window.__off = (10 + 30 + 5) * 1000; }); await wait(pg, 500);
    ok((await pg.textContent('#iv-phase')) === 'Easy' && (await pg.textContent('#iv-round')) === 'Round 1 of 6', 'it moves from work to easy on time');
    await pg.click('#iv [data-iv="more"]'); await wait(pg, 300);
    ok((await pg.textContent('#iv-round')) === 'Round 1 of 7', '+1 round adds a round');
    await pg.evaluate(() => { window.__off = (10 + 90 * 2 + 20) * 1000; }); await wait(pg, 500);
    await pg.click('#iv [data-iv="finish"]'); await wait(pg, 700);
    ok(await pg.locator('#iv').isHidden(), 'Finish closes the timer');
    const rounds = await pg.evaluate(() => { const m = JSON.parse(localStorage.getItem('recomp-profile-v1')); for (const s of Object.values(m.sessions)) for (const id of Object.keys(s.ex || {})) if (/bike/.test(id) || /x/.test(id)) { const st = s.ex[id].sets || []; if (st[0] && st[0].done && st[0].w == null && s.ex[id].hrWin && st[0].r <= 7) return st[0].r; } return null; });
    ok(rounds === 3, 'finishing in round 3’s work logs 3 rounds', String(rounds));
    // Back stops a running session (asks once it's under way)
    await addToday('rower sprints'); await pg.click('#log-cards .cur [data-ivstart]'); await wait(pg, 300);
    await pg.evaluate(() => { window.__off += 30000; }); await wait(pg, 300);
    await pg.keyboard.press('Escape'); await wait(pg, 200);
    ok(await pg.locator('#iv').isVisible(), 'back asks before stopping a running session');
    await pg.keyboard.press('Escape'); await wait(pg, 300);
    ok(await pg.locator('#iv').isHidden(), 'back again stops it without logging');
    ok(!pg.errors.length, 'no page errors with kettlebells, zones and intervals', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- 1.5.0: achievements ----
  {
    const pg = await fresh();
    await pg.evaluate(() => localStorage.removeItem('recomp-badges-v')); await pg.reload(); await wait(pg, 1500);
    ok((await pg.locator('.badge-pop').count()) === 0, 'updating from 1.4.0 records the new achievements quietly');
    await pg.click('#tab-profile'); await wait(pg); await pg.click('details[data-acc="badges"] > summary'); await wait(pg);
    const heads = await pg.$$eval('.ach-h span', xs => xs.map(x => x.textContent));
    ok(heads.join(',') === 'Consistency,Strength,Volume,Explorer,Body', 'achievements are in 5 groups', heads.join(','));
    ok((await pg.locator('details[data-acc="badges"] .badge').count()) === 44 && (await pg.textContent('details[data-acc="badges"] summary')).includes('Achievements'), '44 achievements, called Achievements');
    ok((await pg.locator('.badge.on.lv1, .badge.on.lv2, .badge.on.lv3').count()) >= 1, 'levels show as bronze, silver or gold');
    ok(!pg.errors.length, 'no page errors with achievements', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- 1.6.0: warm-up as step 0 ----
  {
    const pg = await fresh();
    await pg.evaluate(() => { localStorage.setItem('recomp-warmup', 'full'); const real = Date.now; window.__off = 0; Date.now = () => real() + window.__off; const N = window.NativeApp; N.native = true; N.restStart = () => {}; N.restStop = () => {}; N.intervalStart = (e, l, ph) => { window.__wu = ph; }; N.intervalStop = () => {}; });
    await pg.click('#start-btn'); await wait(pg, 400);
    ok(await pg.locator('#wu').isVisible(), 'starting today’s workout opens the warm-up first');
    const name = await pg.textContent('#wu-name'), first = await pg.textContent('#wu-phase');
    ok(/Warm-up · (Upper|Lower|Full) body/.test(name) && /Easy (bike|row)/.test(first), 'it fits the day and starts with easy cardio', name + ' / ' + first);
    ok((await pg.textContent('#wu-round')) === 'Move 1 of 6', 'the full warm-up has 6 moves');
    ok((window => true)() && (await pg.evaluate(() => (window.__wu || []).length)) === 6, 'lock-screen alerts are set for each move and the end');
    await pg.evaluate(() => { window.__off = 125000; }); await wait(pg, 500);
    ok((await pg.textContent('#wu-round')) === 'Move 2 of 6', 'it moves on by itself when a move’s time is up');
    await pg.click('#wu [data-wu="next"]'); await wait(pg, 300);
    ok((await pg.textContent('#wu-round')) === 'Move 3 of 6', 'Next skips ahead');
    await pg.click('#wu [data-wu="prev"]'); await wait(pg, 300);
    ok((await pg.textContent('#wu-round')) === 'Move 2 of 6', 'Back goes back a move');
    for (let i = 0; i < 5; i++) { await pg.click('#wu [data-wu="next"]'); await wait(pg, 150); }
    ok(await pg.locator('#wu').isHidden() && (await pg.locator('#log-cards .cur').count()) === 1, 'after the last move, the first exercise is ready');
    await wait(pg, 1200);
    const wd = await pg.evaluate(() => { const m = JSON.parse(localStorage.getItem('recomp-profile-v1')); return Object.values(m.sessions).some(s => s.warmDone === true); });
    ok(wd, 'the warm-up is saved as done for today');
    await pg.reload(); await wait(pg, 800);
    await pg.click('#start-btn'); await wait(pg, 400);
    ok(await pg.locator('#wu').isHidden(), 'it isn’t offered again once done');
    await pg.context().close();
    const p2 = await fresh(); await p2.evaluate(() => localStorage.setItem('recomp-warmup', 'short'));
    await p2.click('#start-btn'); await wait(p2, 400);
    ok((await p2.textContent('#wu-round')) === 'Move 1 of 4' && (await p2.textContent('#wu-clock')).startsWith('1:0'), 'short warm-up: 4 moves, 1 min of cardio');
    await p2.keyboard.press('Escape'); await wait(p2, 300);
    ok(await p2.locator('#wu').isHidden(), 'back skips the warm-up');
    ok((await p2.locator('#log-cards .wu-row').count()) === 1 && (await p2.textContent('#log-cards .wu-row')).includes('Skipped'), 'a skipped warm-up stays in the list as step 0');
    await p2.click('#log-cards .wu-row [data-wu-start]'); await wait(p2, 300);
    ok(await p2.locator('#wu').isVisible(), 'it can be started again from the list');
    await p2.click('#wu [data-wu="skip"]'); await wait(p2, 300);
    await p2.click('#fx-close'); await wait(p2); await p2.click('#tab-profile'); await wait(p2);
    await p2.click('[data-warm-set="off"]'); await wait(p2);
    ok((await p2.evaluate(() => localStorage.getItem('recomp-warmup'))) === 'off', 'the warm-up can be turned off in Profile');
    ok(!p2.errors.length, 'no page errors with the warm-up', p2.errors.join(' | '));
    await p2.context().close();
  }
  // ---- 1.6.0: colour themes ----
  {
    const pg = await fresh();
    await pg.click('#tab-profile'); await wait(pg);
    ok((await pg.locator('[data-accent-set]').count()) === 6, '6 colours to pick from');
    const btnBg = () => pg.evaluate(() => { const b = document.createElement('button'); b.className = 'btn'; document.body.appendChild(b); const c = getComputedStyle(b).backgroundColor; b.remove(); return c; });
    const before = await btnBg();
    await pg.click('[data-accent-set="burgundy"]'); await wait(pg);
    const after = await btnBg();
    ok(after === 'rgb(140, 29, 58)' && after !== before, 'picking Burgundy recolours buttons', before + ' → ' + after);
    ok((await pg.getAttribute('[data-accent-set="burgundy"]', 'aria-checked')) === 'true', 'the picked colour is marked');
    await pg.reload(); await wait(pg, 600);
    ok((await pg.evaluate(() => document.documentElement.getAttribute('data-accent'))) === 'burgundy', 'the colour is kept after restarting');
    await pg.click('#tab-profile'); await wait(pg); await pg.click('[data-theme-set="dark"]'); await wait(pg);
    ok((await pg.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim())) === '#f3a0b7', 'dark mode uses the light-on-dark version of the colour');
    await pg.click('[data-accent-set="blue"]'); await wait(pg);
    ok((await pg.evaluate(() => document.documentElement.hasAttribute('data-accent'))) === false, 'Blue goes back to the original');
    ok(!pg.errors.length, 'no page errors with colours', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- Dark mode renders ----
  {
    const pg = await fresh({ dark: true });
    await pg.click('#start-btn'); await wait(pg);
    ok((await pg.locator('#log-cards .cur').count()) === 1 && !pg.errors.length, 'dark mode workout renders', pg.errors.join(' | '));
    await pg.context().close();
  }
} catch (e) {
  fails++; console.log('FAIL test crashed :: ' + (e && e.stack || e));
} finally {
  await browser.close(); server.close();
}
console.log(fails ? fails + ' FAILED, ' + passes + ' passed' : 'ALL PASS (' + passes + ')');
process.exit(fails ? 1 : 0);
