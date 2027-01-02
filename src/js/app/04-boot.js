// ---------- boot ----------
async function init() {
  $('#b-date').value = todayIso();
  bindShell();
  initCrash();
  bindBack();
  setTimeout(() => { const b = document.querySelector('.bnav .primary'); if (b) { b.classList.add('hello'); setTimeout(() => b.classList.remove('hello'), 1300); } }, 500);
  bindHealth();
  bindPerms();
  bindPro();
  bindDash(); bindSettings(); bindTour(); bindResume();
  render();
  restoreTimer();
  // On the phone the app starts with the welcome / sign-in flow; in a desktop browser (previews and tests) it keeps everything in this browser.
  if (STANDALONE) startApp(); else startLocal();
}
function startLocal() {
  state.mode = 'local';
  state.role = 'member';
  const m = lsGet(LS_MEMBER);
  if (m) { state.profile = m.profile || null; state.sessions = m.sessions || {}; state.body = m.body || {}; }
  state.loaded = { all: true };
  applyRole(); setSync('local'); render();
}
function needs() { return ['profile', 'sessions', 'body']; }
function allLoaded() { return state.mode === 'local' || needs().every(k => state.loaded[k]); }
function markLoaded(k) {
  if (state.loaded[k]) return;
  state.loaded[k] = true;
  if (allLoaded()) { clearTimeout(loadTimer); if (syncState === 'loading' || syncState === 'slow') setSync('synced'); if (STANDALONE) afterCloudLoad(); render(); }
}
function onDbError(e) { setSync(e && e.code === 'revoked' ? 'offline' : 'error'); }
function overlay(prefix, next) {
  pending.forEach((v, p) => {
    if (p.indexOf(prefix) !== 0) return;
    const id = p.slice(prefix.length);
    if (id.indexOf('/') !== -1) return;
    if (v === null) delete next[id]; else next[id] = v;
  });
  return next;
}
function listen(coll, prefix, key) {
  db.collection(coll).onSnapshot(snap => {
    const next = {};
    snap.docs.forEach(d => { if (d.exists) next[d.id] = d.data(); });
    state[key] = overlay(prefix, next);
    if (!snap.metadata.fromCache) markLoaded(key);
    dataChanged();
  }, onDbError);
}
function listenDoc(path, key, loadKey, fallback) {
  db.doc(path).onSnapshot(snap => {
    const p = pending.get(path);
    state[key] = p || (snap.exists ? snap.data() : fallback);
    applyRole();
    if (!snap.metadata.fromCache || snap.exists) markLoaded(loadKey);
    dataChanged();
  }, onDbError);
}
function subscribeMember() {
  listenDoc(base(), 'profile', 'profile', null);
  listen(base() + '/sessions', base() + '/sessions/', 'sessions');
  listen(base() + '/body', base() + '/body/', 'body');
}
function dataChanged() {
  if (!allLoaded()) return;
  renderHeader(); renderNotice();
  if (needsSetup()) { if (state.view !== 'setup') render(); return; }
  if (state.view === 'setup' || state.view === 'loading') { render(); return; }
  if (!state.dayManual && !editingLog()) state.day = pickDay(state.sessions, state.date, R.days, G.start);
  if (state.view === 'log') { if (editingLog()) logStale = true; else renderLog(false); }
  else if (state.view === 'progress') renderProgressPane();
  else if (state.view === 'plan' && !editingIn('#plan-root')) renderPlan();
  else if (state.view === 'profile' && !editingIn('#profile-root')) renderProfile();
}
function editingIn(sel) { const a = document.activeElement; return !!(a && (a.tagName === 'INPUT' || a.tagName === 'SELECT' || a.tagName === 'TEXTAREA') && $(sel).contains(a)); }
function editingLog() { const a = document.activeElement; return !!(a && a.tagName === 'INPUT' && $('#log-cards').contains(a)); }
function needsSetup() { return state.role === 'member' && allLoaded() && !state.profile; }
