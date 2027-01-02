// Week simulation: fresh install → sign-up → 7 days of training for many different plans.
// Each day the clock is moved forward; on training days every exercise is done in order (warm-up, sets,
// rests, intervals, cardio), then rated. Reports problems and timings per scenario.
// node tests/week.sim.mjs  (needs www/ built with --preview)
import { chromium } from 'playwright-core';
import fs from 'fs';
import http from 'http';
import path from 'path';
// Served over http (file:// storage is unreliable across reloads in Chrome).
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { const f = path.join(process.cwd(), 'www', decodeURIComponent(req.url.split('?')[0].split('#')[0]) === '/' ? 'index.html' : decodeURIComponent(req.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); }); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const APP = 'http://127.0.0.1:' + server.address().port + '/index.html';
const SCEN = [
  { goal: 'recomp', days: 3, where: 'gym', mins: 60, cardio: 'none', exp: 'new', bu: 'kg', w: '82' },
  { goal: 'muscle', days: 4, where: 'db', mins: 45, cardio: 'z2', exp: 'some', bu: 'lb', w: '180' },
  { goal: 'strength', days: 5, where: 'kb', mins: 75, cardio: 'hiit', exp: 'pro', bu: 'kg', w: '' },
  { goal: 'endurance', days: 6, where: 'bw', mins: 30, cardio: 'mix', exp: 'new', bu: 'lb', w: '150' },
  { goal: 'health', days: 2, where: 'gym', mins: 75, cardio: 'hiit', exp: 'some', bu: 'kg', w: '70' },
  { goal: 'recomp', days: 6, where: 'db', mins: 75, cardio: 'mix', exp: 'pro', bu: 'lb', w: '200' },
  { goal: 'muscle', days: 2, where: 'kb', mins: 30, cardio: 'none', exp: 'new', bu: 'kg', w: '' },
  { goal: 'strength', days: 3, where: 'bw', mins: 45, cardio: 'z2', exp: 'some', bu: 'lb', w: '165' },
  { goal: 'endurance', days: 4, where: 'gym', mins: 30, cardio: 'hiit', exp: 'pro', bu: 'kg', w: '65' },
  { goal: 'health', days: 5, where: 'db', mins: 60, cardio: 'none', exp: 'new', bu: 'lb', w: '' },
  { goal: 'recomp', days: 4, where: 'kb', mins: 60, cardio: 'z2', exp: 'pro', bu: 'kg', w: '90' },
  { goal: 'muscle', days: 5, where: 'bw', mins: 60, cardio: 'hiit', exp: 'some', bu: 'kg', w: '75' },
  { goal: 'strength', days: 6, where: 'gym', mins: 45, cardio: 'mix', exp: 'new', bu: 'kg', w: '88' },
  { tpl: 'recomp5', goal: 'recomp', exp: 'some', bu: 'kg', w: '80' },
  { tpl: 'full3', goal: 'health', exp: 'new', bu: 'lb', w: '170' },
  { tpl: 'ul4', goal: 'muscle', exp: 'pro', bu: 'kg', w: '78' },
];
// Which of the 7 days are training days for n workouts a week.
const SCHED = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5] };
const wait = (pg, ms = 200) => pg.waitForTimeout(ms);

