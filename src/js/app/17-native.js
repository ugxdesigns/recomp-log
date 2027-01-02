// ---------- Android extras: crash reports, Health Connect weigh-ins, home-screen widget ----------

// ---- Crash reports (on by default, can be turned off in Profile → Troubleshooting) ----
const CRASH_KEY = 'recomp-crash-reports';
function crashOn() { try { return localStorage.getItem(CRASH_KEY) !== 'off'; } catch (e) { return true; } }
function setCrashOn(on) {
  try { localStorage.setItem(CRASH_KEY, on ? 'on' : 'off'); } catch (e) {}
  if (NA && NA.setCrashReports) NA.setCrashReports(on);
}
function crashToggleHtml() {
  if (!(NA && NA.crashReports)) return '';
  return '<label class="rem-top"><span><b>Send crash reports</b><small>If the app breaks, it sends what went wrong (app version, phone model, the error). Never your workouts or weigh-ins.</small></span><input type="checkbox" class="switch" data-crash' + (crashOn() ? ' checked' : '') + ' aria-label="Send crash reports"></label>';
}
function initCrash() {
  if (!(NA && NA.crashReports)) return;
  NA.setCrashReports(crashOn());
  let sent = 0;
  const report = (msg, where) => {
    if (!crashOn() || sent >= 5) return;  // a few per session is plenty
    sent++;
    NA.recordError(msg, { where: where || '', version: APP_VERSION + (APP_BUILD ? ' (' + APP_BUILD + ')' : ''), view: state.view || '' });
  };
  window.addEventListener('error', e => report((e.message || 'Error') + (e.error && e.error.stack ? ' | ' + String(e.error.stack).split('\n').slice(0, 4).join(' / ') : ''), (e.filename || '').split('/').pop() + ':' + (e.lineno || 0)));
  window.addEventListener('unhandledrejection', e => { const r = e.reason; report('Unhandled: ' + ((r && (r.message || r.code)) || String(r)) + (r && r.stack ? ' | ' + String(r.stack).split('\n').slice(0, 4).join(' / ') : ''), 'promise'); });
}

