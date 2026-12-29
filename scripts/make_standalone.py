"""One-time conversion: the claude.ai artifact (v18) -> src/index.html for the Android app.
Each replacement must match exactly once, so a changed source fails loudly instead of silently."""
import sys, pathlib

src = pathlib.Path(sys.argv[1]).read_text(encoding='utf-8')
out = pathlib.Path(sys.argv[2])

def rep(old, new, count=1):
    global src
    n = src.count(old)
    if n != count:
        sys.exit('expected %d match(es), found %d for:\n%s' % (count, n, old[:200]))
    src = src.replace(old, new)

# --- head: bundled fonts (works offline, no Google Fonts request), app title, native bridge ---
rep('''<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600&display=swap" rel="stylesheet">''',
'''<link rel="stylesheet" href="fonts/fonts.css">
<script src="capacitor.js"></script>
<script src="native.js"></script>''')
rep('<title>Recomp Training Log</title>', '<title>Recomp Log</title>')
rep('<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="theme-color" content="#1f56c3">')

# --- css: no "this browser only" pill in the app; small helpers ---
rep('</style>', '''/* standalone app */
.standalone #sync-pill:not(.err) { display: none; }
.linkbtn { color: var(--accent); text-decoration: underline; cursor: pointer; font-weight: 600; }
.filebtn { position: relative; display: inline-flex; align-items: center; }
.filebtn input { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.app-ok { color: var(--good); font-weight: 600; }
.app-warn { color: var(--warn); font-weight: 600; }
</style>''')

# --- state for the app helpers ---
rep("const ui = { active: {}, expanded: {}, editEx: null, openDays: {}, goalOpen: false, swapNotes: {}, focusName: false, barOpen: {} };",
    "const ui = { active: {}, expanded: {}, editEx: null, openDays: {}, goalOpen: false, swapNotes: {}, focusName: false, barOpen: {}, appOpen: false, flash: '' };")

