// ---------- rest timer ----------
const timer = { end: 0, total: 0, t: null, next: '', audio: null, osc: null, sound: true, doneShown: false };
try { timer.sound = localStorage.getItem('recomp-timer-sound') !== 'off'; } catch (e) {}
// Seconds of rest after a set: the exercise's own setting, else a default by type:
// barbell main lifts 2:30, other main lifts 2:00, bodyweight/assisted/carries 1:30, timed holds 1:00, the rest 1:15.
function restFor(ex) {
  if (ex.rest > 0) return ex.rest;
  if (ex.load === 'cardio' || ex.load === 'hiit') return 0;
  if (ex.kind === 'main') return ex.load === 'barbell' ? 150 : 120;
  if (ex.load === 'bw' || ex.load === 'assist' || ex.load === 'carry') return 90;
  if (ex.load === 'time') return 60;
  return 75;
}
function fmtClock(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
// What comes after the set just logged: the next open set of this exercise, else the next exercise.
function nextUp(exId) {
  const deload = isDeload(state.date, G);
  const what = (ex, c, i) => {
    const sg = c.plan.sets[i], a = c.saved[i] || {};
    const w = a.w != null ? a.w : sg.w, r = a.r != null ? a.r : sg.r;
    const reps = r != null ? r + (repSuffix(ex) || ' reps') : '';
    if (ex.load === 'cardio') return (w ? fmtKg(w) + ' km in ' : '') + (r != null ? r + ' min' : '');
    if (noWeight(ex)) return reps;
    if (needsWeight(ex) && w == null) return 'pick a weight' + (reps ? ' for ' + reps : '');
    return (w > 0 ? fmtKg(w) + ' ' + c.unit + ' × ' : (ex.load === 'bw' || ex.load === 'time' ? '' : '')) + reps;
  };
  const describe = (ex, c, i) => rowLabel(ex, i, c.n) + ' · ' + what(ex, c, i);
  const ex = R.ex[exId]; const c = cardCtx(ex, deload);
  const dp = dayPlan(state.day); const ids = orderedIds(dp, { noSkipped: true });
  if (ids.indexOf(exId) !== -1) for (let i = 0; i < c.n; i++) if (!isResolved(c.saved[i])) return describe(ex, c, i);
  const at = ids.indexOf(exId);
  for (let k = 1; k <= ids.length; k++) {
    const id = ids[(at + k) % ids.length]; if (id === exId) continue;
    const e2 = R.ex[id]; const c2 = cardCtx(e2, deload);
    for (let i = 0; i < c2.n; i++) if (!isResolved(c2.saved[i])) return (e2.name || 'Next exercise') + ', ' + (i === 0 ? what(e2, c2, i) : describe(e2, c2, i).toLowerCase());
  }
  return '';
}
// After a skip, a later or an equipment change, point the running timer's "Next" at the new order.
function retarget() {
  if (!timer.end || !timer.exId || !R.ex[timer.exId]) return;
  timer.next = nextUp(timer.exId) || ''; persistTimer(); renderTimer((timer.end - Date.now()) / 1000);
}
function startRest(ex) {
  timer.exId = ex.id;
  const next = nextUp(ex.id);
  if (!next) { showFinished(); return; }
  const secs = restFor(ex); if (!secs) return;
  timer.total = secs; timer.base = secs; timer.end = Date.now() + secs * 1000; timer.next = next; timer.doneShown = false;
  persistTimer(); armSound(); tick(); nativeRest(); keepBtn();
}
function showFinished() {
  clearTimeout(timer.t); stopBeep(); timer.end = 0; persistTimer(); nativeRestStop();
  const bar = $('#rest'); bar.hidden = false; bar.classList.add('over'); document.body.classList.add('resting');
  $('#rest-label').textContent = 'Workout done'; $('#rest-clock').textContent = '✓';
  $('#rest-next').textContent = 'Every set is logged. Rate it below.'; $('#rest-fill').style.width = '100%';
  bar.querySelectorAll('[data-rest="minus"],[data-rest="plus"]').forEach(b => { b.hidden = true; });
  timer.t = setTimeout(hideTimer, 8000);
}
// Sound has to be unlocked inside a tap, so the beep is scheduled ahead when the set is logged.
function armSound() {
  if (!timer.sound) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    timer.audio = timer.audio || new AC();
    if (timer.audio.state === 'suspended') timer.audio.resume();
    scheduleBeep();
  } catch (e) {}
}
// With the app in the background the phone's own alert sounds instead (no double beep, no late one).
document.addEventListener('visibilitychange', () => { if (document.hidden) stopBeep(); else if (timer.end && timer.end > Date.now() + 300) scheduleBeep(); });
function stopBeep() { if (timer.osc) { timer.osc.forEach(o => { try { o.stop(); } catch (e) {} }); timer.osc = null; } }
function scheduleBeep() {
  stopBeep();
  try {
    if (!timer.audio || !timer.sound || !timer.end) return;
    const ctx = timer.audio; const at = ctx.currentTime + Math.max(0.05, (timer.end - Date.now()) / 1000);
    timer.osc = [0, 0.25, 0.5].map((d, k) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = k === 2 ? 1175 : 880;
      g.gain.setValueAtTime(0.0001, at + d); g.gain.exponentialRampToValueAtTime(0.7, at + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + d + 0.2);
      o.connect(g); g.connect(ctx.destination); o.start(at + d); o.stop(at + d + 0.22);
      return o;
    });
  } catch (e) {}
}
function tick() {
  clearTimeout(timer.t);
  if (!timer.end) return;
  const left = (timer.end - Date.now()) / 1000;
  renderTimer(left);
  if (left > 0) timer.t = setTimeout(tick, 250);
  else if (!timer.doneShown) {
    timer.doneShown = true;
    goPendingFocus();
    // Buzz only if it's on time: coming back to the app later, the phone's own alert already went off.
    if (!document.hidden && Date.now() - timer.end < 2000) { try { if (navigator.vibrate) navigator.vibrate([400, 150, 400]); } catch (e) {} }
    $('#rest-sr').textContent = 'Rest done. ' + (timer.next ? 'Next: ' + timer.next : '');
    timer.t = setTimeout(hideTimer, 45000);
  }
}
function renderTimer(left) {
  const bar = $('#rest');
  bar.hidden = false; document.body.classList.add('resting');
  bar.classList.toggle('over', left <= 0);
  bar.querySelectorAll('[data-rest="minus"],[data-rest="plus"]').forEach(b => { b.hidden = false; });
  $('#rest-label').textContent = left > 0 ? 'Rest' : 'Rest done, go';
  $('#rest-clock').textContent = left > 0 ? fmtClock(left) : '0:00';
  $('#rest-next').textContent = timer.next ? 'Next: ' + timer.next : '';
  $('#rest-fill').style.width = (left > 0 ? Math.min(100, (1 - left / timer.total) * 100) : 100) + '%';
  const sb = bar.querySelector('[data-rest="sound"]'); sb.textContent = timer.sound ? 'Sound on' : 'Sound off'; sb.setAttribute('aria-pressed', String(timer.sound));
}
function adjustRest(d) {
  if (!timer.end) return;
  const now = Date.now();
  timer.end = Math.max(now + 1000, timer.end + d * 1000);
  timer.total = Math.max(5, timer.total + d);
  timer.doneShown = false; persistTimer(); scheduleBeep(); tick(); nativeRest(); keepBtn();
}
// After −15s/+15s: offer to make that the rest time for this exercise from now on.
function keepBtn() {
  const b = $('#rest [data-rest="keep"]'); if (!b) return;
  const ex = timer.exId && R.ex[timer.exId];
  const show = ex && timer.base && timer.total !== timer.base && timer.total !== restFor(ex);
  b.hidden = !show;
  if (show) b.textContent = 'Always rest ' + fmtClock(timer.total) + ' on ' + (ex.name || 'this exercise');
}
function keepRest() {
  const ex = timer.exId && R.ex[timer.exId]; if (!ex) return;
  const secs = Math.max(15, Math.min(900, timer.total)), id = ex.id, bid = baseIdOf(ex.id);
  mutateRoutine(r => { r.days.forEach(d => (d.ex || []).forEach(x => { if (x.id === id || x.id === bid) x.rest = secs; })); }, false);
  timer.base = secs; keepBtn();
  const b = $('#rest [data-rest="keep"]'); if (b) { b.hidden = false; b.textContent = 'Saved: ' + fmtClock(secs) + ' rest on ' + (ex.name || 'this exercise'); b.disabled = true; setTimeout(() => { b.disabled = false; keepBtn(); }, 2500); }
}
function hideTimer() {
  clearTimeout(timer.t); timer.end = 0; timer.base = 0; stopBeep(); persistTimer(); nativeRestStop();
  const kb = $('#rest [data-rest="keep"]'); if (kb) kb.hidden = true;
  $('#rest').hidden = true; document.body.classList.remove('resting');
  goPendingFocus();
}
function persistTimer() { try { if (timer.end) localStorage.setItem('recomp-timer', JSON.stringify({ end: timer.end, total: timer.total, next: timer.next, exId: timer.exId })); else localStorage.removeItem('recomp-timer'); } catch (e) {} }
function restoreTimer() {
  try {
    const t = JSON.parse(localStorage.getItem('recomp-timer') || 'null');
    if (t && t.end > Date.now() - 30000) { timer.end = t.end; timer.total = t.total; timer.next = t.next; timer.exId = t.exId; timer.doneShown = t.end <= Date.now(); tick(); nativeRest(); }
  } catch (e) {}
}
function bindTimer() {
  $('#rest').addEventListener('click', e => {
    const b = e.target.closest('button[data-rest]'); if (!b) return;
    const a = b.dataset.rest;
    if (a === 'minus') adjustRest(-15);
    else if (a === 'plus') adjustRest(15);
    else if (a === 'skip') hideTimer();
    else if (a === 'keep') keepRest();
    else if (a === 'sound') {
      timer.sound = !timer.sound;
      try { localStorage.setItem('recomp-timer-sound', timer.sound ? 'on' : 'off'); } catch (x) {}
      if (timer.sound) armSound(); else stopBeep();
      b.textContent = timer.sound ? 'Sound on' : 'Sound off'; b.setAttribute('aria-pressed', String(timer.sound));
    }
  });
}
