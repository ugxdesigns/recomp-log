// ---------- Profile tab ----------
function goalCardHtml() {
  const m = myGoal(), g = m.goal, u = m.bodyUnit;
  const wv = kg => kg == null ? '' : String(Math.round(fromKg(kg, u) * 100) / 100);
  const goalCard = '<details class="card acc" data-acc="goal"' + (ui.goalOpen ? ' open' : '') + '><summary><span><b>Goal and dates</b><small>' + esc(goalSummary()) + '</small></span></summary>'
    + '<form id="goal-form" class="stack" novalidate style="margin-top:12px"><div class="form2">'
    + '<label for="g-dir">Goal<select id="g-dir">' + [['lose', 'Lose fat'], ['gain', 'Build muscle'], ['maintain', 'Maintain and get stronger']].map(o => '<option value="' + o[0] + '"' + ((g.direction || 'lose') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></label>'
    + '<label for="g-bu">Body weight unit<select id="g-bu"><option value="kg"' + (u === 'kg' ? ' selected' : '') + '>kg</option><option value="lb"' + (u === 'lb' ? ' selected' : '') + '>lb</option></select></label>'
    + '<label for="g-sd">Start date<input id="g-sd" type="date" value="' + esc(g.startDate || '') + '"></label>'
    + '<label for="g-td">Target date<input id="g-td" type="date" value="' + esc(g.targetDate || '') + '"></label>'
    + '<label for="g-sw">Starting weight<input id="g-sw" type="text" inputmode="decimal" value="' + wv(g.startWeight) + '"></label>'
    + '<label for="g-tw">Target weight<input id="g-tw" type="text" inputmode="decimal" value="' + wv(g.targetWeight) + '" placeholder="optional"></label>'
    + '<label for="g-bf">Target body fat %<input id="g-bf" type="text" inputmode="decimal" value="' + (g.targetBf || '') + '" placeholder="optional"></label>'
    + '</div><label class="ed-flags"><input type="checkbox" id="g-deload"' + (m.deloadEvery === 0 ? '' : ' checked') + '> Deload every 6th week (fewer sets, about 10% lighter)</label>'
    + '<div class="selrow"><button class="btn" type="submit">Save</button><span class="status-line" id="g-status" aria-live="polite" style="margin:0"></span></div></form></details>';
  return goalCard;
}
function themePref() { try { const t = localStorage.getItem('recomp-theme'); return t === 'light' || t === 'dark' ? t : 'auto'; } catch (e) { return 'auto'; } }
function setTheme(t) {
  try { if (t === 'auto') localStorage.removeItem('recomp-theme'); else localStorage.setItem('recomp-theme', t); } catch (e) {}
  if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t);
  if (NA && NA.setBars) NA.setBars(t);
  syncThemeColor();
}
const ICON_PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>';
const ICON_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const ICON_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
function renderProfile() {
  const root = $('#profile-root');
  if (!state.role || !state.profile) { root.innerHTML = ''; return; }
  const u = state.user, nm = (state.profile.name || (u && u.name) || '').trim();
  const initial = (nm || (u && u.email) || 'R').charAt(0).toUpperCase();
  const logged = Object.keys(state.sessions).filter(k => hasLogged(state.sessions[k])).length;
  const ws = weighIns(state.body);
  const th = themePref();
  const lu = settings().liftUnit === 'lb' ? 'lb' : 'kg';
  root.innerHTML = '<h3 class="pgroup first">You</h3><div class="card prof-card"><div class="prof-head"><span class="av big">' + esc(initial) + '</span><div class="ph-main">' + (ui.nameEdit
      ? '<form id="pn-form" class="pn-form"><label class="sr-only" for="pn-in">Your name</label><input id="pn-in" class="in" type="text" maxlength="30" autocomplete="nickname" value="' + esc(state.profile.name || nm || '') + '" placeholder="Your name">'
        + '<button class="icon-btn pri" type="submit" aria-label="Save name">' + ICON_CHECK + '</button><button class="icon-btn" type="button" data-name-cancel aria-label="Cancel">' + ICON_X + '</button></form>'
      : '<div class="ph-name"><h2>' + esc(nm || 'Your profile') + '</h2>' + (state.readonly ? '' : '<button type="button" class="icon-btn ghost" data-name-edit aria-label="' + (state.profile.name ? 'Edit your name' : 'Add your name') + '">' + ICON_PEN + '</button>') + '</div>') + '<div class="muted small">'
    + (signedIn() ? esc(u.email) + '<br><span class="ok-dot">●</span> Synced to your account' : 'Saved on this phone only · <button type="button" class="linklike" data-acc-open>Sign in to back up</button>') + '</div></div></div>'
    + '<div class="stat-row"><div class="stat"><b class="num">' + logged + '</b><span>workouts</span></div><div class="stat"><b class="num">' + ws.length + '</b><span>weigh-ins</span></div><div class="stat"><b class="num">' + R.days.length + '</b><span>training days</span></div></div></div>'
    + proRowHtml()
    + '<h3 class="pgroup">Workouts</h3>'
    + slist([
      toggleRow('Weights in', 'Unless an exercise has its own unit', 'Weights in', 'data-liftunit-set', ['kg', 'lb'], lu),
      choiceRow('warm', 'Before your first exercise'),
      choiceRow('tips', 'How-to cues on each exercise'),
      pro('zones') ? zonesCardHtml() : proRow('zones', 'Heart-rate zones', 'Time in each zone, from your watch')])
    + '<h3 class="pgroup">Appearance</h3>'
    + slist([choiceRow('theme', 'Auto follows your phone'), colourRowHtml()])
    + '<h3 class="pgroup">Connections</h3>'
    + '<div id="health-card">' + healthCardHtml() + '</div>'
    + slist([remCardHtml()])
    + '<h3 class="pgroup">Your data</h3>'
    + slist([appCard(), transferCardHtml()])
    + '<h3 class="pgroup">Help</h3>'
    + slist(['<button type="button" class="srow" data-tour-start><span class="sr-t"><b>Take the tour</b><small>A quick walk around the app</small></span>' + CHEV + '</button>', howToHtml(), feedbackRow(), troubleCardHtml()]);
  if (ui.helpOpen) updateAlertStatus();
  updateNotifState();
}
// Notifications: On, or a Turn on button that asks (or opens Android settings if it was refused before).
async function updateNotifState() {
  const el = $('#notif-state'); if (!el || !(NA && NA.alertStatus)) return;
  const st = await NA.alertStatus(); if (!st) { el.textContent = ''; return; }
  el.innerHTML = st.notify ? '<span class="ok-dot">●</span> On' : '<button type="button" class="btn sm" data-notif-on>Turn on</button>';
}
function bindProfile() {
  document.addEventListener('click', async e => { if (!e.target.closest('[data-notif-on]')) return; await NA.fixAlerts(); setTimeout(updateNotifState, 800); });
  document.addEventListener('toggle', e => { const d = e.target; if (d.matches && d.matches('details[data-acc="goal"]')) ui.goalOpen = d.open; }, true);
  // Name: an Edit button on the profile card.
  document.addEventListener('click', e => {
    if (e.target.closest('[data-name-edit]')) { ui.nameEdit = true; renderProfile(); const i = $('#pn-in'); if (i) { i.focus(); i.select(); } return; }
    if (e.target.closest('[data-name-cancel]')) { ui.nameEdit = false; renderProfile(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && e.target.id === 'pn-in') { ui.nameEdit = false; renderProfile(); }
  });
  document.addEventListener('submit', e => {
    if (e.target.id !== 'pn-form') return; e.preventDefault();
    if (state.readonly) return;
    const p = clone(state.profile); p.name = ($('#pn-in').value || '').trim().slice(0, 30); saveProfile(p, 0);
    ui.nameEdit = false; renderProfile(); setTitle(state.view);
  });
  $('#profile-root').addEventListener('click', e => { if (e.target.closest('[data-acc-open]')) { ui.appOpen = true; renderProfile(); const d = $('#profile-root details[data-acc="app"]'); if (d) d.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' }); } });
  const root = $('#profile-root');
  root.addEventListener('toggle', e => {
    const d = e.target;
    if (d.matches && d.matches('details[data-acc="howto"]')) ui.howOpen = d.open;
  }, true);
  // The theme is picked from a sheet (outside the Profile list), so listen on the whole page.
  document.addEventListener('click', e => { const t = e.target.closest('[data-theme-set]'); if (t) { setTheme(t.dataset.themeSet); renderProfile(); } });
  root.addEventListener('click', e => {
    if (e.target.closest('[data-tips="reset"]')) { tipsReset(); flashNotice('The guide and tips will show again on Today.'); }
  });
  document.addEventListener('submit', e => {
    if (e.target.id !== 'goal-form') return;
    e.preventDefault();
    const st = $('#g-status');
    const nu = $('#g-bu').value;
    const sw = parseNum($('#g-sw').value), tw = parseNum($('#g-tw').value), bf = parseNum($('#g-bf').value);
    const dir = $('#g-dir').value, sd = $('#g-sd').value, td = $('#g-td').value;
    if (sw == null || toKg(sw, nu) < 30 || toKg(sw, nu) > 250) { st.textContent = 'Enter a starting weight in ' + nu + '.'; return; }
    if (!sd || !td || td <= sd) { st.textContent = 'The target date must come after the start date.'; return; }
    const goal = { direction: dir, startWeight: +toKg(sw, nu).toFixed(4), targetWeight: dir === 'maintain' || tw == null ? null : +toKg(tw, nu).toFixed(4), startDate: sd, targetDate: td, targetBf: bf || null };
    saveGoal(goal, nu, $('#g-deload').checked ? 6 : 0, (state.profile && state.profile.name) || '');
    state.dayManual = false;
    st.textContent = 'Saved.';
    renderHeader(); setTitle(state.view);
  });
}

// ---------- Reminders (this phone only) ----------
const REM_KEY = 'recomp-reminders';
const WEEK = [[2, 'M', 'Monday'], [3, 'T', 'Tuesday'], [4, 'W', 'Wednesday'], [5, 'T', 'Thursday'], [6, 'F', 'Friday'], [7, 'S', 'Saturday'], [1, 'S', 'Sunday']];
function remGet() {
  let r = null; try { r = JSON.parse(localStorage.getItem(REM_KEY) || 'null'); } catch (e) {}
  r = r || {};
  return { train: Object.assign({ on: false, days: [2, 3, 5, 6, 7], time: '17:30' }, r.train), weigh: Object.assign({ on: false, days: [2, 4, 6], time: '07:30' }, r.weigh) };
}
function remSet(r) { try { localStorage.setItem(REM_KEY, JSON.stringify(r)); } catch (e) {} }
// Re-schedules from the saved settings; the training reminder names the workout that's up next.
async function applyReminders(ask) {
  if (!NA || !NA.native || !NA.setReminders) return 'unavailable';
  const r = remGet(), list = [];
  const hm = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? [+m[1], +m[2]] : [8, 0]; };
  const next = R.days.length && state.profile ? dayPlan(pickDay(state.sessions, todayIso(), R.days, G.start)) : null;
  if (r.train.on) { const t = hm(r.train.time); r.train.days.forEach(d => list.push({ id: 3000 + d, title: 'Training day', body: next ? 'Up next: ' + (next.name || 'your workout') + '. Open Recomp Log to start.' : 'Open Recomp Log to start your workout.', weekday: d, hour: t[0], minute: t[1] })); }
  if (r.weigh.on) { const t = hm(r.weigh.time); r.weigh.days.forEach(d => list.push({ id: 3010 + d, title: 'Weigh-in', body: 'Step on the scale before breakfast and log it on Today.', weekday: d, hour: t[0], minute: t[1] })); }
  try { return await NA.setReminders(list, !!ask); } catch (e) { return 'error'; }
}
function remRowHtml(k, title, sub) {
  const r = remGet()[k];
  return '<div class="rem" data-rem="' + k + '"><label class="rem-top"><span><b>' + title + '</b><small>' + sub + '</small></span><input type="checkbox" class="switch" data-rem-on' + (r.on ? ' checked' : '') + ' aria-label="' + title + '"></label>'
    + (r.on ? '<div class="rem-days" role="group" aria-label="Days">' + WEEK.map(w => '<button type="button" data-rem-day="' + w[0] + '" aria-pressed="' + (r.days.indexOf(w[0]) !== -1) + '" aria-label="' + w[2] + '">' + w[1] + '</button>').join('') + '</div>'
      + '<label class="rem-time">At <input type="time" class="in" data-rem-time value="' + esc(r.time) + '"></label>' : '')
    + '</div>';
}
function remCardHtml() {
  return '<details class="card acc" data-acc="rem"' + (ui.remOpen ? ' open' : '') + '><summary><span><b>Notifications</b><small>' + esc(remSummary()) + '</small></span></summary><div class="stack" style="margin-top:12px">'
    + (NA && NA.native ? '<div class="set-line"><div><b>Rest timer alerts</b><small>Sound and vibration when a rest ends, even with the app closed</small></div><span id="notif-state" class="muted small">…</span></div>' : '')
    + remRowHtml('train', 'Training days', 'A nudge with the workout that’s up next')
    + remRowHtml('weigh', 'Weigh-ins', 'Mornings, before breakfast')
    + (NA && NA.native ? '' : '<p class="muted small" style="margin:0">Reminders work in the Android app.</p>')
    + '<p class="muted small" id="rem-status" style="margin:0"></p></div></details>';
}
function remSummary() { const r = remGet(); const on = [r.train.on && 'training days', r.weigh.on && 'weigh-ins'].filter(Boolean); return 'Rest timer alerts' + (on.length ? ', reminders for ' + on.join(' and ') : ''); }
async function remChanged(ask) {
  const res = await applyReminders(ask);
  const st = $('#rem-status');
  if (st) st.textContent = res === 'denied' ? 'Notifications are off for Recomp Log. Tap Turn on above, then try again.' : res === 'error' ? 'Couldn’t set the reminders. Try again.' : '';
  const sm = document.querySelector('details[data-acc="rem"] summary small'); if (sm) sm.textContent = remSummary();
}
function bindReminders() {
  $('#profile-root').addEventListener('change', e => { if (e.target.matches && e.target.matches('[data-crash]')) setCrashOn(e.target.checked); });
  // Keep the training reminder's "Up next" current: refresh it whenever the app goes to the background.
  document.addEventListener('visibilitychange', () => { if (document.hidden && state.profile) { const r = remGet(); if (r.train.on || r.weigh.on) applyReminders(false); } });
  const root = $('#profile-root');
  root.addEventListener('change', e => {
    const box = e.target.closest('[data-rem]'); if (!box) return;
    const k = box.dataset.rem, r = remGet();
    if (e.target.matches('[data-rem-on]')) { r[k].on = e.target.checked; remSet(r); renderProfile(); remChanged(true); }
    else if (e.target.matches('[data-rem-time]')) { r[k].time = e.target.value || r[k].time; remSet(r); remChanged(false); }
  });
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-rem-day]'); if (!b) return;
    const k = b.closest('[data-rem]').dataset.rem, r = remGet(), d = +b.dataset.remDay;
    const has = r[k].days.indexOf(d) !== -1;
    if (has && r[k].days.length === 1) return;
    r[k].days = has ? r[k].days.filter(x => x !== d) : r[k].days.concat([d]).sort();
    remSet(r); b.setAttribute('aria-pressed', String(!has)); remChanged(false);
  });
  root.addEventListener('toggle', e => { if (e.target.matches && e.target.matches('details[data-acc="rem"]')) ui.remOpen = e.target.open; }, true);
}

// ---------- Guide and tips ----------
function tipSeen(k) { try { return localStorage.getItem('recomp-tip-' + k) === '1'; } catch (e) { return true; } }
function tipDone(k) { try { localStorage.setItem('recomp-tip-' + k, '1'); } catch (e) {} }
function tipsReset() { ['intro', 'focus'].forEach(k => { try { localStorage.removeItem('recomp-tip-' + k); } catch (e) {} }); }
function renderIntro() {
  const host = $('#intro-card'); if (!host) return;
  if (tipSeen('intro') || ui.focus) { host.innerHTML = ''; return; }
  host.innerHTML = '<section class="card intro"><div class="intro-h"><h3>How Recomp Log works</h3><button type="button" class="linklike" data-tip-close="intro">Got it</button></div>' + introSteps()
    + '<p class="muted small" style="margin:8px 0 0">More detail any time in Profile → How Recomp Log works.</p></section>';
}
