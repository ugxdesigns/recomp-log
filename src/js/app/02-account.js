// ---------- Google account (optional): welcome, sign up, sign in, sync ----------
const SIGNED_OUT = 'recomp-signed-out', LOCAL_CHOICE = 'recomp-local-choice';
const G_LOGO = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
const APP_MARK = '<svg viewBox="270 290 484 420" aria-hidden="true"><g fill="#fff"><rect x="300" y="548" width="424" height="36" rx="18"/><rect x="322" y="470" width="44" height="192" rx="16"/><rect x="376" y="500" width="36" height="132" rx="14"/><rect x="658" y="470" width="44" height="192" rx="16"/><rect x="612" y="500" width="36" height="132" rx="14"/></g><path d="M420 420 L512 340 L604 420" fill="none" stroke="#fff" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function lsFlag(k) { try { return localStorage.getItem(k) === '1'; } catch (e) { return false; } }
function setFlag(k, on) { try { if (on) localStorage.setItem(k, '1'); else localStorage.removeItem(k); } catch (e) {} }
function cloudOn() { return !!(NA && NA.cloud); }
function signedIn() { return state.mode === 'remote' && !!state.user; }

async function startApp() {
  if (NA && NA.setBars) NA.setBars(themePref());
  if (cloudOn()) {
    let u = null;
    try { u = await NA.currentUser(); } catch (e) {}
    if (u) { startCloud(u); return; }
    if (lsFlag(SIGNED_OUT) || (!lsGet(LS_MEMBER) && !lsFlag(LOCAL_CHOICE))) { showWelcome('start'); return; }
  }
  startLocal();
}
function showWelcome(page) {
  delete $('#setup-root').dataset.ready;
  state.mode = 'welcome'; state.role = null; ui.authPage = page || 'start'; ui.authBusy = false;
  render();
}
function startCloud(u) {
  db = NA.makeDb();
  delete $('#setup-root').dataset.ready;
  setFlag(SIGNED_OUT, false); setFlag(LOCAL_CHOICE, false);
  state.user = { uid: u.uid, email: u.email || '', name: u.displayName || '' };
  state.uid = u.uid; state.role = 'member'; state.mode = 'remote'; state.readonly = false;
  state.profile = null; state.sessions = {}; state.body = {}; state.loaded = {};
  pending.clear(); timers.forEach(t => clearTimeout(t)); timers.clear();
  logSig = ''; state.dayManual = false; ui.migrated = false;
  clearTimeout(loadTimer);
  loadTimer = setTimeout(() => { if (!allLoaded()) { $('#loading-msg').textContent = 'Can’t reach your account yet. Check your connection; the app keeps trying.'; } }, 10000);
  $('#loading-msg').textContent = 'Loading your log…';
  setSync('loading'); subscribeMember(); render();
}
// First load after signing in: workouts logged on this phone without an account go up to the account.
// If the account already has a log, the phone's entries are offered with a button instead (renderNotice).
function afterCloudLoad() {
  if (ui.migrated || !signedIn()) return;
  ui.migrated = true;
  const d = lsGet(LS_MEMBER);
  if (!d || state.profile || !d.profile) return;
  const sess = d.sessions || {}, body = d.body || {};
  state.profile = d.profile;
  state.sessions = Object.assign({}, sess, state.sessions);
  state.body = Object.assign({}, body, state.body);
  applyRole();
  const jobs = [[base(), d.profile]];
  Object.keys(sess).forEach(k => { if (hasLogged(sess[k])) jobs.push([sessPath(k), sess[k]]); });
  Object.keys(body).forEach(k => jobs.push([bodyPath(k), body[k]]));
  (async () => {
    try {
      for (const j of jobs) await writeDoc(j[0], j[1]);
      try { localStorage.removeItem(LS_MEMBER); } catch (e) {}
      flashNotice('Your log from this phone is now saved to your account.');
    } catch (e) { flashNotice('Some entries couldn’t be moved to your account yet. They’re still on this phone.'); }
  })();
  render();
}
async function doGoogle(btn) {
  if (ui.authBusy) return;
  const st = $('#wl-status') || null;
  ui.authBusy = true;
  const old = btn ? btn.innerHTML : '';
  if (btn) { btn.disabled = true; btn.innerHTML = G_LOGO + ' Signing in…'; }
  try {
    const u = await NA.signInGoogle();
    if (!u) return;
    startCloud(u);
    go('log');
  } catch (e) {
    const raw = String((e && (e.code ? e.code + ': ' : '') + (e.message || '')) || e || '').replace(/\s+/g, ' ').trim();
    const msg = /network/i.test(raw) ? 'No connection. Check your internet and try again.' : 'Google sign-in didn’t work. Try again.';
    // The exact error, small, so a screenshot tells us what went wrong. It also goes to crash reports.
    if (st) { st.textContent = msg; if (raw) { const d = document.createElement('small'); d.className = 'auth-err'; d.textContent = raw.slice(0, 160); st.appendChild(d); } } else flashNotice(msg);
    if (NA.recordError) NA.recordError('Google sign-in failed', { error: raw.slice(0, 480) });
  } finally {
    ui.authBusy = false;
    if (btn && document.body.contains(btn)) { btn.disabled = false; btn.innerHTML = old; }
  }
}
function useWithoutAccount() {
  setFlag(LOCAL_CHOICE, true); setFlag(SIGNED_OUT, false);
  startLocal(); go('log');
}
async function signOutNow(btn) {
  if (btn) { btn.disabled = true; btn.textContent = 'Signing out…'; }
  try { await NA.signOut(); } catch (e) {}
  db = null; state.user = null; state.uid = null; state.profile = null; state.sessions = {}; state.body = {};
  pending.clear(); timers.forEach(t => clearTimeout(t)); timers.clear();
  setFlag(SIGNED_OUT, true);
  showWelcome('signin');
}
async function deleteAccountNow(btn) {
  btn.disabled = true; btn.textContent = 'Deleting…';
  const paths = Object.keys(state.sessions).map(sessPath).concat(Object.keys(state.body).map(bodyPath)).concat([base()]);
  try {
    await NA.stopSync();
    await NA.deleteDocs(paths);
    await NA.deleteAccount();
  } catch (e) {
    btn.disabled = false; btn.textContent = 'Delete account';
    flashNotice(/cancel/i.test(String(e && e.message)) ? 'Account not deleted.' : 'The account couldn’t be deleted. Check your connection and try again.');
    if (state.uid) subscribeMember();
    return;
  }
  db = null; state.user = null; state.uid = null; state.profile = null; state.sessions = {}; state.body = {};
  setFlag(SIGNED_OUT, true);
  showWelcome('start');
  flashNotice('Your account and everything in it were deleted.');
}
function renderWelcome() {
  const root = $('#welcome-root');
  const page = ui.authPage || 'start';
  const legal = '<p class="wl-legal">By continuing you agree to the <a href="privacy.html">privacy policy</a>.</p>';
  const gbtn = label => '<button type="button" class="btn gbtn" data-auth="google">' + G_LOGO + ' ' + label + '</button>';
  let html;
  if (page === 'signup') {
    html = '<button type="button" class="wl-back" data-auth="start">← Back</button>'
      + '<div class="wl-logo">' + APP_MARK + '</div><h2>Create your account</h2>'
      + '<p class="wl-tag">Your log is backed up and follows you to any phone.</p>'
      + '<div class="wl-actions">' + gbtn('Sign up with Google') + '</div>'
      + '<p class="wl-sub">We only use your name and email to keep your log in your account.</p>'
      + '<div class="wl-switch">Already have an account? <button type="button" data-auth="signin">Sign in</button></div>'
      + '<button type="button" class="wl-skip" data-auth="local">Use without an account</button>' + legal;
  } else if (page === 'signin') {
    html = '<button type="button" class="wl-back" data-auth="start">← Back</button>'
      + '<div class="wl-logo">' + APP_MARK + '</div><h2>Welcome back</h2>'
      + '<p class="wl-tag">Sign in to pick up your log where you left off.</p>'
      + '<div class="wl-actions">' + gbtn('Sign in with Google') + '</div>'
      + '<div class="wl-switch">New here? <button type="button" data-auth="signup">Create an account</button></div>'
      + '<button type="button" class="wl-skip" data-auth="local">Use without an account</button>' + legal;
  } else {
    html = '<div class="wl-logo">' + APP_MARK + '</div><h2>Recomp Log</h2>'
      + '<p class="wl-tag">The workout log that tells you what to lift next.</p>'
      + '<ul class="wl-points"><li><b>1</b>Suggested weight and reps for every set</li><li><b>2</b>Rest timer right on your lock screen</li><li><b>3</b>Progress for every lift and muscle group</li></ul>'
      + '<div class="wl-actions"><button type="button" class="btn" data-auth="signup">Get started</button>'
      + '<button type="button" class="btn alt" data-auth="signin">I already have an account</button></div>'
      + '<button type="button" class="wl-skip" data-auth="local" style="margin-top:14px">Use without an account</button>';
  }
  root.innerHTML = '<div class="welcome">' + html + '<div class="status-line" id="wl-status" aria-live="polite"></div></div>';
}
function accountHtml() {
  if (!cloudOn()) return '';
  if (signedIn()) {
    const u = state.user, initial = (u.name || u.email || '?').trim().charAt(0).toUpperCase();
    return '<div class="acct"><span class="av">' + esc(initial) + '</span><span><b>' + esc(u.name || 'Signed in') + '</b><small>' + esc(u.email) + ' · syncs automatically</small></span></div>'
      + '<div class="selrow acct-btns"><button type="button" class="btn alt" data-auth="signout">Sign out</button>'
      + '<button type="button" class="btn danger" data-auth="delete">Delete account</button></div>';
  }
  return '<p class="small" style="margin:0">Sign in with Google to back up your log automatically and use it on another phone.</p>'
    + '<div class="selrow"><button type="button" class="btn gbtn" data-auth="google">' + G_LOGO + ' Sign in with Google</button></div>';
}
function bindAuth() {
  if (!STANDALONE) return;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-auth]'); if (!b) return;
    const a = b.dataset.auth;
    if (a === 'signup' || a === 'signin' || a === 'start') { ui.authPage = a; renderWelcome(); window.scrollTo(0, 0); }
    else if (a === 'google') doGoogle(b);
    else if (a === 'local') useWithoutAccount();
    else if (a === 'signout') { if (window.confirm('Sign out? Your log stays in your account. Sign in again any time to get it back.')) signOutNow(b); }
    else if (a === 'delete') {
      if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = 'Tap again to delete everything'; setTimeout(() => { if (document.body.contains(b) && !b.disabled) { b.dataset.armed = ''; b.textContent = 'Delete account'; } }, 5000); return; }
      deleteAccountNow(b);
    }
  });
  window.addEventListener('cloud-write-error', e => {
    const code = e.detail && e.detail.code;
    flashNotice(code === 'permission_denied' ? 'Your account can’t save right now. Sign out and back in.' : 'A change didn’t reach your account. It will retry when you’re online.');
  });
}
function refreshBodyKg() {
  const ws = weighIns(state.body || {}), lw = ws[ws.length - 1];
  // Weigh-ins and the goal's start weight are stored in kg already.
  setBodyKg(lw ? lw.weight : (G && G.startWeight != null ? G.startWeight : null));
}
function nativeRest() { if (NA && NA.native && timer.end > Date.now()) NA.restStart(timer.end, timer.next || ''); }
function nativeRestStop() { if (NA && NA.native) NA.restStop(); }
