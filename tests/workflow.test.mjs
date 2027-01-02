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
// The first-run tour after sign-up is skipped by itself, except in the tests that set window.__keepTour.
const noTour = pg => pg.addInitScript(() => { new MutationObserver(() => { const t = document.querySelector('#tour [data-tour="skip"]'); if (t && !window.__keepTour) t.click(); }).observe(document, { childList: true, subtree: true }); });
async function fresh(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: opts.dark ? 'dark' : 'light' });
  const pg = await ctx.newPage();
  pg.errors = []; pg.on('pageerror', e => pg.errors.push(String(e)));
  await pg.route('**/pro.json*', r => r.fulfill({ body: '{"enabled":false}', contentType: 'application/json' }));
  await noTour(pg);
  // Mark every badge as already seen so a pop-up never covers what a test taps (the badge test resets this).
  // The permissions step is marked as seen too (its own test resets it).
  await pg.goto(APP_URL); await pg.evaluate(SEED); await pg.evaluate(() => localStorage.setItem('recomp-perms-v1', '1')); if (!opts.rename) await pg.evaluate(() => localStorage.setItem('recomp-renamed-fortilean', '1')); await pg.evaluate(() => localStorage.setItem('recomp-badges-seen', JSON.stringify(['first','w10','w25','w50','w100','week','s4','s8','s12','b1','b25','b100','t10','t100','weigh10','weigh50','ss','back','goal','w250','s26','month','b250','pu1','pu10','sqbw','benchbw','dl15','t250','t500','sets500','sets1000','cmin300','cmin1000','ss10','try10','try25','kb1','hiit1','z2','allgroups','weigh100','wkweek','bfgoal']))); await pg.evaluate(() => localStorage.setItem('recomp-warmup', 'off')); await pg.reload(); await pg.waitForTimeout(700);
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
    await pg.click('#fx-close'); await wait(pg); await pg.click('#tab-progress'); await wait(pg); await pg.click('#tab-log'); await wait(pg, 300);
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
    ok((await curName(pg)) === A && (await pg.locator('#rest:not([hidden])').count()) === 1, 'after the partner: rest, already back on the first of the pair');
    ok(/set 2/i.test(await pg.textContent('#rest-next')), 'the rest says the next set of the first exercise', await pg.textContent('#rest-next'));
    await pg.click('#rest button:has-text("Skip")'); await wait(pg, 300);
    ok((await curName(pg)) === A, 'after the rest: still on the first of the pair');
    await pg.locator('#log-cards .cur [data-done][aria-pressed="false"]').first().click(); await wait(pg, 300);
    ok((await curName(pg)) === B, 'then its second set sends you to the partner again');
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
    await pg.click('#tab-progress'); await wait(pg); await pg.click('#ptab-ach'); await wait(pg);
    ok((await pg.locator('#pane-ach .badge.on').count()) >= 5 && (await pg.locator('#pane-ach .badge:not(.on)').count()) >= 1, 'Progress → Achievements shows earned and locked ones');
    ok(!pg.errors.length, 'no page errors with badges', pg.errors.join(' | '));
    await pg.context().close();
  }
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e))); await noTour(pg);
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
  // ---- 1.7.0: three-step sign-up: goal and experience, plan, about you (weight optional) ----
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); const pg = await ctx.newPage(); await noTour(pg);
    pg.errors = []; pg.on('pageerror', e => pg.errors.push(String(e)));
    await pg.goto(APP_URL); await pg.evaluate(() => localStorage.clear()); await pg.reload(); await wait(pg, 700);
    ok((await pg.locator('#setup-form input[name="bgoal"]').count()) === 5 && (await pg.locator('#setup-form input[name="exp"]').count()) === 3, 'step 1 asks the goal (5) and lifting experience (3)');
    ok((await pg.textContent('#su-h')) === 'Your goal' && await pg.locator('#su-w').isHidden(), 'only step 1 shows at first');
    await pg.click('#setup-form input[name="bgoal"][value="muscle"]', { force: true });
    await pg.click('#setup-form input[name="exp"][value="new"]', { force: true });
    await pg.click('#su-next'); await wait(pg, 300);
    ok((await pg.textContent('#su-h')) === 'Your plan', 'Next goes to the plan');
    await pg.click('#setup-form input[name="su-days"][value="3"]', { force: true });
    await pg.click('#setup-form input[name="su-where"][value="kb"]', { force: true });
    await pg.click('#setup-form input[name="su-cardio"][value="hiit"]', { force: true }); await wait(pg);
    const sum = await pg.textContent('#su-sum');
    ok(/^3 days: Full body A, Full body B, Full body C/.test(sum) && /HIIT/.test(sum) && /Kettlebell/.test(sum), 'the preview updates as you answer', sum.slice(0, 120));
    await pg.click('[data-su-back]'); await wait(pg, 200);
    ok((await pg.textContent('#su-h')) === 'Your goal' && await pg.isChecked('#setup-form input[name="exp"][value="new"]'), 'Back keeps your answers');
    await pg.click('#su-next'); await wait(pg, 200); await pg.click('#su-next'); await wait(pg, 300);
    ok((await pg.textContent('#su-h')) === 'About you' && (await pg.textContent('#su-next')) === 'Start', 'step 3: about you, with Start');
    await pg.evaluate(() => { window.__keepTour = true; });
    await pg.click('#su-next'); await wait(pg, 800);
    const rt = await pg.evaluate(() => { const m = JSON.parse(localStorage.getItem('recomp-profile-v1')); return { p: m.profile, body: Object.keys(m.body || {}).length, tips: localStorage.getItem('recomp-tips') }; });
    ok(rt.p.routine.template === 'build' && rt.p.routine.days.length === 3 && rt.p.routine.build.where === 'kb' && rt.p.goal.direction === 'gain', 'the built plan is saved: 3 days, kettlebells, build muscle', JSON.stringify(rt.p.routine.build));
    ok(rt.p.goal.startWeight === null && rt.body === 0, 'you can start without entering your weight');
    ok(rt.tips === 'new', '“New to lifting” turns on form tips for new exercises');
    // First-run tour: a spotlight walks through the app, then hands back to Today.
    await wait(pg, 700);
    ok(await pg.locator('#tour .tr-tip').isVisible() && /1 of 8/.test(await pg.textContent('#tour')) && /Your workout for today/i.test(await pg.textContent('#tour h3')), 'after sign-up, a tour starts on Today (1 of 8)');
    for (let i = 0; i < 3; i++) { await pg.click('#tour [data-tour="next"]'); await wait(pg, 250); }
    ok(/4 of 8/.test(await pg.textContent('#tour')) && (await pg.getAttribute('#tab-progress', 'aria-selected')) === 'true', 'the tour moves around the app (step 4 is on Progress)');
    await pg.click('#tour [data-tour="back"]'); await wait(pg, 250);
    ok(/3 of 8/.test(await pg.textContent('#tour')) && (await pg.getAttribute('#tab-log', 'aria-selected')) === 'true', 'Back goes to the step before');
    await pg.click('#tour [data-tour="skip"]'); await wait(pg, 300);
    ok((await pg.locator('#tour').count()) === 0 && (await pg.getAttribute('#tab-log', 'aria-selected')) === 'true', 'Skip tour closes it and goes back to Today');
    ok(await pg.evaluate(() => localStorage.getItem('recomp-tour-pending')) === null, 'the tour shows only once');
    await pg.click('#tab-log'); await wait(pg);
    ok((await pg.textContent('#log-root, body')).includes('Add your weight'), 'Today asks for your weight instead of showing an empty goal');
    await pg.click('#start-btn'); await wait(pg, 500); await pg.click('#wu [data-wu="skip"]').catch(() => {}); await wait(pg, 300);
    ok((await pg.locator('#log-cards .cur .cues').count()) === 1, 'beginners see form tips on a new exercise');
    ok(!pg.errors.length, 'no page errors in sign-up', pg.errors.join(' | '));
    await ctx.close();
  }
  // ---- Batch fixes: lb at sign-up, bench question, starting guesses, saving on close ----
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); const pg = await ctx.newPage(); await noTour(pg);
    pg.errors = []; pg.on('pageerror', e => pg.errors.push(String(e)));
    await pg.goto(APP_URL); await pg.evaluate(() => localStorage.clear()); await pg.reload(); await wait(pg, 700);
    await pg.click('#setup-form input[name="bgoal"][value="muscle"]', { force: true }); await pg.click('#su-next'); await wait(pg, 300);
    ok(await pg.locator('#setup-form [data-bench-q]').isHidden(), 'the bench question is hidden for a full gym');
    await pg.click('#setup-form input[name="su-where"][value="db"]', { force: true }); await wait(pg);
    ok(await pg.locator('#setup-form [data-bench-q]').isVisible(), 'home setups ask about a bench, box or step');
    await pg.click('#setup-form input[name="su-bench"][value="no"]', { force: true }); await wait(pg);
    const sum = await pg.textContent('#su-sum');
    ok(!/Incline|Bulgarian|step-up|hip thrust/i.test(sum) && /min each with the warm-up/.test(sum), 'no bench: the plan uses floor moves, and the summary gives the real time', sum.slice(0, 200));
    await pg.click('#su-next'); await wait(pg, 300);
    await pg.click('#setup-form input[name="bu"][value="lb"]', { force: true }); await pg.fill('#su-w', '180');
    await pg.click('#su-next'); await wait(pg, 900);
    const st = await pg.evaluate(() => JSON.parse(localStorage.getItem('recomp-profile-v1')).profile.settings);
    ok(st.liftUnit === 'lb', 'choosing lb at sign-up sets the lifting unit too', JSON.stringify(st));
    await pg.click('#start-btn'); await wait(pg, 500); await pg.click('#wu [data-wu="skip"]').catch(() => {}); await wait(pg, 300);
    const head = await pg.textContent('#log-cards .cur .set-head');
    ok(/lb/.test(head), 'exercise cards show lb', head);
    // Every exercise today has a suggested weight (no empty weight box), including light dumbbell moves.
    const empties = await pg.locator('#log-cards input.field.w.nosug').count(), shown = await pg.locator('#log-cards input.field.w').count();
    ok(shown > 0 && empties === 0, 'the weight boxes show a starting suggestion (none left empty)', shown + ' shown, ' + empties + ' empty');
    ok((await pg.locator('#log-cards .cur [data-done]').count()) > 0, 'the first set can be ticked');
    await pg.locator('#log-cards .cur [data-done]').first().click(); await wait(pg, 60);
    await pg.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    const saved = await pg.evaluate(() => Object.values(JSON.parse(localStorage.getItem('recomp-profile-v1')).sessions).some(x => x.ex && Object.values(x.ex).some(e => (e.sets || []).some(z => z.done))));
    ok(saved, 'a set ticked just before the app goes to the background is saved straight away');
    ok(!pg.errors.length, 'no page errors in the batch fixes', pg.errors.join(' | '));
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
      N.healthHrCheck = async () => true; N.healthHr = async (a, b) => { const xs = []; for (let t = a; t <= b; t += 5000) xs.push({ t: t, bpm: 118 }); return xs; }; localStorage.setItem('recomp-hc-granted', JSON.stringify(['heartRate'])); });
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
    await pg.click('#tab-progress'); await wait(pg); await pg.click('#ptab-ach'); await wait(pg);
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
    ok((await pg.textContent('#wu-round')) === 'Move 1 of 6 · Get ready', 'the full warm-up has 6 moves and waits for Start');
    const c0 = await pg.textContent('#wu-clock'); await pg.evaluate(() => { window.__off = 5000; }); await wait(pg, 400);
    ok((await pg.textContent('#wu-clock')) === c0 && (await pg.evaluate(() => (window.__wu || []).length)) === 0, 'the clock doesn’t run and no alert is set until Start', c0);
    await pg.click('#wu [data-wu="go"]'); await wait(pg, 300);
    ok((await pg.textContent('#wu-round')) === 'Move 1 of 6' && (await pg.evaluate(() => (window.__wu || []).length)) === 1, 'Start runs the move, with one alert for its end');
    await pg.evaluate(() => { window.__off = 135000; }); await wait(pg, 500);
    ok((await pg.textContent('#wu-round')) === 'Move 2 of 6 · Get ready', 'when time is up it shows the next move and waits');
    const c1 = await pg.textContent('#wu-clock'); await pg.evaluate(() => { window.__off = 145000; }); await wait(pg, 400);
    ok((await pg.textContent('#wu-clock')) === c1 && (await pg.textContent('#wu-clock')) !== '0:00', 'the next move’s clock waits at full time', c1);
    ok(await pg.locator('#wu [data-wu="pause"]').isHidden() && await pg.locator('#wu [data-wu="skipmove"]').isVisible(), 'while waiting: Skip move instead of Pause');
    await pg.click('#wu [data-wu="skipmove"]'); await wait(pg, 300);
    ok((await pg.textContent('#wu-round')) === 'Move 3 of 6 · Get ready', 'Skip move goes to the next one, still waiting');
    await pg.click('#wu [data-wu="prev"]'); await wait(pg, 300);
    ok((await pg.textContent('#wu-round')) === 'Move 2 of 6 · Get ready', 'Back goes back a move');
    await pg.click('#wu [data-wu="go"]'); await wait(pg, 200); await pg.click('#wu [data-wu="go"]'); await wait(pg, 300);
    ok((await pg.textContent('#wu-round')) === 'Move 3 of 6', 'Next while moving starts the next move straight away');
    for (let i = 0; i < 4; i++) { await pg.click('#wu [data-wu="go"]'); await wait(pg, 150); }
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
    ok((await p2.textContent('#wu-round')) === 'Move 1 of 4 · Get ready' && (await p2.textContent('#wu-clock')).startsWith('1:0'), 'short warm-up: 4 moves, 1 min of cardio');
    await p2.keyboard.press('Escape'); await wait(p2, 300);
    ok(await p2.locator('#wu').isHidden(), 'back skips the warm-up');
    ok((await p2.locator('#log-cards .wu-row').count()) === 1 && (await p2.textContent('#log-cards .wu-row')).includes('Skipped'), 'a skipped warm-up stays in the list as step 0');
    await p2.click('#log-cards .wu-row [data-wu-start]'); await wait(p2, 300);
    ok(await p2.locator('#wu').isVisible(), 'it can be started again from the list');
    await p2.click('#wu [data-wu="skip"]'); await wait(p2, 300);
    await p2.click('#fx-close'); await wait(p2); await p2.click('#tab-profile'); await wait(p2);
    ok((await p2.locator('#profile-root [data-warm-set]').count()) === 0 && /Warm-up.*(Full · 6 min|Short · 3 min)/.test(await p2.textContent('[data-choice="warm"]')), 'Profile shows the warm-up as one row with its value (no wide toggle)');
    await p2.click('[data-choice="warm"]'); await wait(p2, 300);
    ok(await p2.locator('#choice-sheet').isVisible() && (await p2.locator('#choice-sheet [role="radio"]').count()) === 3 && /3 minutes/.test(await p2.textContent('#choice-sheet')), 'tapping it opens a short picker that says what each choice does');
    await p2.click('#choice-sheet [data-warm-set="off"]'); await wait(p2, 400);
    ok((await p2.evaluate(() => localStorage.getItem('recomp-warmup'))) === 'off', 'the warm-up can be turned off in Profile');
    ok(await p2.locator('#choice-sheet').isHidden() && /Off/.test(await p2.textContent('[data-choice="warm"]')), 'picking closes the sheet and the row shows the new value');
    ok(!p2.errors.length, 'no page errors with the warm-up', p2.errors.join(' | '));
    await p2.context().close();
  }
  // ---- 1.6.0: colour themes ----
  {
    const pg = await fresh();
    await pg.click('#tab-profile'); await wait(pg);
    ok((await pg.locator('#profile-root [data-accent-set]').count()) === 0 && (await pg.locator('[data-colours]').count()) === 1, 'Colour is one row in Profile');
    await pg.click('[data-colours]'); await wait(pg, 300);
    ok((await pg.locator('#choice-sheet [data-accent-set]').count()) === 25 && (await pg.locator('#choice-sheet .pal-group').count()) === 5, '25 colours to pick from, in 5 groups');
    const btnBg = () => pg.evaluate(() => { const b = document.createElement('button'); b.className = 'btn'; document.body.appendChild(b); const c = getComputedStyle(b).backgroundColor; b.remove(); return c; });
    const before = await btnBg();
    await pg.click('[data-accent-set="burgundy"]'); await wait(pg);
    const after = await btnBg();
    ok(after === 'rgb(140, 29, 58)' && after !== before, 'picking Burgundy recolours buttons', before + ' → ' + after);
    ok((await pg.getAttribute('#choice-sheet [data-accent-set="burgundy"]', 'aria-pressed')) === 'true', 'the picked colour is marked');
    await pg.reload(); await wait(pg, 600);
    ok((await pg.evaluate(() => document.documentElement.getAttribute('data-accent'))) === 'burgundy', 'the colour is kept after restarting');
    await pg.click('#tab-profile'); await wait(pg); await pg.click('[data-choice="theme"]'); await wait(pg, 300); await pg.click('#choice-sheet [data-theme-set="dark"]'); await wait(pg, 400);
    ok((await pg.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim())) === '#f3a0b7', 'dark mode uses the light-on-dark version of the colour');
    await pg.click('[data-colours]'); await wait(pg, 300); await pg.click('#choice-sheet [data-accent-set="teal"]'); await wait(pg);
    ok((await pg.evaluate(() => localStorage.getItem('recomp-accent'))) === 'teal' && /Teal/.test(await pg.textContent('[data-colours]')), 'a new colour (Teal) saves and shows on the row');
    await pg.click('#choice-sheet [data-accent-set="blue"]'); await wait(pg);
    ok((await pg.evaluate(() => document.documentElement.hasAttribute('data-accent'))) === false, 'Blue goes back to the original');
    // After launch, as a free user: a Pro colour can be tried on, and closing puts Blue back.
    await pg.evaluate(() => localStorage.setItem('recomp-pro-preview', '1'));
    await pg.click('#choice-sheet [data-accent-set="rose"]'); await wait(pg);
    ok((await pg.evaluate(() => document.documentElement.getAttribute('data-accent'))) === 'rose' && /Rose is a Pro colour/.test(await pg.textContent('#choice-sheet .pal-try')) && (await pg.evaluate(() => localStorage.getItem('recomp-accent'))) === null, 'a free user can try on a Pro colour (not saved), with Keep it with Pro');
    await pg.click('#choice-sheet .sheet-head [data-sheet-close]'); await wait(pg, 400);
    ok((await pg.evaluate(() => document.documentElement.hasAttribute('data-accent'))) === false, 'closing the colours puts the saved colour back');
    await pg.evaluate(() => localStorage.setItem('recomp-pro-preview', '0'));
    ok(!pg.errors.length, 'no page errors with colours', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- 1.7.0: form tips ----
  {
    const pg = await fresh();
    await pg.click('#start-btn'); await wait(pg);
    ok((await pg.locator('#log-cards .cur [data-howto]').count()) === 1 && (await pg.locator('#log-cards .cur .cues').count()) === 0, 'form tips: a How to button, closed by default');
    await pg.click('#log-cards .cur [data-howto]'); await wait(pg, 400);
    ok((await pg.locator('#ht-tips li').count()) >= 2 && await pg.locator('#howto-sheet').isVisible(), 'tapping it shows 2–3 cues (in the how-to overlay)');
    await pg.click('.ht-x'); await wait(pg, 300);
    ok(await pg.locator('#howto-sheet').isHidden() && (await pg.locator('#log-cards .cur .cues').count()) === 0, 'closing it goes back to the workout');
    await pg.click('#fx-close'); await wait(pg); await pg.click('#tab-profile'); await wait(pg);
    await pg.click('[data-choice="tips"]'); await wait(pg, 300); await pg.click('#choice-sheet [data-tips-set="off"]'); await wait(pg, 400); await pg.click('#tab-log'); await wait(pg); await pg.click('#start-btn'); await wait(pg);
    ok((await pg.locator('#log-cards .cur [data-howto]').count()) === 0, 'Form tips Off hides the button');
    ok(!pg.errors.length, 'no page errors with form tips', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- 1.7.0: export to CSV, import from Strong and Hevy ----
  {
    const pg = await fresh();
    await pg.click('#tab-profile'); await wait(pg); await pg.click('details[data-acc="xfer"] > summary'); await wait(pg);
    const [dl] = await Promise.all([pg.waitForEvent('download'), pg.click('[data-xfer="csv-w"]')]);
    const csv = fs.readFileSync(await dl.path(), 'utf8'), lines = csv.trim().split('\n');
    ok(lines[0].startsWith('Date,Workout,Exercise,Equipment,Set,Weight,Unit,Reps') && lines.length > 200, 'workouts export as CSV, one row per set', lines.length + ' rows');
    const [dl2] = await Promise.all([pg.waitForEvent('download'), pg.click('[data-xfer="csv-b"]')]);
    ok(fs.readFileSync(await dl2.path(), 'utf8').startsWith('Date,Weight,Unit,Body fat %,Waist'), 'weigh-ins export as CSV');
    const before = await pg.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('recomp-profile-v1')).sessions).length);
    await pg.setInputFiles('[data-xfer="file"]', path.join(root, 'tests/fixtures/strong.csv')); await wait(pg, 500);
    const sumS = await pg.textContent('.xfer-sum');
    ok(/Strong export: 3 workouts/.test(sumS) && /3 Mar 2025 – 7 Mar 2025/.test(sumS), 'reads a Strong export: 3 workouts and their dates', sumS);
    ok(await pg.locator('[data-xfer-unit]').count() === 2, 'asks kg or lb when the file doesn’t say');
    await pg.click('[data-xfer="showex"]'); await wait(pg);
    const map = await pg.textContent('.xfer-ex');
    ok(/Bench Press \(Barbell\)→ Barbell bench press/.test(map.replace(/\s+/g, ' ').replace(/\) →/g, ')→')) || /Bench Press \(Barbell\).*Barbell bench press/.test(map), 'matches Strong names to yours (Bench Press (Barbell) → Barbell bench press)');
    ok(/Zercher Carry Thing.*new exercise/.test(map), 'unknown exercises are added as new');
    await pg.click('[data-xfer="go"]'); await wait(pg, 600);
    const after = await pg.evaluate(() => { const m = JSON.parse(localStorage.getItem('recomp-profile-v1')); const imp = Object.values(m.sessions).filter(s => s.imported === 'Strong'); const sq = imp.find(s => s.date === '2025-03-05'); return { n: Object.keys(m.sessions).length, imp: imp.length, sq: sq && JSON.stringify(sq.ex), retired: (m.profile.routine.retired || []).filter(r => /^imp-/.test(r.id)).map(r => r.name + ':' + r.load) }; });
    ok(after.n === before + 3 && after.imp === 3, 'imports 3 workouts, nothing else changed', JSON.stringify(after).slice(0, 200));
    ok(/"w":90,"r":5/.test(after.sq) && /"r":60/.test(after.sq) && /"w":3.2,"r":20/.test(after.sq), 'sets come across: squat 90 × 5, plank 60 s, run 3.2 km in 20 min', after.sq);
    ok(after.retired.some(x => /Zercher/.test(x)), 'new exercises are kept for their history', after.retired.join(', '));
    await pg.setInputFiles('[data-xfer="file"]', path.join(root, 'tests/fixtures/strong.csv')); await wait(pg, 500);
    ok(/Strong export: 0 workouts/.test(await pg.textContent('.xfer-sum')) && /3 skipped/.test(await pg.textContent('.xfer-sum')), 'importing the same file again adds nothing');
    await pg.click('[data-xfer="cancel"]'); await wait(pg);
    await pg.setInputFiles('[data-xfer="file"]', path.join(root, 'tests/fixtures/hevy.csv')); await wait(pg, 500);
    const sumH = await pg.textContent('.xfer-sum');
    ok(/Hevy export: 2 workouts/.test(sumH) && (await pg.locator('[data-xfer-unit]').count()) === 0, 'reads a Hevy export (weights known to be kg)', sumH);
    await pg.click('[data-xfer="go"]'); await wait(pg, 600);
    const h = await pg.evaluate(() => { const m = JSON.parse(localStorage.getItem('recomp-profile-v1')); const s = Object.values(m.sessions).find(x => x.date === '2025-04-15'); return s && Object.values(s.ex).map(e => e.sets.length).join(','); });
    ok(h === '2,1', 'Hevy warm-up sets are left out', String(h));
    await pg.setInputFiles('[data-xfer="file"]', path.join(root, 'tests/fixtures/seed.js')); await wait(pg, 500);
    ok((await pg.locator('details[data-acc="xfer"] [role="alert"]').count()) === 1, 'a file it can’t read says so');
    await pg.click('#tab-progress'); await wait(pg);
    ok(!pg.errors.length, 'no page errors with export and import', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- 1.7.0: layout: 4 tabs, Progress = Lifts · Body · Achievements, quick weigh-in, grouped Profile ----
  {
    const pg = await fresh();
    const tabs = await pg.$$eval('#bnav [role="tab"]:not([hidden])', xs => xs.map(x => x.textContent.trim()));
    ok(tabs.join(',') === 'Today,Progress,Plan,Profile', 'the menu has 4 tabs: Today, Progress, Plan, Profile', tabs.join(','));
    await pg.click('#tab-progress'); await wait(pg);
    ok((await pg.$$eval('.ptabs [role="tab"]', xs => xs.map(x => x.textContent))).join(',') === 'Lifts,Body,Achievements' && !(await pg.locator('#pane-lifts').isHidden()), 'Progress opens on Lifts, with Body and Achievements beside it');
    await pg.click('#ptab-body'); await wait(pg);
    ok(!(await pg.locator('#pane-body').isHidden()) && await pg.locator('#pane-lifts').isHidden() && (await pg.locator('#body-root .tile').count()) >= 3, 'Body shows the weigh-in form and trend');
    await pg.fill('#b-weight', '80.2'); await pg.click('#b-save'); await wait(pg, 400);
    ok((await pg.textContent('#b-status')).includes('80.2'), 'weighing in from Progress → Body still works');
    await pg.focus('#ptab-body'); await pg.keyboard.press('ArrowRight'); await wait(pg);
    ok(!(await pg.locator('#pane-ach').isHidden()) && (await pg.evaluate(() => document.activeElement.id)) === 'ptab-ach', 'arrow keys move between the Progress tabs');
    await pg.goto(APP_URL.replace(/#.*$/, '') + '#body'); await wait(pg, 700);
    ok(!(await pg.locator('#pane-body').isHidden()) && (await pg.getAttribute('#tab-progress', 'aria-selected')) === 'true', 'old links to Body open Progress → Body');
    await pg.click('#tab-log'); await wait(pg);
    ok((await pg.locator('#view-log #qw-form').count()) === 0 && (await pg.locator('#view-log .qw').count()) === 0, 'Today has no weigh-in (it lives under Progress → Body)');
    ok((await pg.locator('#view-log #recap-card').count()) === 0, 'the weekly recap moved off Today');
    await pg.click('#tab-profile'); await wait(pg);
    const groups = await pg.$$eval('#profile-root .pgroup', xs => xs.map(x => x.textContent));
    ok(groups.join(',') === 'You,Workouts,Appearance,Connections,Your data,Help', 'Profile is grouped: You, Workouts, Appearance, Connections, Your data, Help', groups.join(','));
    ok((await pg.locator('#profile-root details[data-acc="badges"]').count()) === 0, 'achievements are no longer in Profile');
    ok(!pg.errors.length, 'no page errors with the new layout', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- 1.7.0 fixes: tap to open, finishers as exercises, warm-up matches the day, goal in one place ----
  {
    const pg = await fresh();
    const exp = n => pg.getAttribute('#log-cards .card.ex:nth-of-type(' + n + ') .ex-head', 'aria-expanded');
    const heads = pg.locator('#log-cards .card.ex .ex-head');
    ok((await heads.nth(1).getAttribute('aria-expanded')) === 'false', 'cards in the list start closed');
    await heads.nth(1).click(); await wait(pg);
    ok((await pg.locator('#log-cards .card.ex .ex-head').nth(1).getAttribute('aria-expanded')) === 'true', 'one tap on a closed card opens it');
    await pg.locator('#log-cards .card.ex .ex-sum').first().click(); await wait(pg);
    ok((await pg.locator('#log-cards .card.ex .ex-head').nth(0).getAttribute('aria-expanded')) === 'true', 'tapping the line under the name opens it too');
    await pg.locator('#log-cards .card.ex .ex-head').nth(1).click(); await wait(pg);
    ok((await pg.locator('#log-cards .card.ex .ex-head').nth(1).getAttribute('aria-expanded')) === 'false', 'tapping an open card’s name closes it');
    // A plan from before 1.7.0: finisher as a note
    await pg.evaluate(() => { const m = JSON.parse(localStorage.getItem('recomp-profile-v1')); const d = m.profile.routine.days.find(x => x.key === 'd3'); d.ex = d.ex.filter(e => e.load !== 'hiit'); d.note = 'Finish with 8 min on the bike or rower: 30 s hard, 60 s easy, 5 rounds.'; const p = m.profile.routine.days.find(x => x.key === 'd4'); p.ex = p.ex.filter(e => e.load !== 'cardio'); p.note = 'Finish with an 8 min incline walk at 10–12%, without holding the rails.'; localStorage.setItem('recomp-profile-v1', JSON.stringify(m)); localStorage.setItem('recomp-warmup', 'full'); });
    await pg.reload(); await wait(pg, 800);
    const mig = await pg.evaluate(() => { const m = JSON.parse(localStorage.getItem('recomp-profile-v1')); const d = m.profile.routine.days.find(x => x.key === 'd3'), p = m.profile.routine.days.find(x => x.key === 'd4'); return [d.note || '', d.ex.slice(-1)[0].name + ':' + d.ex.slice(-1)[0].load, p.note || '', p.ex.slice(-1)[0].name + ':' + p.ex.slice(-1)[0].load].join('|'); });
    ok(mig === '|Bike or rower intervals:hiit||Incline treadmill walk:cardio', 'finishers written as notes become real exercises you can log', mig);
    await pg.click('#day-change'); await wait(pg, 300);
    const pull = pg.locator('#day-buttons button', { hasText: 'Pull' }).first();
    if (await pull.count()) { await pull.click(); await wait(pg, 300); await pg.click('#day-sheet .sheet-head [data-sheet-close]').catch(() => {}); await wait(pg, 300); }
    await pg.click('#start-btn'); await wait(pg, 500);
    ok((await pg.textContent('#wu-phase')) === 'Easy bike or rower', 'Pull day’s warm-up starts on the same machine as its finisher', await pg.textContent('#wu-phase'));
    await pg.click('#wu [data-wu="skip"]'); await wait(pg, 300); await pg.click('#fx-close'); await wait(pg);
    await pg.click('#tab-profile'); await wait(pg);
    ok((await pg.locator('#profile-root details[data-acc="goal"]').count()) === 0, 'Goal and dates is no longer in Profile');
    await pg.click('[data-name-edit]'); await wait(pg); await pg.fill('#pn-in', 'Sam'); await pg.click('#pn-form button[type="submit"]'); await wait(pg, 300);
    ok((await pg.textContent('.prof-head h2')) === 'Sam', 'the name is edited from the Profile card');
    await pg.click('#tab-progress'); await wait(pg); await pg.click('#ptab-body'); await wait(pg);
    ok((await pg.locator('#pane-body details[data-acc="goal"]').count()) === 1, 'Goal and dates lives in Progress → Body');
    await pg.click('#pane-body details[data-acc="goal"] > summary'); await wait(pg);
    await pg.fill('#g-tw', '77'); await pg.click('#goal-form button[type="submit"]'); await wait(pg, 300);
    ok((await pg.textContent('#g-status')) === 'Saved.', 'and it still saves');
    ok(!pg.errors.length, 'no page errors in these fixes', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- 1.8.0: Health Connect, one button for everything; Today row; recovery; steps; outside workouts ----
  {
    const pg = await fresh();
    await pg.evaluate(() => {
      const N = window.NativeApp, day = n => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(8, 0, 0, 0); return d.toISOString(); };
      N.native = true; N.health = true; N.healthAvailable = async () => ({ available: true });
      window.__asked = 0; N.healthConnectAll = async () => { window.__asked++; return { available: true, granted: ['weight', 'bodyFat', 'steps', 'sleep', 'restingHeartRate', 'heartRateVariability', 'workouts', 'heartRate', 'saveWorkouts'] }; };
      N.healthStatus = async () => ({ available: true, granted: JSON.parse(localStorage.getItem('recomp-hc-granted') || '[]') });
      N.healthDaily = async () => Array.from({ length: 14 }, (_, i) => ({ start: day(13 - i), value: i === 13 ? 5200 : 9000 }));
      // Last night 4h 50m against usual 7h 30m; resting HR up 9 against a 30-day baseline.
      N.healthSamples = async t => t === 'sleep' ? Array.from({ length: 8 }, (_, i) => ({ value: i === 7 ? 290 : 450, start: day(7 - i), end: day(7 - i) }))
        : t === 'restingHeartRate' ? Array.from({ length: 21 }, (_, i) => ({ value: i === 20 ? 64 : 55, start: day(20 - i), end: day(20 - i) })) : [];
      N.healthWorkouts = async () => [{ id: 'run1', type: 'running', start: day(0), end: day(0), mins: 32, source: 'com.sec.android.app.shealth' }];
      window.__saved = []; N.healthSaveWorkout = async w => { window.__saved.push(w); return true; };
      N.healthSettings = () => { window.__settings = 1; };
    });
    await pg.click('#tab-profile'); await wait(pg);
    const groups = await pg.evaluate(() => [...document.querySelectorAll('#profile-root .pgroup')].map(h => h.textContent));
    ok(groups.join('|') === 'You|Workouts|Appearance|Connections|Your data|Help', 'Profile groups: You, Workouts, Appearance, Connections, Your data, Help', groups.join('|'));
    ok((await pg.locator('#profile-root #hc-card [data-hc="connect"]').count()) === 1 && (await pg.locator('#profile-root [data-hrs="on"]').count()) === 0, 'Health Connect has one Connect button (no separate heart-rate button)');
    await pg.click('#hc-card [data-hc="connect"]'); await wait(pg, 700);
    ok(await pg.evaluate(() => window.__asked) === 1, 'one tap asks for everything once');
    const card = await pg.textContent('#hc-card');
    ok(/Connected/.test(card) && /Weigh-ins/.test(card) && /Steps/.test(card) && /Recovery/.test(card) && /Save my workouts/.test(card) && /8,000/.test(card), 'connected card lists what’s on, the step goal (8,000) and Save my workouts', card.slice(0, 200));
    await pg.click('#hc-card [data-stepgoal="1000"]'); await wait(pg);
    ok((await pg.textContent('#hc-card')).includes('9,000'), 'the step goal can be changed');
    await pg.click('#tab-log'); await wait(pg, 400);
    const row = await pg.evaluate(() => [...document.querySelectorAll('.today-row .rt')].map(t => t.textContent));
    ok(row.length === 1 && /Rest day\?|Take it easier/.test(row[0]) && !/5,200/.test(row[0]), 'Today shows one slim line: the recovery check only (steps and weigh-ins are under Progress → Body)', row.join(' | '));
    const sug = await pg.evaluate(() => [...document.querySelectorAll('#log-cards .card[data-card]')].map(c => c.textContent).join(' | '));
    ok(!/Go up/.test(sug), 'on a low-recovery day nothing says Go up', sug.slice(0, 300));
    ok(await pg.locator('#qw-card .rec-card.offer').isVisible() && /(Recovery is a bit low today|You’re not well recovered today)\. A light day would help/.test(await pg.textContent('#qw-card .rec-card')) && (await pg.locator('#log-banners .lightbar').count()) === 0, 'low recovery suggests a light day in the same card (no second banner)');
    await pg.click('.today-row [data-row="rec"]'); await wait(pg);
    ok(/Slept 4h 50m \(usually 7h 30m\)/.test(await pg.textContent('.row-detail')) && /Resting heart rate 64 bpm/.test(await pg.textContent('.row-detail')), 'tapping recovery says why (sleep and resting heart rate against usual)');
    await pg.click('#qw-card .rec-offer [data-lightday="1"]'); await wait(pg, 400);
    ok((await pg.locator('#qw-card .rec-offer').count()) === 0 && await pg.locator('#log-banners .light-on').isVisible(), 'Make it a light day from the card turns it on (and the offer goes)');
    await pg.click('#log-banners [data-lightday="0"]'); await wait(pg, 400);
    await pg.click('#tab-progress'); await wait(pg, 300);
    ok(/Also from other apps: 1 workout, 32 min \(Run 32 min\)/.test(await pg.textContent('#pane-lifts')), 'a run from Samsung Health shows in This week');
    await pg.click('#ptab-body'); await wait(pg, 300);
    ok((await pg.locator('#pane-body .steps28 i').count()) === 28, 'Body has a 4-week steps chart');
    ok(/5,200/.test(await pg.textContent('#pane-body .steps-today')) && /9,000/.test(await pg.textContent('#pane-body .steps-today')), 'Body shows today’s steps against the goal');
    // Finish and rate a workout: it's saved to Health Connect once.
    await pg.click('#tab-log'); await wait(pg); await pg.click('#start-btn'); await wait(pg, 400);
    await pg.locator('#log-cards .cur [data-done]').first().click(); await wait(pg, 300);
    await pg.click('#rest button:has-text("Skip")').catch(() => {});
    await pg.evaluate(() => document.querySelector('#log-rate [data-rate]').click()); await wait(pg, 300);
    await pg.evaluate(() => document.querySelector('#log-rate [data-rate]:not([aria-pressed="true"])').click()); await wait(pg, 300);
    const sv = await pg.evaluate(() => window.__saved);
    ok(sv.length === 1 && /^recomp-/.test(sv[0].id) && sv[0].end > sv[0].start && sv[0].kind === 'strength', 'a rated workout is saved to Health Connect once (changing the rating doesn’t save it again), as strength training', JSON.stringify(sv));
    ok(!pg.errors.length, 'no page errors with Health Connect', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- 1.9.0: Pro (switch off = everything open; tester preview = locked), paywall, plan-edit lock, name edit, swipe to close ----
  {
    const pg = await fresh();
    await pg.click('#tab-progress'); await wait(pg); await pg.click('#ptab-body'); await wait(pg, 400);
    ok((await pg.locator('#pane-body .dash').count()) === 1 && (await pg.locator('#pane-body .pro-lock').count()) === 0, 'before launch, the Recomp dashboard is open to everyone');
    ok(/On track|Holding|Getting stronger|slipping|Log a few/.test(await pg.textContent('#pane-body .dash-verdict')), 'the dashboard gives a one-line verdict');
    await pg.click('#ptab-lifts'); await wait(pg, 300);
    ok((await pg.locator('#pane-lifts .e1rm').count()) === 1 && (await pg.locator('#pane-lifts .mtrend').count()) === 1, 'Lifts has 1-rep-max trends and sets per muscle over 6 weeks');
    await pg.click('#tab-profile'); await wait(pg);
    ok((await pg.locator('.pro-row').count()) === 0, 'no Pro row before launch');
    // Name: a pencil, then one row with the field, save and cancel.
    await pg.click('[data-name-edit]'); await wait(pg);
    const box = await pg.evaluate(() => { const f = document.querySelector('#pn-form'); const ys = [...f.children].filter(x => x.offsetParent && !x.classList.contains('sr-only')).map(x => Math.round(x.getBoundingClientRect().top)); return new Set(ys).size; });
    ok(box === 1, 'editing the name is one row (field, save, cancel)');
    await pg.fill('#pn-in', 'Sam'); await pg.press('#pn-in', 'Enter'); await wait(pg);
    ok((await pg.textContent('.ph-name h2')) === 'Sam', 'the new name saves');
    // Tester preview: tap the version 5 times.
    await pg.evaluate(() => { const d = document.querySelector('details[data-acc="help"]'); if (d) d.open = true; });
    await pg.evaluate(() => document.querySelector('[data-version]') ? 0 : 1);
    await pg.evaluate(() => { localStorage.setItem('recomp-accent', 'teal'); document.documentElement.setAttribute('data-accent', 'teal'); });
    for (let i = 0; i < 5; i++) await pg.evaluate(() => document.querySelector('[data-version]').click());
    await wait(pg, 400);
    ok((await pg.evaluate(() => localStorage.getItem('recomp-accent'))) === null && !(await pg.evaluate(() => document.documentElement.hasAttribute('data-accent'))), 'once Pro launches, a free user’s colour goes back to Blue');
    ok((await pg.locator('.pro-row').count()) === 1, 'tapping the version 5 times turns on the Pro preview: a Pro row shows in Profile');
    await pg.click('#tab-progress'); await wait(pg); await pg.click('#ptab-body'); await wait(pg, 400);
    ok((await pg.locator('#pane-body .pro-lock .dash').count()) === 1 && /See Pro/.test(await pg.textContent('#pane-body .pro-over')), 'as a free user the dashboard is blurred with See Pro');
    await pg.click('#pane-body [data-pro-see]'); await wait(pg, 400);
    const pw = await pg.textContent('#pro-sheet');
    ok(/See if your recomp is actually working/.test(pw) && /Yearly/.test(pw) && /Monthly/.test(pw) && /Lifetime/.test(pw) && /Restore purchases/.test(pw), 'See Pro opens the paywall: headline, yearly/monthly/lifetime, restore');
    await pg.click('#pro-sheet .pw-x'); await wait(pg);
    ok((await pg.locator('#pro-sheet').count()) === 0, 'the paywall closes');
    await pg.click('#tab-plan'); await wait(pg, 300);
    await pg.evaluate(() => { const b = document.querySelector('[data-ract="day-add"]'); if (b) b.click(); }); await wait(pg, 300);
    ok((await pg.locator('#pro-sheet').count()) === 1, 'editing the plan (add a day) asks for Pro');
    await pg.evaluate(() => closePaywall && 0).catch(() => {}); await pg.click('#pro-sheet .pw-x'); await wait(pg);
    // Swipe down closes Change my plan.
    await pg.click('[data-ract="rebuild"]'); await wait(pg, 400);
    await pg.evaluate(() => { const p = document.querySelector('#plan-sheet .sheet-panel'); const mk = (type, y) => { const t = new Touch({ identifier: 1, target: p, clientX: 200, clientY: y }); p.dispatchEvent(new TouchEvent(type, { touches: type === 'touchend' ? [] : [t], changedTouches: [t], bubbles: true })); }; p.scrollTop = 0; mk('touchstart', 200); mk('touchend', 420); });
    await wait(pg, 500);
    ok(await pg.locator('#plan-sheet').isHidden(), 'swiping down closes Change my plan');
    ok(!pg.errors.length, 'no page errors with Pro', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- Rename: Recomp Log is now Fortilean ----
  {
    const pg = await fresh({ rename: true });
    ok((await pg.textContent('#brand')).length > 0 && (await pg.title()) === 'Fortilean', 'the app is called Fortilean', await pg.title());
    ok(/Recomp Log is now Fortilean/.test(await pg.textContent('#log-banners')), 'people who used the app before see the new name once on Today');
    await pg.click('#log-banners [data-rename-ok]'); await wait(pg);
    ok(!/now Fortilean/.test(await pg.textContent('#log-banners')), 'Got it hides it');
    await pg.reload(); await wait(pg, 800);
    ok(!/now Fortilean/.test(await pg.textContent('#log-banners')), 'and it stays hidden');
    ok(!pg.errors.length, 'no page errors with the rename', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- 2.0: layout: Lifts in sections, long lists folded, grouped settings, icon-only menu ----
  {
    const pg = await fresh();
    const nav = await pg.evaluate(() => [...document.querySelectorAll('#bnav [role="tab"]')].map(b => [b.getAttribute('aria-label'), getComputedStyle(b.querySelector('.bl')).width, getComputedStyle(b.querySelector('.ic-f')).display, b.getAttribute('aria-selected')]));
    ok(nav.map(x => x[0]).join(',') === 'Today,Progress,Plan,Profile' && nav.every(x => x[1] === '1px') && nav[0][2] !== 'none' && nav[0][3] === 'true' && nav.slice(1).every(x => x[2] === 'none'), 'the menu is icons only (labels for screen readers); the current tab has the solid icon', JSON.stringify(nav));
    await pg.click('#tab-progress'); await wait(pg, 300);
    const heads = await pg.$$eval('#progress-root .pgroup', xs => xs.map(x => x.textContent));
    ok(heads.join(',') === 'Strength,Volume,Exercises', 'Lifts: This week, then Strength, Volume and Exercises', heads.join(','));
    ok((await pg.locator('#progress-root .mrow').count()) >= 5 && (await pg.locator('#progress-root .mtile').count()) === 0, 'strength by muscle is one compact row per muscle');
    ok((await pg.locator('#p-exercises[open]').count()) === 0 && /\d+ exercises/.test(await pg.textContent('#p-exercises summary')), 'the long list of exercises starts folded, with a count');
    await pg.click('#progress-root .mrow >> nth=0'); await wait(pg, 300);
    ok((await pg.locator('#p-exercises[open]').count()) === 1 && (await pg.locator('#p-exercises [data-pgrp="all"]').count()) === 1, 'tapping a muscle opens the list with just its exercises');
    await pg.click('#ptab-body'); await wait(pg, 300);
    ok((await pg.locator('#b-entries[open]').count()) === 0 && /\d+ entries · latest/.test(await pg.textContent('#b-entries summary')), 'Body: every weigh-in starts folded, with a count and the latest date');
    await pg.click('#b-entries summary'); await wait(pg);
    ok((await pg.locator('#b-entries tbody tr').count()) >= 5, 'opening it shows the table');
    // Leave the app for a while and come back: whatever was open starts closed.
    await pg.evaluate(() => { const real = Date.now; let hid = true; Object.defineProperty(document, 'hidden', { configurable: true, get: () => hid });
      document.dispatchEvent(new Event('visibilitychange')); Date.now = () => real() + 60000; hid = false; document.dispatchEvent(new Event('visibilitychange')); Date.now = real; delete document.hidden; });
    await wait(pg, 300);
    ok((await pg.locator('#b-entries[open]').count()) === 0 && (await pg.locator('details[open]').count()) === 0, 'coming back to the app after a while closes open cards');
    await pg.click('#tab-profile'); await wait(pg);
    ok((await pg.locator('#profile-root .slist').count()) >= 4 && (await pg.locator('#profile-root .seg').count()) === 1, 'Profile settings are grouped lists; the only inline toggle is kg / lb');
    await pg.click('#profile-root [data-liftunit-set="lb"]'); await wait(pg);
    ok((await pg.getAttribute('#profile-root [data-liftunit-set="lb"]', 'aria-pressed')) === 'true', 'kg / lb still switches in one tap');
    await pg.click('#profile-root [data-liftunit-set="kg"]'); await wait(pg);
    await pg.click('[data-choice="warm"]'); await wait(pg, 300); await pg.keyboard.press('Escape'); await wait(pg, 300);
    ok(await pg.locator('#choice-sheet').isHidden(), 'Escape closes the picker');
    await pg.evaluate(() => { window.__keepTour = true; }); await pg.click('[data-tour-start]'); await wait(pg, 400);
    ok(await pg.locator('#tour .tr-tip').isVisible(), 'the tour can be replayed from Profile → Help');
    await pg.keyboard.press('Escape'); await wait(pg, 300);
    ok((await pg.locator('#tour').count()) === 0, 'Escape ends the tour');
    ok(!pg.errors.length, 'no page errors with the 2.0 layout', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- 1.8.0: permissions step (sign-up and once after updating) ----
  {
    const pg = await fresh();
    // Mock the Android bridge from page start, so the app sees it when it opens (as after an update).
    await pg.addInitScript(() => { let na; Object.defineProperty(window, 'NativeApp', { configurable: true, get() { return na; }, set(v) { na = v; const N = v;
      N.native = true; N.health = true; window.__notif = false; N.alertStatus = async () => ({ notify: window.__notif, exact: window.__notif }); N.fixAlerts = async () => { window.__notif = true; };
      N.healthAvailable = async () => ({ available: true }); N.healthConnectAll = async () => ({ available: true, granted: ['weight', 'steps'] }); N.healthStatus = async () => ({ available: true, granted: ['weight', 'steps'] });
      N.healthDaily = async () => []; N.healthSamples = async () => []; N.healthWorkouts = async () => []; } }); });
    await pg.evaluate(() => localStorage.removeItem('recomp-perms-v1')); await pg.reload(); await wait(pg, 3500);
    ok(await pg.locator('#perm-screen').isVisible() && (await pg.locator('#perm-screen .perm-row').count()) === 2, 'after updating, the permissions step shows once: notifications and Health Connect, each with a reason');
    await pg.click('#perm-screen [data-perm="notif"]'); await wait(pg, 300);
    await pg.click('#perm-screen [data-perm="hc"]'); await wait(pg, 500);
    ok((await pg.locator('#perm-screen .perm-ok').count()) === 2, 'turning each on shows ✓ On');
    await pg.click('#perm-screen [data-perm="done"]'); await wait(pg);
    ok((await pg.locator('#perm-screen').count()) === 0 && await pg.evaluate(() => localStorage.getItem('recomp-perms-v1')) === '1', 'Continue closes it, and it won’t show again');
    await pg.reload(); await wait(pg, 3500);
    ok((await pg.locator('#perm-screen').count()) === 0, 'it never shows twice');
    ok(!pg.errors.length, 'no page errors on the permissions step', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- Coming back after a break: banner, optional reason, easier workouts ----
  {
    const pg = await fresh();
    await pg.evaluate(() => { const d = JSON.parse(localStorage.getItem('recomp-profile-v1')); const sh = x => { const t = new Date(x + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() - 12); return t.toISOString().slice(0, 10); }; const out = {}; Object.keys(d.sessions).forEach(k => { const s = d.sessions[k]; s.date = sh(s.date); out[s.date + k.slice(10)] = s; }); d.sessions = out; localStorage.setItem('recomp-profile-v1', JSON.stringify(d)); });
    await pg.reload(); await wait(pg, 800);
    const last = await pg.evaluate(() => Object.values(JSON.parse(localStorage.getItem('recomp-profile-v1')).sessions).map(s => s.date).sort().pop());
    const gap = await pg.evaluate(l => Math.round((new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00Z') - new Date(l + 'T00:00:00Z')) / 86400000), last);
    ok(await pg.locator('#log-banners .back-on').isVisible() && (await pg.textContent('#log-banners .back-on')).includes(gap + ' days'), 'after ' + gap + ' days off, Today says welcome back', await pg.textContent('#log-banners').catch(() => ''));
    ok((await pg.locator('#log-banners [data-why]').count()) === 4, 'it asks why (optional), with Skip');
    await pg.locator('#log-cards .card[data-card]').first().click({ position: { x: 30, y: 20 } }); await wait(pg, 300);
    const t1 = await pg.evaluate(() => [...document.querySelectorAll('#log-cards .card')].map(c => c.textContent).join(' | '));
    ok(/workout 1 of 2 easing in, about 10% lighter/.test(t1), 'exercises say workout 1 of 2, about 10% lighter');
    await pg.click('#log-banners [data-why="sick"]'); await wait(pg, 400);
    ok((await pg.textContent('#log-banners .back-on')).includes('Was sick') && (await pg.locator('#log-banners [data-why]').count()) === 0, 'Was sick is saved and the question goes away');
    if (!/easing in/.test(await pg.textContent('#log-cards'))) { await pg.locator('#log-cards .card[data-card]').first().click({ position: { x: 30, y: 20 } }); await wait(pg, 300); }
    const t2 = await pg.evaluate(() => [...document.querySelectorAll('#log-cards .card')].map(c => c.textContent).join(' | '));
    ok(/workout 1 of 3 easing in/.test(t2), 'was sick adds an extra easy workout (1 of 3)');
    ok(!pg.errors.length, 'no page errors in the comeback', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- Energy through the workout: start, middle, end ----
  {
    const pg = await fresh();
    await pg.click('#start-btn'); await wait(pg); await pg.click('#fx-close'); await wait(pg);
    const n = await pg.locator('#log-cards .card[data-card]').count();
    for (let i = 0; i < n; i++) { const c = pg.locator('#log-cards .card[data-card]').nth(i); if (!(await c.locator('[data-done]').count())) { await c.click({ position: { x: 30, y: 20 } }); await wait(pg, 200); } const b = c.locator('[data-done][aria-pressed="false"]'); while (await b.count()) { await b.first().click(); await wait(pg, 120); if (await pg.locator('#rest:not([hidden])').count()) await pg.click('#rest button:has-text("Skip")').catch(() => {}); } }
    await wait(pg, 400);
    ok((await pg.locator('#log-rate [data-en]').count()) === 12, 'the end card asks for energy at the start, middle and end');
    ok((await pg.locator('#log-rate [data-ranout]').count()) === 0, 'what ran out is only asked when energy dropped');
    await pg.click('#log-rate [data-en="s:fresh"]'); await wait(pg, 200); await pg.click('#log-rate [data-en="m:ok"]'); await wait(pg, 200); await pg.click('#log-rate [data-en="e:empty"]'); await wait(pg, 300);
    ok((await pg.locator('#log-rate [data-ranout]').count()) === 6, 'Empty by the end asks what ran out first');
    await pg.click('#log-rate [data-ranout="arms"]'); await wait(pg, 300);
    const msg = await pg.textContent('#log-rate');
    ok(/You faded toward the end\. Next time: .+ keep the same weights with 1 set fewer/.test(msg), 'it says which exercises get paced next time', msg.slice(-220));
    await wait(pg, 1500);
    const saved = await pg.evaluate(() => Object.values(JSON.parse(localStorage.getItem('recomp-profile-v1')).sessions).find(s => s.energy && s.energy.e === 'empty'));
    ok(saved && saved.energy.s === 'fresh' && saved.ranOut === 'arms', 'energy and what ran out are saved with the workout');
    ok(!pg.errors.length, 'no page errors with energy feedback', pg.errors.join(' | '));
    await pg.context().close();
  }
  // ---- How-to overlay: figure, grip, tips ----
  {
    const pg = await fresh();
    await pg.click('#start-btn'); await wait(pg); await pg.click('#fx-close'); await wait(pg);
    const names = await pg.$$eval('#log-cards .card[data-card] h3', hs => hs.map(h => h.textContent));
    const withFig = await pg.evaluate(ns => ns.find(n => window.HowToMoves[n.toLowerCase()]), names);
    ok(!!withFig, 'today has an exercise with a figure', names.join(', '));
    const card = pg.locator('#log-cards .card[data-card]', { hasText: withFig }).first();
    if (!(await card.locator('.howto-btn').count())) { await card.click({ position: { x: 30, y: 20 } }); await wait(pg, 250); }
    await card.locator('.howto-btn').click(); await wait(pg, 500);
    ok(await pg.locator('#howto-sheet').isVisible() && (await pg.textContent('#ht-h')).includes(withFig), 'How to opens an overlay for ' + withFig);
    ok((await pg.locator('#ht-svg line').count()) > 8 && (await pg.locator('#ht-mus .ht-chip').count()) > 0, 'it shows the moving figure and the muscles worked');
    const c1 = await pg.textContent('#ht-cue'); await wait(pg, 1200); const c2 = await pg.textContent('#ht-cue');
    ok(c1 && c2 && c1 !== c2, 'the cue changes as the rep plays', c1 + ' → ' + c2);
    await pg.click('[data-ht-d="2"]'); await wait(pg, 200);
    ok(await pg.locator('#ht-s2').isVisible() && (await pg.locator('#ht-gch .ht-chip').count()) >= 2, 'second slide: the grip with short labels');
    ok((await pg.locator('#ht-tips li').count()) >= 2, 'the short tips are under it');
    await pg.keyboard.press('Escape'); await wait(pg, 300);
    ok(await pg.locator('#howto-sheet').isHidden(), 'Escape (or back) closes it');
    await card.locator('.howto-btn').click(); await wait(pg, 400);
    await pg.mouse.click(200, 30); await wait(pg, 300);
    ok(await pg.locator('#howto-sheet').isHidden(), 'tapping outside closes it');
    // A rest running: its time shows in the overlay
    await card.locator('[data-done][aria-pressed="false"]').first().click(); await wait(pg, 300);
    if (await pg.locator('#howto-sheet').isHidden()) { const b = pg.locator('#log-cards .howto-btn').first(); await b.click(); await wait(pg, 400); }
    ok(/^Rest \d+:\d\d$/.test((await pg.textContent('#ht-rest')) || ''), 'the rest timer shows in the overlay', await pg.textContent('#ht-rest'));
    await pg.click('.ht-x'); await wait(pg, 300);
    // An exercise without a figure: tips only
    // Every exercise in the plan (built-in plan names like “Flat dumbbell press” too) gets a figure.
    const noFig = await pg.evaluate(() => { const R0 = JSON.parse(localStorage.getItem('recomp-profile-v1')).profile.routine, out = []; for (const d of R0.days) for (const e of d.ex) if (!window.HowToResolve.resolve(e)) out.push(e.name); return out; });
    ok(!noFig.length, 'every exercise in the plan has a how-to figure', noFig.join(', '));
    const cards = await pg.locator('#log-cards .card[data-card]').count(); let shown = 0;
    for (let i = 0; i < cards; i++) { const c = pg.locator('#log-cards .card[data-card]').nth(i); if (!(await c.locator('.howto-btn').count())) { await c.click({ position: { x: 30, y: 20 } }); await wait(pg, 200); } const b = c.locator('.howto-btn'); if (!(await b.count())) continue; await b.click(); await wait(pg, 350); if (await pg.locator('#ht-fig').isVisible() && (await pg.locator('#ht-svg line').count()) > 8) shown++; await pg.click('.ht-x'); await wait(pg, 250); }
    ok(shown === cards, 'every card’s How to shows a moving figure', shown + ' of ' + cards);
    ok(!pg.errors.length, 'no page errors in the how-to overlay', pg.errors.join(' | '));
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