// ---- Health Connect (1.8.0): one connection for weigh-ins, steps, recovery, heart rate and workouts ----
const HC_KEY = 'recomp-health-connect', HC_GRANTED = 'recomp-hc-granted', HC_CACHE = 'recomp-health-v1', HC_SAVE = 'recomp-hc-save';
const hc = { status: '', busy: false, avail: null };
const HC_LABELS = { weight: 'Weigh-ins', steps: 'Steps', sleep: 'Sleep', restingHeartRate: 'Resting heart rate', heartRateVariability: 'HRV', heartRate: 'Heart rate', workouts: 'Other workouts', saveWorkouts: 'Saving workouts' };
function hcGranted() { const g = lsGet(HC_GRANTED); if (Array.isArray(g)) return g; try { if (localStorage.getItem(HC_KEY) === 'on') return ['weight', 'bodyFat'].concat(localStorage.getItem('recomp-health-hr') === '1' ? ['heartRate'] : []); } catch (e) {} return []; }
function hcSetGranted(list) { try { localStorage.setItem(HC_GRANTED, JSON.stringify(list || [])); localStorage.setItem(HC_KEY, list && list.length ? 'on' : 'off'); } catch (e) {} }
function hcOn() { return hcGranted().length > 0; }
function hcHas(name) { return hcGranted().indexOf(name) !== -1; }
function hcSaveOn() { try { return localStorage.getItem(HC_SAVE) !== 'off'; } catch (e) { return true; } }
// Daily summaries kept on the phone: { steps: {date: n}, sleep: {date: min}, rhr: {date: bpm}, hrv: {date: ms}, out: {id: workout}, at }.
function hcData() { return lsGet(HC_CACHE) || { steps: {}, sleep: {}, rhr: {}, hrv: {}, out: {} }; }
function hcStore(d) { d.at = new Date().toISOString(); try { localStorage.setItem(HC_CACHE, JSON.stringify(d)); } catch (e) {} }
function localDay(iso) { const d = new Date(iso); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function stepGoal() { const g = +settings().stepGoal; return g >= 1000 ? g : 8000; }

// One card (Profile → Connections): Connect, or what's on and Manage.
function healthCardHtml() {
  if (!(NA && NA.health)) return '';
  if (hc.avail === false) return '<div class="card" id="hc-card"><b>Health Connect</b><p class="small muted" style="margin:4px 0 0">Health Connect isn’t available on this phone. On Android 13 or older, install “Health Connect” from the Play Store, then come back.</p></div>';
  const st = hc.status ? '<p class="small muted" role="status" style="margin:0">' + esc(hc.status) + '</p>' : '';
  if (!hcOn()) return '<div class="card stack" id="hc-card"><div class="set-line"><div><b>Health Connect</b><small>Weigh-ins from your scale, steps, a recovery check from your sleep and heart rate, and your workouts saved for other apps</small></div><button type="button" class="btn" data-hc="connect"' + (hc.busy ? ' disabled' : '') + '>' + (hc.busy ? 'Opening…' : 'Connect') + '</button></div>' + st + '</div>';
  const g = hcGranted(), keys = ['weight', 'steps', 'sleep', 'heartRate', 'workouts', 'saveWorkouts'];
  const chips = keys.map(k => { const on = k === 'sleep' ? (hcHas('sleep') || hcHas('restingHeartRate') || hcHas('heartRateVariability')) : g.indexOf(k) !== -1; return '<span class="hc-chip' + (on ? ' on' : '') + '">' + (on ? '✓ ' : '') + (k === 'sleep' ? 'Recovery' : HC_LABELS[k]) + '</span>'; }).join('');
  const missing = keys.some(k => g.indexOf(k) === -1 && !(k === 'sleep' && (hcHas('restingHeartRate') || hcHas('heartRateVariability'))));
  const save = hcHas('saveWorkouts') ? '<label class="srow"><span class="sr-t"><b>Save my workouts</b><small>So Samsung Health, Fit and others see them</small></span><input type="checkbox" class="switch" data-hcsave' + (hcSaveOn() ? ' checked' : '') + ' aria-label="Save my workouts to Health Connect"></label>' : '';
  const goal = hcHas('steps') ? '<div class="srow"><span class="sr-t"><b>Daily step goal</b><small>Shown under Progress → Body</small></span><div class="stepper"><button type="button" class="btn ghost sm" data-stepgoal="-1000" aria-label="Lower the step goal">−</button><b class="num">' + stepGoal().toLocaleString() + '</b><button type="button" class="btn ghost sm" data-stepgoal="1000" aria-label="Raise the step goal">+</button></div></div>' : '';
  return '<div class="card stack" id="hc-card"><div class="set-line"><div><b>Health Connect</b><small>Connected' + (hcData().at ? ' · checked ' + timeAgo(hcData().at) : '') + '</small></div><button type="button" class="btn sec" data-hc="sync"' + (hc.busy ? ' disabled' : '') + '>' + (hc.busy ? 'Checking…' : 'Check now') + '</button></div>'
    + '<div class="hc-chips">' + chips + '</div>' + (goal || save ? '<div class="hc-set">' + goal + save + '</div>' : '') + st
    + '<p class="small" style="margin:0"><button type="button" class="linklike" data-hc="settings">' + (missing ? 'Turn on more in Health Connect' : 'Manage in Health Connect') + '</button></p></div>';
}
function timeAgo(iso) { const m = Math.round((Date.now() - Date.parse(iso)) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; }
function renderHealth() { const el = $('#health-card'); if (el) el.innerHTML = healthCardHtml(); }

// Connect: Health Connect's own screen, once, for everything. Returns true if anything was allowed.
async function hcConnect() {
  if (!(NA && NA.health)) return false;
  hc.busy = true; hc.status = ''; renderHealth();
  const av = await NA.healthAvailable(); hc.avail = !!(av && av.available);
  if (!hc.avail) { hc.busy = false; renderHealth(); return false; }
  const r = await NA.healthConnectAll(); hc.busy = false;
  const g = (r && r.granted) || []; hcSetGranted(g);
  hc.status = g.length ? '' : 'Nothing was allowed. You can turn things on for Recomp Log in Health Connect any time.';
  renderHealth(); if (g.length) healthSync(true);
  return g.length > 0;
}

// Brings in what's allowed: weigh-ins (never over ones you typed), daily steps, sleep, resting HR, HRV, other apps' workouts.
async function healthSync(manual) {
  if (!(NA && NA.health) || hc.busy || state.readonly || !state.profile || !hcOn()) return;
  hc.busy = true; if (manual) { hc.status = ''; renderHealth(); }
  try {
    const stt = await NA.healthStatus();
    if (stt && stt.available === false) { hc.avail = false; return; }
    const g = (stt && stt.granted) || []; hcSetGranted(g);
    if (!g.length) { hc.status = 'Health Connect access was turned off. Tap Connect to allow it again.'; return; }
    const since = d => new Date(Date.now() - d * 86400000).toISOString();
    const has = k => g.indexOf(k) !== -1, none = Promise.resolve([]);
    const [wt, bf, steps, sleep, rhr, hrv, outs] = await Promise.all([
      has('weight') ? NA.healthSamples('weight', since(30)) : none, has('bodyFat') ? NA.healthSamples('bodyFat', since(30)) : none,
      has('steps') ? NA.healthDaily('steps', since(30)) : none, has('sleep') ? NA.healthSamples('sleep', since(14)) : none,
      has('restingHeartRate') ? NA.healthSamples('restingHeartRate', since(30)) : none, has('heartRateVariability') ? NA.healthSamples('heartRateVariability', since(30)) : none,
      has('workouts') ? NA.healthWorkouts(since(30)) : none]);
    // Weigh-ins: the latest reading of each day fills a day with no weigh-in yet.
    const latest = (list, ok) => { const m = {}; list.forEach(x => { if (!(x && ok(x.value))) return; const d = localDay(x.end || x.start); if (!m[d] || (x.end || '') > (m[d].end || '')) m[d] = x; }); return m; };
    const W = latest(wt, v => v >= 30 && v <= 250), B = latest(bf, v => v >= 3 && v <= 60);
    let added = 0, bfAdded = 0; const next = Object.assign({}, state.body);
    Object.keys(Object.assign({}, W, B)).sort().forEach(d => {
      const cur = next[d] ? clone(next[d]) : { date: d }; let changed = false;
      if (W[d] && !(cur.weight > 0)) { cur.weight = +(+W[d].value).toFixed(3); cur.src = 'health'; added++; changed = true; }
      if (B[d] && !(cur.bf > 0)) { cur.bf = +(+B[d].value).toFixed(1); bfAdded++; changed = true; }
      if (!changed) return;
      cur.updatedAt = new Date().toISOString(); next[d] = cur;
      save(state.mode === 'remote' ? bodyPath(d) : 'local/body', cur, 0);
    });
    if (added || bfAdded) { state.body = next; renderHeader(); if (bodyShown()) renderBody(); }
    // Daily summaries.
    const D = hcData();
    steps.forEach(x => { const d = localDay(x.start); if (x.value >= 0) D.steps[d] = Math.round(x.value); });
    // Sleep: minutes asleep per night, filed under the morning you woke up.
    const sl = {}; sleep.forEach(x => { const d = localDay(x.end || x.start); let m = x.value; if (x.stages && x.stages.length) { const asleep = x.stages.filter(st => !/awake|out|inbed/i.test(String(st.stage || st.type || ''))).reduce((a, st) => a + (+st.durationMinutes || 0), 0); if (asleep > 0) m = asleep; } if (m > 0) sl[d] = (sl[d] || 0) + m; });
    Object.assign(D.sleep, Object.keys(sl).reduce((o, d) => { o[d] = Math.round(sl[d]); return o; }, {}));
    const avgBy = (list, lo, hi) => { const m = {}; list.forEach(x => { if (!(x.value >= lo && x.value <= hi)) return; const d = localDay(x.end || x.start); (m[d] = m[d] || []).push(x.value); }); return Object.keys(m).reduce((o, d) => { o[d] = Math.round(m[d].reduce((a, b) => a + b, 0) / m[d].length); return o; }, {}); };
    Object.assign(D.rhr, avgBy(rhr, 30, 120)); Object.assign(D.hrv, avgBy(hrv, 5, 250));
    outs.forEach(w => { if (w.mins >= 5) D.out[w.id] = w; });
    // Keep about 13 months of summaries on the phone.
    const cut = localDay(new Date(Date.now() - 400 * 86400000).toISOString());
    ['steps', 'sleep', 'rhr', 'hrv'].forEach(k => Object.keys(D[k]).forEach(d => { if (d < cut) delete D[k][d]; }));
    Object.keys(D.out).forEach(id => { if (localDay(D.out[id].start) < cut) delete D.out[id]; });
    hcStore(D);
    hc.status = added || bfAdded ? 'Brought in ' + (added ? added + ' weigh-in' + (added === 1 ? '' : 's') : '') + (added && bfAdded ? ' and ' : '') + (bfAdded ? bfAdded + ' body-fat reading' + (bfAdded === 1 ? '' : 's') : '') + '.' : (manual ? 'Up to date.' : '');
    logSig = ''; if (state.view === 'log') renderLog(true);
    if (typeof renderProgress === 'function' && state.view === 'progress') renderProgress();
  } catch (e) {
    hc.status = 'Couldn’t read Health Connect. Try again in a moment.';
  } finally { hc.busy = false; renderHealth(); }
}

// A finished, rated workout goes to Health Connect (one record per workout; saving again updates it).
function hcSaveWorkout(key, sess) {
  if (!(NA && NA.healthSaveWorkout) || !hcHas('saveWorkouts') || !hcSaveOn() || !sess || !sess.startAt) return;
  const st = Date.parse(sess.startAt), en = Date.parse(sess.endAt || sess.updatedAt);
  if (!(en > st)) return;
  const dp = dayPlan(sess.day) || {}, exs = (dp.ex || []).filter(e => sess.ex && sess.ex[e.id] && (sess.ex[e.id].sets || []).some(x => x && x.done));
  const kind = exs.length && exs.every(e => e.load === 'hiit') ? 'hiit' : exs.length && exs.every(e => e.load === 'cardio' || e.load === 'hiit') ? 'cardio' : 'strength';
  NA.healthSaveWorkout({ id: 'recomp-' + key, start: st, end: Math.max(en, st + 60000), title: 'Recomp Log · ' + (dp.name || 'Workout'), kind: kind });
}

function bindHealth() {
  document.addEventListener('change', e => { if (e.target.matches && e.target.matches('[data-hcsave]')) { try { localStorage.setItem(HC_SAVE, e.target.checked ? 'on' : 'off'); } catch (er) {} } });
  document.addEventListener('click', async e => {
    const sg = e.target.closest('[data-stepgoal]'); if (sg) { const v = Math.max(2000, Math.min(30000, stepGoal() + +sg.dataset.stepgoal)); updateSettings(st => { st.stepGoal = v; }); renderHealth(); logSig = ''; return; }
    const b = e.target.closest('[data-hc]'); if (!b) return;
    const a = b.dataset.hc;
    if (a === 'connect') hcConnect();
    else if (a === 'sync') healthSync(true);
    else if (a === 'settings') NA.healthSettings();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && hcOn() && state.profile) healthSync(false); });
  // And once when the app opens, as soon as the profile is loaded.
  const t0 = setInterval(() => { if (state.profile) { clearInterval(t0); if (hcOn()) healthSync(false); } }, 1500);
}

// ---- Home-screen widget ----
let widgetSig = '';
function updateWidget(info) {
  if (!(NA && NA.native && NA.setWidget) || !state.profile) return;
  const dp = dayPlan(state.day); if (!dp) return;
  const goal = weeklyGoal(), sk = weekStreak();
  const done = info && info.total > 0 && info.n >= info.total;
  const d = {
    eyebrow: (done ? 'Done today' : state.date === todayIso() ? 'Up next' : 'Workout') + ' · Recomp Log',
    title: dp.name || 'Workout',
    sub: (dp.focus ? dp.focus + ' · ' : '') + (dp.ex || []).length + ' exercises',
    week: 'This week ' + ((info && info.nDone) || 0) + '/' + goal,
    streak: sk.weeks >= 2 ? sk.weeks + '-week streak' : '',
    action: done ? 'Review' : info && info.any ? 'Resume' : 'Start',
  };
  const sig = JSON.stringify(d); if (sig === widgetSig) return; widgetSig = sig;
  NA.setWidget(d);
}
