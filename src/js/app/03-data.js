// ---------- role, goal and routine ----------
function goalFrom(g, bodyUnit, deloadEvery, fallback) {
  g = g || {}; fallback = fallback || {};
  const start = g.startDate || fallback.start || weekStart(todayIso());
  const dir = g.direction || fallback.direction || 'lose';
  return { start: start, end: g.targetDate || fallback.end || addDays(start, 83),
    baseline: fallback.baseline && fallback.baseline < start ? fallback.baseline : start,
    startWeight: g.startWeight != null ? g.startWeight : (fallback.startWeight != null ? fallback.startWeight : null),
    goalWeight: dir === 'maintain' ? null : (g.targetWeight !== undefined ? g.targetWeight : (fallback.goalWeight != null ? fallback.goalWeight : null)),
    goalBf: g.targetBf !== undefined ? g.targetBf : (fallback.goalBf || null),
    direction: dir, deloadEvery: deloadEvery === 0 ? 0 : 6, bodyUnit: bodyUnit || fallback.bodyUnit || 'kg' };
}
function applyRole() {
  const rt = (state.profile && state.profile.routine) || {};
  const days = rt.days || [];
  // `extras`: exercises added for a single day's workout. They aren't in any day, but need a definition for logging and Progress.
  const extras = rt.extras || [];
  R = { days: days, ex: indexRoutine(extras.length ? days.concat([{ key: '_extras', ex: extras }]) : days), retired: rt.retired || [], extras: extras };
  const p = state.profile || {};
  G = goalFrom(p.goal, p.bodyUnit, p.deloadEvery);
}
function settings() { return (state.profile && state.profile.settings) || {}; }
function dayPlan(k) { return R.days.find(d => d.key === k) || R.days[0] || null; }
function sessKey() { return state.date + '_' + state.day; }
function base() { return 'data/users/' + state.uid + '/profile'; }
function sessPath(k) { return base() + '/sessions/' + k; }
function bodyPath(d) { return base() + '/body/' + d; }
function bodyU() { return G.bodyUnit || 'kg'; }
function showW(kg) { return kg == null ? null : fromKg(kg, bodyU()); }
function waistU() { return bodyU() === 'lb' ? 'in' : 'cm'; }

function unitFor(ex) { if (ex.load === 'cardio') return 'km'; const us = settings().units || {}; const u = us[ex.id] || (ex.base ? us[ex.base] : null) || settings().liftUnit; return u === 'lb' ? 'lb' : 'kg'; }
function stepKey(ex, unit) { return unit === 'lb' ? ex.id + '__lb' : ex.id; }
function stepFor(ex) {
  const unit = unitFor(ex);
  const v = (settings().jump || {})[stepKey(ex, unit)];
  return v != null && v > 0 ? Number(v) : defaultStep(ex, unit);
}
function plateLoaded(ex) {
  if (ex.load === 'barbell') return true;
  if (ex.load !== 'machine') return false;
  if (ex.plate != null) return !!ex.plate;
  const v = (settings().plates || {})[ex.id];
  return v == null ? !!ex.plateDefault : !!v;
}
function baseFor(ex) {
  const unit = unitFor(ex);
  const v = (settings().bar || {})[stepKey(ex, unit)];
  if (v != null) return Number(v);
  return ex.load === 'barbell' ? (unit === 'lb' ? 45 : 20) : 0;
}
// One tap of − / + and the rounding for back-off sets.
function fineStep(ex) {
  if (ex.load === 'cardio') return 0.1;
  const unit = unitFor(ex);
  if (ex.load === 'kb') return unit === 'lb' ? 5 : 2;
  if (unit === 'lb') return 5;
  if (plateLoaded(ex)) return 2.5;
  return ex.step > 0 && ex.step < 2.5 ? ex.step : 2.5;
}
function unitText(ex, unit) { if (ex.load === 'cardio') return 'km'; return (ex.load === 'bw' || ex.load === 'time') ? '+' + unit : unit + (UNIT_SUFFIX[ex.load] || ''); }
function inUnit(ex, sets, unit, step) {
  return (sets || []).map(s => {
    if (!s) return { w: null, r: null, u: unit };
    const out = { r: s.r, u: ex.load === 'cardio' ? 'km' : unit };
    if (s.done !== undefined) out.done = s.done;
  if (s.skip) out.skip = true;
    if (ex.load === 'cardio') { out.w = s.w; return out; }
    let w = convert(s.w, s.u || 'kg', unit);
    if (w != null && (s.u || 'kg') !== unit && step) w = roundTo(w, step);
    out.w = w; return out;
  });
}
function fmtSet(ex, s) {
  if (ex.load === 'hiit') return s.r + ' round' + (s.r === 1 ? '' : 's');
  if (ex.load === 'band') return s.r + ' reps';
  if (ex.load === 'cardio') return (s.w ? fmtKg(s.w) + ' km · ' : '') + s.r + ' min';
  if (ex.load === 'time') return (s.w ? '+' + fmtKg(s.w) + ' × ' : '') + s.r + ' s';
  if (ex.load === 'carry') return fmtKg(s.w) + ' × ' + s.r + ' m';
  if (ex.load === 'bw') return (s.w ? '+' + fmtKg(s.w) + ' × ' : 'BW × ') + s.r;
  return fmtKg(s.w) + ' × ' + s.r;
}
function repWord(ex) { return REP_WORD[ex.load] || 'Reps'; }
function repSuffix(ex) { return ex.load === 'carry' ? ' m' : ex.load === 'time' ? ' s' : ex.load === 'cardio' ? ' min' : ex.load === 'hiit' ? ' rounds' : ''; }
// Logged by reps or rounds only: no weight column.
function noWeight(ex) { return ex.load === 'band' || ex.load === 'hiit'; }
function typeLabel(ex) { return oneDb(ex) ? 'One dumbbell' : (TYPES[ex.load] || {}).label || ex.load; }

