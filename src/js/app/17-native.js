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

// ---- Health Connect: bring in weigh-ins from a smart scale or other apps ----
const HC_KEY = 'recomp-health-connect';
const hc = { status: '', busy: false, avail: null };
function hcOn() { try { return localStorage.getItem(HC_KEY) === 'on'; } catch (e) { return false; } }
function hcSet(on) { try { localStorage.setItem(HC_KEY, on ? 'on' : 'off'); } catch (e) {} }
// One Health Connect card (Profile → Your data): weigh-ins from a scale, and heart rate from a watch.
function healthCardHtml() {
  if (!(NA && NA.health)) return '';
  const on = hcOn();
  if (hc.avail === false) return '<div class="card" id="hc-card"><div class="section-h"><h2>Health Connect</h2></div><p class="small muted" style="margin:0">Health Connect isn’t available on this phone. On Android 13 or older, install “Health Connect” from the Play Store, then come back.</p></div>';
  const w = on
    ? '<div class="set-line"><div><b>Weigh-ins: on</b><small>Weight and body fat from your scale or other apps come in when you open the app. Weigh-ins you type are never overwritten.</small></div><button type="button" class="btn sec" data-hc="sync"' + (hc.busy ? ' disabled' : '') + '>' + (hc.busy ? 'Checking…' : 'Check now') + '</button></div>'
      + '<p class="small" style="margin:6px 0 0"><button type="button" class="linklike" data-hc="off">Stop bringing in weigh-ins</button></p>'
    : '<div class="set-line"><div><b>Weigh-ins</b><small>Weight and body fat from a smart scale or another app</small></div><button type="button" class="btn" data-hc="connect"' + (hc.busy ? ' disabled' : '') + '>Connect</button></div>';
  const h = hrOn()
    ? '<div class="set-line"><div><b>Heart rate: on</b><small>After cardio and intervals: your average, highest and minutes in each zone, from your watch or band</small></div><button type="button" class="btn sec" data-hrs="off">Stop</button></div>'
    : '<div class="set-line"><div><b>Heart rate</b><small>From a watch or band, for time in each zone after cardio and HIIT</small></div><button type="button" class="btn" data-hrs="on"' + (hrUi.busy ? ' disabled' : '') + '>Connect</button></div>';
  const st = [hc.status, hrUi.status].filter(Boolean).map(t => '<p class="small muted" role="status" style="margin:0">' + esc(t) + '</p>').join('');
  return '<div class="card stack" id="hc-card"><div class="section-h" style="margin:0"><h2>Health Connect</h2><span class="muted small">Read-only</span></div>' + w + '<hr class="hc-hr">' + h + st
    + '<p class="small" style="margin:0"><button type="button" class="linklike" data-hc="settings">Manage access in Health Connect</button></p></div>';
}
function renderHealth() { const el = $('#health-card'); if (el) el.innerHTML = healthCardHtml(); }
// Adds days that have no weigh-in yet (latest reading of each day); fills in body fat where it's missing.
async function healthSync(manual) {
  if (!(NA && NA.health) || hc.busy || state.readonly || !state.profile) return;
  hc.busy = true; if (manual) { hc.status = ''; renderHealth(); }
  try {
    if (!(await NA.healthCheck())) { hc.status = 'Health Connect access was turned off. Tap Connect to allow it again.'; hcSet(false); return; }
    const since = new Date(Date.now() - 30 * 86400000).toISOString();
    const r = await NA.healthRead(since);
    const day = iso => { const d = new Date(iso); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const latest = (list, ok) => { const m = {}; list.forEach(s => { if (!(s && ok(s.value))) return; const d = day(s.endDate || s.startDate); if (!m[d] || (s.endDate || '') > (m[d].endDate || '')) m[d] = s; }); return m; };
    const W = latest(r.weight || [], v => v >= 30 && v <= 250), B = latest(r.bodyFat || [], v => v >= 3 && v <= 60);
    let added = 0, bfAdded = 0;
    const next = Object.assign({}, state.body);
    Object.keys(Object.assign({}, W, B)).sort().forEach(d => {
      const cur = next[d] ? clone(next[d]) : { date: d };
      let changed = false;
      if (W[d] && !(cur.weight > 0)) { cur.weight = +(+W[d].value).toFixed(3); cur.src = 'health'; added++; changed = true; }
      if (B[d] && !(cur.bf > 0)) { cur.bf = +(+B[d].value).toFixed(1); bfAdded++; changed = true; }
      if (!changed) return;
      cur.updatedAt = new Date().toISOString();
      next[d] = cur;
      save(state.mode === 'remote' ? bodyPath(d) : 'local/body', cur, 0);
    });
    if (added || bfAdded) { state.body = next; renderHeader(); if (bodyShown()) renderBody(); }
    hc.status = added || bfAdded ? 'Brought in ' + (added ? added + ' weigh-in' + (added === 1 ? '' : 's') : '') + (added && bfAdded ? ' and ' : '') + (bfAdded ? bfAdded + ' body-fat reading' + (bfAdded === 1 ? '' : 's') : '') + '.' : (manual ? 'Nothing new in Health Connect.' : '');
  } catch (e) {
    hc.status = 'Couldn’t read Health Connect. Try again in a moment.';
  } finally { hc.busy = false; renderHealth(); }
}
function bindHealth() {
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-hc]'); if (!b) return;
    const a = b.dataset.hc;
    if (a === 'connect') {
      hc.busy = true; renderHealth();
      const av = await NA.healthAvailable(); hc.avail = !!(av && av.available);
      if (!hc.avail) { hc.busy = false; renderHealth(); return; }
      const ok = await NA.healthConnect(); hc.busy = false;
      if (ok) { hcSet(true); hc.status = ''; renderHealth(); healthSync(true); }
      else { hc.status = 'No access given. You can allow weight and body fat for Recomp Log in Health Connect.'; renderHealth(); }
    } else if (a === 'sync') healthSync(true);
    else if (a === 'settings') NA.healthSettings();
    else if (a === 'off') { hcSet(false); hc.status = 'Stopped. Weigh-ins already brought in stay. To remove the access fully, use Manage in Health Connect.'; renderHealth(); }
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && hcOn() && state.profile) healthSync(false); });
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