async function run(browser, sc, idx) {
  const label = '#' + (idx + 1) + ' ' + (sc.tpl ? 'ready-made ' + sc.tpl : [sc.goal, sc.days + 'd', sc.where, sc.mins + 'min', sc.cardio].join('/')) + ' · ' + sc.exp + ' · ' + sc.bu;
  const out = { label, problems: [], workouts: 0, sets: 0, secs: [], notes: [] };
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  // Simulated clock: day offset kept in localStorage, 6 pm each day.
  await ctx.addInitScript(() => {
    const R = Date, off = +(localStorage.getItem('__simDay') || 0), base = new R('2027-01-04T18:00:00').getTime();
    const shift = base + off * 864e5 - R.now(); let drift = 0;
    class D extends R { constructor(...a) { if (!a.length) super(R.now() + shift + drift); else super(...a); } static now() { return R.now() + shift + drift; } }
    window.__advance = ms => { drift += ms; };
    window.Date = D;
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e))); pg.on('dialog', d => d.dismiss());
  const prob = m => out.problems.push(m);
  try {
    await pg.goto(APP); await pg.evaluate(() => localStorage.clear()); await pg.reload(); await wait(pg, 700);
    // ---- Sign-up ----
    const t0 = Date.now();
    if (!(await pg.locator('#setup-form').count())) { prob('No sign-up form on a fresh install'); return out; }
    await pg.click(`#setup-form input[name="bgoal"][value="${sc.goal}"]`, { force: true });
    await pg.click(`#setup-form input[name="exp"][value="${sc.exp}"]`, { force: true });
    await pg.click('#su-next'); await wait(pg, 300);
    if (sc.tpl) { await pg.click('.su-ready summary'); await wait(pg, 150); await pg.click(`#setup-form input[name="tpl"][value="${sc.tpl}"]`, { force: true }); }
    else for (const [n, v] of [['days', sc.days], ['where', sc.where], ['mins', sc.mins], ['cardio', sc.cardio]]) await pg.click(`#setup-form input[name="su-${n}"][value="${v}"]`, { force: true });
    await wait(pg, 150); await pg.click('#su-next'); await wait(pg, 300);
    await pg.fill('#su-name', 'Sim ' + (idx + 1));
    await pg.click(`#setup-form input[name="bu"][value="${sc.bu}"]`, { force: true });
    if (sc.w) await pg.fill('#su-w', sc.w);
    await pg.click('#su-next'); await wait(pg, 900);
    out.notes.push('Sign-up: ' + Math.round((Date.now() - t0) / 1000) + ' s of clicks');
    if (!(await pg.evaluate(() => { try { return !!JSON.parse(localStorage.getItem('recomp-profile-v1')).profile.routine; } catch (e) { return false; } }))) { prob('No plan saved after Start: ' + (await pg.textContent('#su-status'))); return out; }
    const plan = await pg.evaluate(() => JSON.parse(localStorage.getItem('recomp-profile-v1')).profile.routine.days.map(d => ({ name: d.name, n: d.ex.length })));
    const nd = plan.length; out.notes.push('Plan: ' + plan.map(d => d.name + ' (' + d.n + ')').join(', '));
    const sched = SCHED[Math.min(6, Math.max(2, nd))];
    // ---- 7 days ----
    for (let day = 0; day < 7; day++) {
      await pg.evaluate(d => localStorage.setItem('__simDay', String(d)), day); await pg.reload(); await wait(pg, 700);
      if (errors.length) { prob('Day ' + (day + 1) + ' load: ' + errors.splice(0).join(' | ')); }
      const pop = pg.locator('.badge-pop [data-bp="ok"]'); if (await pop.count()) await pop.click();
      if (day === 1 || day === 5) { const qw = pg.locator('#qw-in'); if (await qw.count() && await qw.isVisible()) { await qw.fill(sc.bu === 'lb' ? '179.5' : '81.6'); await pg.click('#qw-form button[type="submit"]'); await wait(pg, 300); } }
      if (sched.indexOf(day) === -1) continue;
      const dayName = await pg.evaluate(() => (document.querySelector('#day-buttons [aria-pressed="true"] b') || {}).textContent || '');
      const w0 = Date.now(); let sets = 0, guard = 0, lastSig = '', same = 0;
      await pg.click('#start-btn'); await wait(pg, 400);
      // Warm-up: Start each move and let it run (time jumps ahead), or finish it with Next.
      if (await pg.locator('#wu').isVisible()) {
        for (let i = 0; i < 20 && await pg.locator('#wu').isVisible(); i++) { await pg.click('#wu [data-wu="go"]'); await wait(pg, 120); }
        if (await pg.locator('#wu').isVisible()) prob('Day ' + (day + 1) + ': warm-up did not finish');
      }
      // One exercise at a time until the wrap-up.
      while (guard++ < 400) {
        const p2 = pg.locator('.badge-pop [data-bp="ok"]'); if (await p2.count()) { await p2.click(); await wait(pg, 200); continue; }
        if (await pg.locator('#iv').isVisible()) { await pg.evaluate(() => window.__advance(60 * 60 * 1000)); await wait(pg, 500); if (await pg.locator('#iv').isVisible()) await pg.click('#iv [data-iv="finish"]'); await wait(pg, 300); continue; }
        if (await pg.locator('#rest').isVisible()) { const sk = pg.locator('#rest button:has-text("Skip")'); if (await sk.count() && await sk.isVisible()) { await sk.click(); await wait(pg, 150); } }
        if (await pg.locator('[data-fx="finish"]').count()) break;
        const iv = pg.locator('#log-cards .cur [data-ivstart]');
        if (await iv.count() && await iv.isVisible()) { await iv.click(); await wait(pg, 300); continue; }
        const tick = pg.locator('#log-cards .cur [data-done][aria-pressed="false"]').first();
        if (await tick.count()) {
          const sig = await pg.evaluate(() => { const c = document.querySelector('#log-cards .cur'); return c ? (c.querySelector('h3') || {}).textContent + '|' + c.querySelectorAll('[data-done][aria-pressed="true"]').length : ''; });
          if (sig === lastSig && same === 1) {
            // Asked for a weight (no suggestion yet): type one, like a person would, and note it.
            const typed = await pg.evaluate(u => { const c = document.querySelector('#log-cards .cur'); const r = c && c.querySelector('[data-done][aria-pressed="false"]'); if (!r) return null; let row = r.parentElement; while (row && row !== c && !row.querySelector('input')) row = row.parentElement; const ins = row ? [...row.querySelectorAll('input')] : []; const empty = ins.filter(i => !i.value && !i.placeholder.replace(/kg|lb/g, '').trim()); empty.forEach(i => { const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(i, u === 'lb' ? '20' : '10'); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }); return empty.length ? (c.querySelector('h3') || {}).textContent : null; }, sc.bu);
            if (typed) { out.typed = out.typed || new Set(); out.typed.add(typed); }
          }
          if (sig === lastSig) { if (++same > 3) { const info = await pg.evaluate(() => { const c = document.querySelector('#log-cards .cur'); const r = c && c.querySelector('[data-done][aria-pressed="false"]'); const row = r && r.closest('[class*="row"], tr, li, div'); return { name: (c.querySelector('h3') || {}).textContent, row: row ? row.innerText.replace(/\s+/g, ' ').slice(0, 160) : '', inputs: row ? [...row.querySelectorAll('input')].map(i => i.value + '/' + i.placeholder).join(' ') : '', flash: (c.innerText.match(/Enter[^.]*\./) || [''])[0] }; }); prob('Day ' + (day + 1) + ': can’t log a set of ' + info.name + ' · ' + (info.flash || 'no message') + ' · inputs ' + info.inputs); break; } } else { same = 0; lastSig = sig; }
          const row = tick.locator('xpath=ancestor::*[contains(@class,"set-row") or contains(@class,"row")][1]');
          await tick.click(); await wait(pg, 180); sets++;
          const flash = await pg.locator('#log-cards .cur .flash, #log-cards .cur [role="alert"]').allTextContents().catch(() => []);
          if (flash.some(f => /first|Enter/i.test(f))) { prob('Day ' + (day + 1) + ': a set asked for input: ' + flash.join(' ')); break; }
          continue;
        }
        const go = pg.locator('[data-fx="go"]'); if (await go.count()) { await go.click(); await wait(pg, 250); continue; }
        const wrap = pg.locator('[data-fx="wrap"]').first(); if (await wrap.count()) { await wrap.click(); await wait(pg, 300); continue; }
        prob('Day ' + (day + 1) + ' (' + dayName + '): stuck, nothing to tap'); break;
      }
      if (guard >= 400) prob('Day ' + (day + 1) + ': workout loop did not end');
      if (await pg.locator('[data-fx="finish"]').count()) { await pg.click('[data-fx="finish"]'); await wait(pg, 500); }
      const p3 = pg.locator('.badge-pop [data-bp="ok"]'); if (await p3.count()) { await p3.click(); await wait(pg, 200); }
      // Rate it, with energy.
      const dismiss = async () => { for (let k = 0; k < 5; k++) { const b = pg.locator('.badge-pop [data-bp="ok"]'); if (!(await b.count())) return; await b.click(); await wait(pg, 350); } };
      await wait(pg, 600); await dismiss();
      const rate = pg.locator('#log-rate [data-rate="solid"]');
      if (await rate.count()) { await rate.click(); await wait(pg, 150); await dismiss(); for (const e of ['s:fresh', 'm:ok', 'e:tired']) { await dismiss(); const b = pg.locator(`#log-rate [data-en="${e}"]`); if (await b.count()) { await b.click(); await wait(pg, 100); } } }
      else prob('Day ' + (day + 1) + ': no rating card after the workout');
      await wait(pg, 1000);   // let the last save land (see: no save when the app closes)
      out.workouts++; out.sets += sets; out.secs.push(Math.round((Date.now() - w0) / 1000));
      if (errors.length) prob('Day ' + (day + 1) + ' (' + dayName + '): ' + errors.splice(0).join(' | '));
      const saved = await pg.evaluate(() => { const s = JSON.parse(localStorage.getItem('recomp-profile-v1')).sessions; return Object.values(s).filter(x => x.date === new Date().toISOString().slice(0, 10) || true).length; });
      if (!saved) prob('Day ' + (day + 1) + ': nothing saved');
    }
    // ---- After the week ----
    await pg.evaluate(() => localStorage.setItem('__simDay', '7')); await pg.reload(); await wait(pg, 800);
    const pop = pg.locator('.badge-pop [data-bp="ok"]'); if (await pop.count()) await pop.click();
    const sess = await pg.evaluate(() => Object.values(JSON.parse(localStorage.getItem('recomp-profile-v1')).sessions).filter(s => s.ex && Object.keys(s.ex).length));
    if (sess.length !== out.workouts) prob('Saved workouts ' + sess.length + ' vs done ' + out.workouts);
    const unrated = sess.filter(s => !s.rating).length; if (unrated) prob(unrated + ' workouts without a rating saved');
    // Next week's suggestions: open each card and read its suggestion label.
    const nCards = await pg.locator('#log-cards .card[data-card]').count();
    for (let i = 0; i < nCards; i++) { const c = pg.locator('#log-cards .card[data-card]').nth(i); if (!(await c.locator('.sug').count())) { await c.click({ position: { x: 30, y: 20 } }).catch(() => {}); await wait(pg, 150); } }
    const tags = await pg.evaluate(() => [...document.querySelectorAll('#log-cards .card[data-card]')].map(c => { const t = c.querySelector('.sug .chip'); return t ? t.textContent.trim() : ''; }).filter(Boolean));
    out.notes.push('Next week, day 1 tags: ' + ([...new Set(tags)].join(', ') || 'none'));
    await pg.click('#tab-progress'); await wait(pg, 500);
    const prog = await pg.textContent('#view-progress'); if (!/\d/.test(prog)) prob('Progress tab shows no numbers after a week');
    await pg.click('#ptab-ach').catch(() => {}); await wait(pg, 300);
    const got = await pg.evaluate(() => JSON.parse(localStorage.getItem('recomp-badges-seen') || '[]').length);
    out.notes.push('Achievements seen: ' + got);
    await pg.click('#tab-profile'); await wait(pg, 300); await pg.click('#tab-plan'); await wait(pg, 300);
    if (errors.length) prob('After the week: ' + errors.splice(0).join(' | '));
  } catch (e) { prob('Crashed: ' + String(e).split('\n')[0] + ' ' + (String(e).match(/waiting for (.*)/) || [''])[0]); try { await pg.screenshot({ path: '.dev/sim-crash-' + (idx + 1) + '.png' }); } catch (x) {} }
  finally { await ctx.close(); }
  return out;
}

