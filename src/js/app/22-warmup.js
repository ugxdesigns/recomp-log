// ---------- 1.6.0 · Warm-up as step 0, fitted to the day ----------
// Before the first exercise: a few minutes of easy cardio, then moves for the muscles the day trains.
// Each move has its own countdown on the same full-screen timer as HIIT. The warm-up sets before heavy lifts stay as they are.
const WU_KEY = 'recomp-warmup';
function warmPref() { try { const v = localStorage.getItem(WU_KEY); return v === 'short' || v === 'off' ? v : 'full'; } catch (e) { return 'full'; } }
function setWarmPref(v) { try { localStorage.setItem(WU_KEY, v); } catch (e) {} }
// [name, seconds, how]
const WU_MOVES = {
  cardioL: ['Easy bike or brisk walk', 120, 'Easy pace. You should be warm and breathing a bit deeper, not out of breath.'],
  cardioU: ['Easy row or brisk walk', 120, 'Easy pace. Get warm and loosen your shoulders.'],
  legSwing: ['Leg swings', 40, 'Hold something for balance. Front to back, then side to side. Switch legs halfway.'],
  hipCircle: ['Hip circles', 30, 'Hands on hips, big slow circles. Change direction halfway.'],
  bwSquat: ['Bodyweight squats', 40, 'Slow and deep, about 10. Knees follow your toes.'],
  bridge: ['Glute bridges', 30, 'Squeeze at the top for a second, about 10.'],
  lunge: ['Walking lunges', 40, 'Long steps, upright chest. About 5 per leg.'],
  armCircle: ['Arm circles', 30, 'Small to big circles. Change direction halfway.'],
  pullApart: ['Band pull-aparts', 40, 'Arms straight, squeeze your shoulder blades. No band? Use a towel and pull it tight.'],
  pushUp: ['Easy push-ups', 40, 'About 10, nice and easy. From your knees is fine.'],
  tRot: ['Open books', 40, 'Lie on your side, knees bent, and rotate your top arm open. Switch sides halfway.'],
  scap: ['Scap pulls or dead hang', 30, 'Hang from a bar and pull your shoulder blades down without bending your arms. No bar? Do wall slides.'],
  hinge: ['Good mornings', 30, 'Hands on your head, push your hips back with a flat back. About 10.'],
  catCow: ['Cat-cow', 30, 'On hands and knees, round then arch your back, slowly.'],
};
const WU_PLANS = {
  lower: { label: 'Lower body', full: ['cardioL', 'legSwing', 'hipCircle', 'bwSquat', 'bridge', 'lunge'], short: ['cardioL', 'legSwing', 'bwSquat', 'bridge'] },
  upper: { label: 'Upper body', full: ['cardioU', 'armCircle', 'pullApart', 'pushUp', 'tRot', 'scap'], short: ['cardioU', 'armCircle', 'pullApart', 'pushUp'] },
  full: { label: 'Full body', full: ['cardioL', 'armCircle', 'legSwing', 'bwSquat', 'pushUp', 'hinge'], short: ['cardioL', 'armCircle', 'bwSquat', 'pushUp'] },
};
// Which warm-up fits a day: by the muscles its lifting exercises train.
function warmKind(day) {
  const lower = ['quads', 'hams', 'glutes', 'calves'], upper = ['chest', 'back', 'shoulders', 'arms'];
  let lo = 0, up = 0;
  (day && day.ex || []).forEach(e => { if (e.load === 'cardio' || e.load === 'hiit') return; const m = muscleOf(e); if (lower.indexOf(m) !== -1) lo++; else if (upper.indexOf(m) !== -1) up++; });
  if (!lo && !up) return null;
  return lo >= up * 2 ? 'lower' : up >= lo * 2 ? 'upper' : 'full';
}
// The warm-up's easy cardio matches the day and what you have: the same machine as the day's cardio, or no machine at home.
function warmCardio(day) {
  const where = state.profile && state.profile.routine && state.profile.routine.build && state.profile.routine.build.where;
  const c = (day && day.ex || []).find(e => e.load === 'hiit' || e.load === 'cardio'), nm = c ? String(c.name || '').toLowerCase() + ' ' + String(c.note || '').toLowerCase() : '';
  if (where && where !== 'gym') return ['March on the spot or easy jumping jacks', 'Easy pace. Get warm and breathing a bit deeper, not out of breath.'];
  if (/bike|rower|row\b/.test(nm)) return ['Easy bike or rower', 'The same machine as your finisher, at an easy pace. Get warm, not out of breath.'];
  if (/treadmill|walk|run/.test(nm)) return ['Easy treadmill walk', 'Flat or a slight incline, easy pace. Get warm, not out of breath.'];
  if (/ski/.test(nm)) return ['Easy ski erg', 'Easy pace. Get warm, not out of breath.'];
  if (/rope/.test(nm)) return ['Easy jump rope', 'Easy skips. Get warm, not out of breath.'];
  return null;
}
function warmSteps(kind, mode, day) {
  const P = WU_PLANS[kind]; if (!P) return [];
  const cc = warmCardio(day);
  return P[mode === 'short' ? 'short' : 'full'].map((k, i) => { const m = WU_MOVES[k]; return { name: i === 0 && cc ? cc[0] : m[0], len: mode === 'short' && i === 0 ? 60 : m[1], how: i === 0 && cc ? cc[1] : m[2] }; });
}
function warmTotal(steps) { return steps.reduce((a, s) => a + s.len, 0); }
const wu = { on: false, steps: [], i: 0, start: 0, paused: 0, t: null, last: -1, kind: '' };
// Offered when a workout starts for the first time today (nothing logged yet).
function maybeWarmup() {
  const pref = warmPref(); if (pref === 'off' || state.readonly) return;
  if (state.date !== todayIso()) return;
  const sess = state.sessions[sessKey()];
  if (sess && (sess.warmDone || hasLogged(sess))) return;
  const day = R.days.find(d => d.key === state.day), kind = warmKind(day); if (!kind) return;
  openWarmup(kind, pref);
}
function openWarmup(kind, mode) {
  hideTimer();
  Object.assign(wu, { on: true, kind: kind, steps: warmSteps(kind, mode, R.days.find(d => d.key === state.day)), i: 0, start: Date.now(), paused: 0, last: -1, ready: true });
  try { const AC = window.AudioContext || window.webkitAudioContext; if (AC) { timer.audio = timer.audio || new AC(); if (timer.audio.state === 'suspended') timer.audio.resume(); } } catch (e) {}
  $('#wu-name').textContent = 'Warm-up · ' + WU_PLANS[kind].label;
  const el = $('#wu'); el.hidden = false; document.body.classList.add('iv-open');
  requestAnimationFrame(() => el.classList.add('on'));
  wuNative(); wuTick();
  const n = el.querySelector('[data-wu="go"]'); if (n) n.focus();
}
function wuLeft() { const s = wu.steps[wu.i]; if (!s) return 0; if (wu.ready) return s.len; return s.len - (((wu.paused || Date.now()) - wu.start) / 1000); }
// Each move waits on "Get ready" until Start is tapped, so there's time to get into position.
function wuStart() { wu.ready = false; wu.paused = 0; wu.start = Date.now(); wuNative(); wuTick(); }
// go: true starts the move right away (you tapped Next while moving); otherwise it waits on Get ready.
function wuGo(i, go) {
  if (i >= wu.steps.length) { wuDone(); return; }
  wu.i = Math.max(0, i); wu.start = Date.now(); wu.paused = 0; wu.ready = !go;
  wuNative(); wuTick();
}
function wuTick() {
  clearTimeout(wu.t); if (!wu.on) return;
  let left = wuLeft();
  let late = false;
  if (left <= 0 && !wu.paused && !wu.ready) { late = document.hidden || left < -2; wu.i++; if (wu.i >= wu.steps.length) { wuDone(); return; } wu.ready = true; wuNative(); left = wuLeft(); }
  const s = wu.steps[wu.i], n = wu.steps.length;
  if (wu.last !== wu.i) {
    if (wu.last !== -1 && !late) { ivBeep(true); try { if (navigator.vibrate) navigator.vibrate([200, 80, 200]); } catch (e) {} }
    wu.last = wu.i; $('#wu-sr').textContent = 'Move ' + (wu.i + 1) + ' of ' + n + ': ' + s.name + (wu.ready ? '. Get ready, tap Start.' : '');
  }
  $('#wu').classList.toggle('ready', !!wu.ready);
  $('#wu-round').textContent = 'Move ' + (wu.i + 1) + ' of ' + n + (wu.ready ? ' · Get ready' : '');
  $('#wu-phase').textContent = s.name;
  $('#wu-clock').textContent = fmtClock(Math.max(0, left));
  $('#wu-hint').textContent = s.how;
  const done = warmTotal(wu.steps.slice(0, wu.i)) + (s.len - Math.max(0, left)), tot = warmTotal(wu.steps);
  $('#wu-fill').style.width = Math.min(100, done / tot * 100) + '%';
  const nx = wu.steps[wu.i + 1];
  $('#wu-total').textContent = (nx ? 'Next: ' + nx.name + ' · ' : 'Last one · ') + fmtClock(tot - done) + ' left';
  const pb = $('#wu [data-wu="pause"]'); pb.hidden = !!wu.ready; pb.textContent = wu.paused ? 'Resume' : 'Pause'; pb.setAttribute('aria-pressed', String(!!wu.paused));
  $('#wu [data-wu="prev"]').disabled = wu.i === 0;
  const last = wu.i === n - 1, gb = $('#wu [data-wu="go"]');
  gb.textContent = wu.ready ? 'Start' : last ? 'Done' : 'Next';
  const sk = $('#wu [data-wu="skipmove"]'); sk.hidden = !wu.ready; sk.textContent = last ? 'Finish' : 'Skip move';
  if (!wu.paused && !wu.ready) wu.t = setTimeout(wuTick, 200);
}
// Lock screen: an alert at every move, so it works with the screen off.
function wuNative() {
  if (!(NA && NA.native && NA.intervalStart)) return;
  if (wu.paused || wu.ready) { NA.intervalStop(); return; }
  // One alert: the end of this move (the next one waits for Start).
  const at = wu.start + Math.max(0, wuLeft()) * 1000, nx = wu.steps[wu.i + 1];
  NA.intervalStart(at, 'Warm-up · ' + wu.steps[wu.i].name, [nx ? { at: at, title: 'Next: ' + nx.name, body: 'Tap Start when you’re in position' } : { at: at, title: 'Warm-up done', body: 'Open Recomp Log for your first exercise' }]);
}
function wuClose() {
  clearTimeout(wu.t); wu.on = false;
  const el = $('#wu'); el.classList.remove('on'); el.hidden = true; document.body.classList.remove('iv-open');
  if (NA && NA.native && NA.intervalStop) NA.intervalStop();
}
function wuDone(skipped) {
  wuClose();
  const prev = (state.sessions[sessKey()] || {}).warmDone;
  updateSession(s => { s.warmDone = skipped ? (prev === true ? true : 'skipped') : true; });
  renderLog(true);
  if (!skipped) { ui.flash = 'Warmed up. First exercise next.'; renderNotice(); setTimeout(() => { ui.flash = ''; renderNotice(); }, 3000); }
}
function wuOpen() { return wu.on; }
// Step 0 in the exercise list: always there to start (or do again), like the other exercises.
function warmRowHtml() {
  if (warmPref() === 'off' || state.readonly) return '';
  const day = R.days.find(d => d.key === state.day), kind = warmKind(day); if (!kind) return '';
  const sess = state.sessions[sessKey()], st = sess && sess.warmDone, mode = warmPref();
  const mins = Math.round(warmTotal(warmSteps(kind, mode, day)) / 60);
  if (st === true && ui.focus) return '';
  return '<div class="card wu-row' + (st === true ? ' done' : '') + '"><span class="wu-ic" aria-hidden="true">' + (st === true ? '✓' : '0') + '</span><div><b>Warm-up · ' + WU_PLANS[kind].label + '</b><small>'
    + (st === true ? 'Done' : st === 'skipped' ? 'Skipped · ' + mins + ' min' : mins + ' min, before your first exercise') + '</small></div>'
    + '<button type="button" class="btn ' + (st === true ? 'sec' : '') + '" data-wu-start="1">' + (st === true ? 'Again' : 'Start') + '</button></div>';
}
function bindWarmup() {
  $('#wu').addEventListener('click', e => {
    const b = e.target.closest('[data-wu]'); if (!b || !wu.on) return;
    const a = b.dataset.wu;
    if (a === 'skip') wuDone(true);
    else if (a === 'go') { if (wu.ready) wuStart(); else wuGo(wu.i + 1, true); }
    else if (a === 'skipmove') wuGo(wu.i + 1);
    else if (a === 'prev') wuGo(wu.i - 1);
    else if (a === 'pause') { if (wu.paused) { wu.start += Date.now() - wu.paused; wu.paused = 0; } else wu.paused = Date.now(); wuNative(); wuTick(); }
  });
  document.addEventListener('click', e => {
    const lub = e.target.closest('[data-liftunit-set]'); if (lub) { updateSettings(st => { st.liftUnit = lub.dataset.liftunitSet; }); renderProfile(); logSig = ''; return; }
    const b = e.target.closest('[data-warm-set]'); if (b) { setWarmPref(b.dataset.warmSet); renderProfile(); logSig = ''; return; }
    if (e.target.closest('[data-wu-start]')) { const day = R.days.find(d => d.key === state.day), k = warmKind(day); if (k) openWarmup(k, warmPref() === 'short' ? 'short' : 'full'); }
  });
}
function warmCardHtml() {
  const p = warmPref(), lu = settings().liftUnit === 'lb' ? 'lb' : 'kg';
  return '<div class="card"><div class="set-line"><div><b>Weights in</b><small>For every exercise, unless you pick a unit on its card</small></div><div class="seg" role="group" aria-label="Weights in">'
    + ['kg', 'lb'].map(u => '<button type="button" data-liftunit-set="' + u + '" aria-pressed="' + (lu === u) + '">' + u + '</button>').join('') + '</div></div></div>'
    + '<div class="card"><div class="set-line"><div><b>Warm-up</b><small>Guided warm-up before your first exercise, fitted to the day</small></div><div class="seg" role="group" aria-label="Warm-up">'
    + [['full', 'Full · 6 min'], ['short', 'Short · 3 min'], ['off', 'Off']].map(o => '<button type="button" data-warm-set="' + o[0] + '" aria-pressed="' + (p === o[0]) + '">' + o[1] + '</button>').join('') + '</div></div></div>';
}
