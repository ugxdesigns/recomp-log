// ---------- standalone app (Android): on-device log, backups, lock-screen timer ----------
const NA = window.NativeApp || null;
const STANDALONE = !!(NA && NA.standalone);
const APP_VERSION = '1.0.0';
const APP_BUILD = '';
const CONTACT_EMAIL = ''; // filled in from app.config.json (contactEmail) by scripts/build.mjs
const BACKUP_KEY = 'recomp-last-backup';
function backupData() {
  return { app: 'fortilean', format: 1, exportedAt: new Date().toISOString(), profile: state.profile, sessions: state.sessions, body: state.body };
}
function readBackup(o) {
  const bad = new Error('This file isn’t a Fortilean backup.');
  if (!o || typeof o !== 'object' || (o.app !== 'fortilean' && o.app !== 'recomp-log')) throw bad;   // backups from before the rename still load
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
  const name = 'fortilean-backup-' + todayIso() + '.json';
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
  } finally { btn.disabled = false; btn.textContent = old; if (state.view === 'profile') renderProfile(); }
}
function restoreFrom(file) {
  const r = new FileReader();
  r.onerror = () => flashNotice('That file couldn’t be read.');
  r.onload = () => {
    let b;
    try { b = readBackup(JSON.parse(String(r.result))); }
    catch (e) { flashNotice(e instanceof SyntaxError ? 'This file isn’t a Fortilean backup.' : e.message); return; }
    const nNew = countLogged(b.sessions), wNew = Object.keys(b.body).length;
    const nOld = countLogged(state.sessions), wOld = Object.keys(state.body || {}).length;
    if ((nOld || wOld || state.profile) && !window.confirm('Replace the log on this phone (' + nOld + ' workouts, ' + wOld + ' weigh-ins) with this backup (' + nNew + ' workouts, ' + wNew + ' weigh-ins)?')) return;
    pending.clear(); timers.forEach(t => clearTimeout(t)); timers.clear();
    const oldS = Object.keys(state.sessions || {}), oldB = Object.keys(state.body || {});
    state.profile = b.profile; state.sessions = b.sessions; state.body = b.body;
    state.dayManual = false; logSig = '';
    if (signedIn()) {
      const jobs = [[base(), b.profile]];
      Object.keys(b.sessions).forEach(k => jobs.push([sessPath(k), b.sessions[k]]));
      Object.keys(b.body).forEach(k => jobs.push([bodyPath(k), b.body[k]]));
      oldS.filter(k => !b.sessions[k]).forEach(k => jobs.push([sessPath(k), null]));
      oldB.filter(k => !b.body[k]).forEach(k => jobs.push([bodyPath(k), null]));
      (async () => { try { for (const j of jobs) await writeDoc(j[0], j[1]); } catch (e) { flashNotice('Part of the backup didn’t reach your account yet. It will retry when you’re online.'); } })();
    } else {
      try { lsWrite(); } catch (e) { flashNotice('There isn’t enough space on this phone to restore that backup.'); return; }
    }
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
  const acctLine = signedIn() ? 'Signed in as ' + (state.user.email || state.user.name) : lastBackupText();
  return '<details class="card acc" data-acc="app"' + (ui.appOpen ? ' open' : '') + '><summary><span><b>' + (cloudOn() ? 'Account and backup' : 'Backup') + '</b><small>' + esc(acctLine) + '</small></span></summary><div class="stack" style="margin-top:12px">'
    + accountHtml()
    + '<p class="small" style="margin:0">' + (signedIn() ? 'Your log is saved to your account. You can also save a copy as a file (to Google Drive, email or Files).' : 'Your log is saved on this phone only. Save a backup now and then (to Google Drive, email or Files) so you can move it to a new phone or get it back if the app is removed.') + '</p>'
    + '<div class="selrow"><button type="button" class="btn" data-app="backup">Save a backup</button>'
    + '<label class="btn alt filebtn">Restore a backup<input type="file" accept=".json,application/json" data-app="restore"></label></div>'
    + '</div></details>';
}
function versionText() { return 'Version ' + APP_VERSION + (APP_BUILD ? ' (build ' + APP_BUILD + ')' : ''); }
// Help: feedback and troubleshooting (rest alerts, lock-screen test, version).
function phoneText() {
  const m = /Android ([\d.]+);\s*([^;)]+)/.exec(navigator.userAgent || '');
  return m ? m[2].replace(/ Build\/.*$/, '').trim() + ', Android ' + m[1] : 'unknown';
}
function feedbackHref() {
  const body = '\n\n\n---\nPlease keep this so we can help:\nFortilean ' + versionText() + '\nPhone: ' + phoneText() + '\nSigned in: ' + (signedIn() ? 'yes' : 'no');
  return 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent('Fortilean feedback (' + APP_VERSION + ')') + '&body=' + encodeURIComponent(body);
}
// Send feedback as one row of the Help list (opens the email app).
function feedbackRow() {
  if (!CONTACT_EMAIL) return '';
  return '<a class="srow" href="' + esc(feedbackHref()) + '" data-feedback><span class="sr-t"><b>Send feedback</b><small>Found a bug or have an idea? Your version and phone are filled in.</small></span><span class="sr-v">Email</span>' + CHEV + '</a>';
}
function troubleCardHtml() {
  return '<details class="card acc" data-acc="help"' + (ui.helpOpen ? ' open' : '') + '><summary><span><b>Troubleshooting</b><small>Rest alerts, lock-screen timer test, app version</small></span></summary><div class="stack" style="margin-top:12px">'
    + (NA && NA.native ? '<p class="small" style="margin:0">Rest alerts: <span id="alert-status" class="muted">checking…</span></p><div id="alert-fix"></div>' : '')
    + crashToggleHtml()
    + '<p class="muted small" style="margin:0"><a href="privacy.html">Privacy policy</a> · <span data-version>' + versionText() + '</span></p>'
    + '</div></details>';
}
async function updateAlertStatus() {
  const el = $('#alert-status'); if (!el || !NA || !NA.native) return;
  const st = await NA.alertStatus(); if (!st) return;
  const fix = $('#alert-fix');
  if (!st.notify) { el.innerHTML = '<span class="app-warn">Off.</span> The countdown won’t show on your lock screen.'; fix.innerHTML = '<button type="button" class="btn alt" data-app="alerts">Turn on rest alerts</button>'; }
  else if (!st.exact) { el.innerHTML = '<span class="app-ok">On.</span> With the screen off, the “rest done” alert can arrive a little late.'; fix.innerHTML = '<button type="button" class="btn alt" data-app="alerts">Make it arrive on time</button>'; }
  else { el.innerHTML = '<span class="app-ok">On, right on time.</span> The countdown shows on your lock screen.'; fix.innerHTML = ''; }
  if (st.notify) fix.innerHTML += '<button type="button" class="btn ghost" data-app="testrest" style="margin-top:6px">Test lock-screen timer (15 s)</button>';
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
    else if (b.dataset.app === 'testrest') {
      timer.exId = null; timer.total = 15; timer.end = Date.now() + 15000; timer.next = 'This is a test. Lock your phone now.'; timer.doneShown = false;
      persistTimer(); armSound(); tick(); NA.countdown = ''; nativeRest();
      setTimeout(() => {
        const r = NA.countdown, msg = r === 'shown' ? 'Countdown sent to the lock screen. Lock your phone now.'
          : r === 'not-allowed' ? 'Android blocked the countdown. Check Settings → Notifications → Fortilean → Rest countdown.'
          : r === 'unavailable' ? 'The lock-screen timer isn’t available in this version.'
          : 'Countdown not sent (' + (r || 'no answer') + '). Send this message to support.';
        flashNotice(msg);
      }, 1200);
    }
  });
  $('#profile-root').addEventListener('toggle', e => {
    if (e.target.dataset && e.target.dataset.acc === 'app') ui.appOpen = e.target.open;
    if (e.target.dataset && e.target.dataset.acc === 'badges') ui.badgesOpen = e.target.open;
    if (e.target.dataset && e.target.dataset.acc === 'help') { ui.helpOpen = e.target.open; if (e.target.open) updateAlertStatus(); }
  }, true);
  // Back from the system settings screen: refresh what the card says.
  document.addEventListener('visibilitychange', () => { if (!document.hidden && state.view === 'profile') updateAlertStatus(); });
}