APP_JS = r'''
// ---------- standalone app (Android): on-device log, backups, lock-screen timer ----------
const NA = window.NativeApp || null;
const STANDALONE = !!(NA && NA.standalone);
const APP_VERSION = '1.0.0';
const BACKUP_KEY = 'recomp-last-backup';
function backupData() {
  return { app: 'recomp-log', format: 1, exportedAt: new Date().toISOString(), profile: state.profile, sessions: state.sessions, body: state.body };
}
function readBackup(o) {
  const bad = new Error('This file isn’t a Recomp Log backup.');
  if (!o || typeof o !== 'object' || o.app !== 'recomp-log') throw bad;
  if (!o.profile || typeof o.profile !== 'object' || !o.profile.routine || !Array.isArray(o.profile.routine.days)) throw bad;
  if (o.format > 1) throw new Error('This backup was made by a newer version of the app. Update the app, then try again.');
  const sessions = o.sessions && typeof o.sessions === 'object' ? o.sessions : {};
  const body = o.body && typeof o.body === 'object' ? o.body : {};
  return { profile: o.profile, sessions: sessions, body: body, at: o.exportedAt || null };
}
function countLogged(sessions) { return Object.keys(sessions || {}).filter(k => hasLogged(sessions[k])).length; }
function flashNotice(msg) {
  ui.flash = msg; renderNotice();
  clearTimeout(flashNotice.t); flashNotice.t = setTimeout(() => { ui.flash = ''; renderNotice(); }, 8000);
}
async function saveBackup(btn) {
  const text = JSON.stringify(backupData());
  const name = 'recomp-log-backup-' + todayIso() + '.json';
  const old = btn.textContent; btn.disabled = true; btn.textContent = 'Preparing…';
  try {
    if (NA && NA.native) await NA.shareFile(name, text);
    else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name;
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    }
    try { localStorage.setItem(BACKUP_KEY, todayIso()); } catch (e) {}
  } catch (e) {
    // Closing the share sheet without picking anything also lands here; that's fine.
    if (!/cancel/i.test(String(e && e.message))) flashNotice('The backup couldn’t be saved. Try again.');
  } finally { btn.disabled = false; btn.textContent = old; if (state.view === 'plan') renderPlan(); }
}
function restoreFrom(file) {
  const r = new FileReader();
  r.onerror = () => flashNotice('That file couldn’t be read.');
  r.onload = () => {
    let b;
    try { b = readBackup(JSON.parse(String(r.result))); }
    catch (e) { flashNotice(e instanceof SyntaxError ? 'This file isn’t a Recomp Log backup.' : e.message); return; }
    const nNew = countLogged(b.sessions), wNew = Object.keys(b.body).length;
    const nOld = countLogged(state.sessions), wOld = Object.keys(state.body || {}).length;
    if ((nOld || wOld || state.profile) && !window.confirm('Replace the log on this phone (' + nOld + ' workouts, ' + wOld + ' weigh-ins) with this backup (' + nNew + ' workouts, ' + wNew + ' weigh-ins)?')) return;
    pending.clear(); timers.forEach(t => clearTimeout(t)); timers.clear();
    state.profile = b.profile; state.sessions = b.sessions; state.body = b.body;
    state.dayManual = false; logSig = '';
    try { lsWrite(); } catch (e) { flashNotice('There isn’t enough space on this phone to restore that backup.'); return; }
    applyRole(); render(); go('log');
    flashNotice('Restored ' + nNew + ' workout' + (nNew === 1 ? '' : 's') + ' and ' + wNew + ' weigh-in' + (wNew === 1 ? '' : 's') + '.');
  };
  r.readAsText(file);
}
function lastBackupText() {
  let d = null; try { d = localStorage.getItem(BACKUP_KEY); } catch (e) {}
  return d ? 'Last backup ' + fmtDate(d) : 'No backup yet';
}
function appCard() {
  if (!STANDALONE) return '';
  return '<details class="card acc" data-acc="app"' + (ui.appOpen ? ' open' : '') + '><summary><span><b>Backup' + (NA.native ? ' and rest alerts' : '') + '</b><small>' + esc(lastBackupText()) + '</small></span></summary><div class="stack" style="margin-top:12px">'
    + '<p class="small" style="margin:0">Your log is saved on this phone only. Save a backup now and then (to Google Drive, email or Files) so you can move it to a new phone or get it back if the app is removed.</p>'
    + '<div class="selrow"><button type="button" class="btn" data-app="backup">Save a backup</button>'
    + '<label class="btn alt filebtn">Restore a backup<input type="file" accept=".json,application/json" data-app="restore"></label></div>'
    + (NA.native ? '<p class="small" style="margin:0">Rest alerts: <span id="alert-status" class="muted">checking…</span></p><div id="alert-fix"></div>' : '')
    + '<p class="muted small" style="margin:0"><a href="privacy.html">Privacy policy</a> · Version ' + APP_VERSION + '</p>'
    + '</div></details>';
}
async function updateAlertStatus() {
  const el = $('#alert-status'); if (!el || !NA || !NA.native) return;
  const st = await NA.alertStatus(); if (!st) return;
  const fix = $('#alert-fix');
  if (!st.notify) { el.innerHTML = '<span class="app-warn">Off.</span> The countdown won’t show on your lock screen.'; fix.innerHTML = '<button type="button" class="btn alt" data-app="alerts">Turn on rest alerts</button>'; }
  else if (!st.exact) { el.innerHTML = '<span class="app-ok">On.</span> With the screen off, the “rest done” alert can arrive a little late.'; fix.innerHTML = '<button type="button" class="btn alt" data-app="alerts">Make it arrive on time</button>'; }
  else { el.innerHTML = '<span class="app-ok">On, right on time.</span> The countdown shows on your lock screen.'; fix.innerHTML = ''; }
}
function bindApp() {
  if (!STANDALONE) return;
  document.addEventListener('change', e => {
    const t = e.target;
    if (t && t.dataset && t.dataset.app === 'restore' && t.files && t.files[0]) { restoreFrom(t.files[0]); t.value = ''; }
  });
  document.addEventListener('click', async e => {
    const b = e.target.closest('button[data-app]'); if (!b) return;
    if (b.dataset.app === 'backup') saveBackup(b);
    else if (b.dataset.app === 'alerts') { await NA.fixAlerts(); setTimeout(updateAlertStatus, 600); }
  });
  $('#plan-root').addEventListener('toggle', e => {
    if (e.target.dataset && e.target.dataset.acc === 'app') { ui.appOpen = e.target.open; if (e.target.open) updateAlertStatus(); }
  }, true);
  // Back from the system settings screen: refresh what the card says.
  document.addEventListener('visibilitychange', () => { if (!document.hidden && state.view === 'plan') updateAlertStatus(); });
}
function nativeRest() { if (NA && NA.native && timer.end > Date.now()) NA.restStart(timer.end, timer.next || ''); }
function nativeRestStop() { if (NA && NA.native) NA.restStop(); }
'''
rep("let logSig = '', logStale = false, loadTimer = null;\n", "let logSig = '', logStale = false, loadTimer = null;\n" + APP_JS)