const browser = await chromium.launch({ channel: 'chrome' });
browser.newContext = (orig => async (o) => { const c = await orig.call(browser, o); c.setDefaultTimeout(8000); return c; })(browser.newContext);
const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
const list = SCEN.map((s, i) => [s, i]).filter(([, i]) => !only || only.includes(i + 1));
const results = []; const P = 4;
for (let i = 0; i < list.length; i += P) results.push(...await Promise.all(list.slice(i, i + P).map(([s, k]) => run(browser, s, k))));
await browser.close(); server.close();
let bad = 0;
for (const r of results) {
  console.log('\n' + r.label + ' — ' + r.workouts + ' workouts, ' + r.sets + ' sets ticked, ' + r.secs.join('/') + ' s per workout (test time)');
  r.notes.forEach(n => console.log('   · ' + n));
  if (r.typed && r.typed.size) console.log('   · Had to type a weight (no suggestion) for: ' + [...r.typed].join(', '));
  r.problems.forEach(p => { bad++; console.log('   ✗ ' + p); });
}
fs.writeFileSync('.dev/week-sim.json', JSON.stringify(results.map(r => Object.assign({}, r, { typed: r.typed ? [...r.typed] : [] })), null, 1));
console.log('\n' + results.length + ' scenarios, ' + bad + ' problems');