// ---------- sync status ----------
let syncState = 'loading';
function setSync(s) {
  syncState = s;
  const el = $('#sync-pill');
  const map = { loading: 'Connecting…', saving: 'Saving…', saved: 'Saved', synced: 'Synced', slow: 'Can’t reach saved data yet', local: 'This browser only', error: 'Not saved · tap to retry', offline: 'Offline', readonly: 'View only' };
  el.textContent = map[s] || s;
  el.className = 'pill sync' + (s === 'error' ? ' err' : '') + (s === 'local' || s === 'readonly' ? ' local' : '');
  el.title = s === 'error' ? 'The last change didn’t save. Tap to try again.' : s === 'slow' ? 'Still trying to reach your saved data. What you see may be out of date.' : '';
}

// ---------- storage ----------
function lsGet(k) { try { const raw = localStorage.getItem(k); return raw ? JSON.parse(raw) : null; } catch (e) { return null; } }
function lsWrite() {
  try {
    localStorage.setItem(LS_MEMBER, JSON.stringify({ profile: state.profile, sessions: state.sessions, body: state.body }));
  } catch (e) { const err = new Error('local'); err.code = 'local'; throw err; }
}
const pending = new Map(), timers = new Map(), chains = new Map();
function save(path, data, delay) {
  if (state.readonly) return;
  pending.set(path, data);
  if (state.mode === 'remote') setSync('saving');
  clearTimeout(timers.get(path));
  timers.set(path, setTimeout(() => flush(path), delay == null ? 700 : delay));
}
function flush(path) {
  timers.delete(path);
  const run = (chains.get(path) || Promise.resolve()).then(async () => {
    if (!pending.has(path)) return;
    const data = pending.get(path);
    pending.delete(path);
    try { await writeDoc(path, data); }
    catch (e) { if (!pending.has(path)) pending.set(path, data); throw e; }
  });
  chains.set(path, run.then(() => {
    if (state.readonly) return;
    if (!pending.size && !timers.size && syncState !== 'error') setSync(state.mode === 'remote' ? 'saved' : 'local');
  }, e => {
    if (e && e.code === 'invalid_argument' && state.mode === 'remote') { state.readonly = true; pending.clear(); setSync('readonly'); renderNotice(); return; }
    setSync('error');
  }));
}
async function writeDoc(path, data) {
  if (state.mode !== 'remote') { lsWrite(); return; }
  const ref = db.doc(path);
  const once = () => (data === null ? ref.delete() : ref.set(data));
  try { await once(); }
  catch (e) {
    if (e && (e.code === 'unavailable' || !e.code)) { await sleep(400 + Math.random() * 700); await once(); }
    else throw e;
  }
}
// Save everything waiting right away, e.g. when the app is closed or sent to the background.
function flushAll() {
  Array.from(timers.keys()).forEach(p => { clearTimeout(timers.get(p)); flush(p); });
  if (state.mode !== 'remote' && pending.size) { try { lsWrite(); pending.clear(); } catch (e) {} }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) flushAll(); });
window.addEventListener('pagehide', flushAll);
window.addEventListener('beforeunload', flushAll);
function retryAll() {
  if (syncState !== 'error') return;
  setSync(state.mode === 'remote' ? 'saving' : 'local');
  Array.from(pending.keys()).forEach(p => flush(p));
}
function remote() { return state.mode === 'remote'; }
function saveSettings(next) {
  const p = clone(state.profile); p.settings = next; state.profile = p; save(remote() ? base() : 'local/profile', p, 0);
}
function updateSettings(fn) { const st = clone(settings()); fn(st); saveSettings(st); }
function saveProfile(p, delay) { state.profile = p; applyRole(); save(remote() ? base() : 'local/profile', p, delay); }