# --- boot: the app always runs on-device as a regular (non-owner) user ---
rep("  restoreTimer();\n  const c = window.claude;\n",
    "  restoreTimer();\n  if (STANDALONE) { startLocal('member'); return; }\n  const c = window.claude;\n")

# --- notice: no claude.ai banners in the app, only our own short messages ---
rep("function renderNotice() {\n  const el = $('#notice');\n",
    "function renderNotice() {\n  const el = $('#notice');\n  if (STANDALONE) { el.innerHTML = ui.flash ? '<div class=\"banner\" role=\"status\">' + esc(ui.flash) + '</div>' : ''; return; }\n")

# --- setup screen ---
rep("+ '<p style=\"margin:0 0 14px\">This page is shared, but what you log here is private to you. The person who shared it can’t see your entries.</p>'",
    "+ (STANDALONE ? '<p style=\"margin:0 0 8px\">Pick a goal and a starting routine. The log then suggests the weight and reps for every set, based on what you did last time.</p>'"
    " + '<p class=\"small muted\" style=\"margin:0 0 14px\">Everything stays on this phone. Moving from another phone? <label class=\"linkbtn filebtn\">Restore a backup<input type=\"file\" accept=\".json,application/json\" data-app=\"restore\"></label></p>'"
    " : '<p style=\"margin:0 0 14px\">This page is shared, but what you log here is private to you. The person who shared it can’t see your entries.</p>')")

# --- shell binding ---
rep("  bindTimer(); bindLightDay(); bindRate();\n", "  bindTimer(); bindLightDay(); bindRate(); bindApp();\n")

# --- plan tab: backup card above "How the suggestions work" ---
rep("    + '<p class=\"muted small\">Swapping or removing an exercise keeps its history under Progress.</p>'\n",
    "    + '<p class=\"muted small\">Swapping or removing an exercise keeps its history under Progress.</p>'\n    + appCard()\n")
rep("  if (ui.focusName) { const el = root.querySelector('.ex-edit [data-rf=\"name\"]'); if (el) el.focus(); ui.focusName = false; }\n}",
    "  if (ui.focusName) { const el = root.querySelector('.ex-edit [data-rf=\"name\"]'); if (el) el.focus(); ui.focusName = false; }\n  if (ui.appOpen) updateAlertStatus();\n}")

# --- rest timer -> lock screen ---
rep("  persistTimer(); armSound(); tick();\n}", "  persistTimer(); armSound(); tick(); nativeRest();\n}")
rep("  timer.doneShown = false; persistTimer(); scheduleBeep(); tick();\n}", "  timer.doneShown = false; persistTimer(); scheduleBeep(); tick(); nativeRest();\n}")
rep("function hideTimer() {\n  clearTimeout(timer.t); timer.end = 0; stopBeep(); persistTimer();\n",
    "function hideTimer() {\n  clearTimeout(timer.t); timer.end = 0; stopBeep(); persistTimer(); nativeRestStop();\n")
rep("function showFinished() {\n  clearTimeout(timer.t); stopBeep(); timer.end = 0; persistTimer();\n",
    "function showFinished() {\n  clearTimeout(timer.t); stopBeep(); timer.end = 0; persistTimer(); nativeRestStop();\n")
rep("timer.doneShown = t.end <= Date.now(); tick(); }", "timer.doneShown = t.end <= Date.now(); tick(); nativeRest(); }")

out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(src, encoding='utf-8')
print('ok', len(src))
