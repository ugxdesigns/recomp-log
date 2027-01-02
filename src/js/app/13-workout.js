// ---------- Today card and focused workout ----------
function exDone(id) { const ex = R.ex[id]; if (!ex) return true; const c = cardCtx(ex, isDeload(state.date, G)); return c.complete; }
function focusIds() { const dp = dayPlan(state.day); return dp ? orderedIds(dp).filter(id => R.ex[id]) : []; }
// Where an exercise stands today: done, skipped, put off for later, or still to do.
function exState(id) {
  if (exDone(id)) return 'done';
  const b = baseIdOf(id);
  if (skipIds().indexOf(b) !== -1) return 'skip';
  if (laterIds().indexOf(b) !== -1) return 'later';
  return 'todo';
}
// The next exercise to do: the next one still to do after `fromId`, then any earlier one, then ones put off for later. Null = nothing left.
// The other exercise in this one's superset, as it appears in today's workout (null if none or it's finished).
function ssPartnerId(exId) {
  if (!exId) return null;
  const pb = pairedBase(baseIdOf(exId)); if (!pb) return null;
  const id = focusIds().find(x => baseIdOf(x) === pb);
  return id && exState(id) === 'todo' ? id : null;
}
function setsDone(id) { const ex = R.ex[id]; if (!ex) return 0; return cardCtx(ex, isDeload(state.date, G)).doneN; }
function nextPendingId(fromId) {
  const ids = focusIds(), fb = fromId ? baseIdOf(fromId) : null;
  const sp = fromId ? ssPartnerId(fromId) : null; if (sp) return sp;
  const i = fb ? ids.findIndex(x => baseIdOf(x) === fb) : -1;
  const todo = ids.filter((x, k) => exState(x) === 'todo' && baseIdOf(x) !== fb);
  const after = todo.find(x => ids.indexOf(x) > i);
  if (after) return after;
  if (todo.length) return todo[0];
  const later = ids.filter(x => exState(x) === 'later' && baseIdOf(x) !== fb);
  return later.length ? later[0] : null;
}
function curFocusId() {
  const ids = focusIds(); if (!ids.length) return null;
  const hit = ui.fId ? ids.find(x => baseIdOf(x) === ui.fId) : null;
  return hit || ids[0];
}
function setFocusId(id) { ui.fId = id ? baseIdOf(id) : null; ui.fIdx = Math.max(0, focusIds().indexOf(id)); if (id) ui.expanded[id] = true; }
function startFocus() {
  const ids = focusIds(); if (!ids.length) return;
  ui.focus = true; ui.wrap = false; ui.pendingFocus = null;
  const cur = ui.fId ? ids.find(x => baseIdOf(x) === ui.fId) : null;
  const pick = cur && exState(cur) === 'todo' ? cur : nextPendingId(null);
  if (pick) setFocusId(pick); else { setFocusId(ids[0]); ui.wrap = true; }
  renderLog(true); window.scrollTo(0, 0);
}
function goPendingFocus() {
  if (ui.pendingFocus == null) return;
  const id = ui.pendingFocus; ui.pendingFocus = null;
  if (ui.focus && state.view === 'log') { if (id === 'wrap') showWrap(); else focusOn(id); }
}
function focusOn(id) {
  ui.pendingFocus = null; ui.wrap = false;
  const ids = focusIds(), from = ids.indexOf(curFocusId()), to = ids.indexOf(id);
  setFocusId(id); renderLog(true); window.scrollTo(0, 0);
  const card = document.querySelector('#log-cards .cur');
  if (card && from !== to) { card.classList.add(to < from ? 'in-prev' : 'in-next'); setTimeout(() => card.classList.remove('in-prev', 'in-next'), 400); }
}
function focusTo(i) {
  const ids = focusIds(); if (!ids.length) return;
  if (i >= ids.length) { showWrap(); return; }
  focusOn(ids[Math.max(0, i)]);
}
// Move on after the current exercise is finished, skipped or put off. Waits for a running rest first.
function advanceFocus(fromId, waitRest) {
  const nx = nextPendingId(fromId);
  const target = nx || 'wrap';
  if (waitRest && timer.end && timer.end > Date.now()) { ui.pendingFocus = target; applyFocus(); return; }
  if (nx) focusOn(nx); else showWrap();
}
function showWrap() {
  ui.pendingFocus = null; ui.wrap = true; ui.focus = true;
  renderLog(true); window.scrollTo(0, 0);
}
function finishFocus() {
  ui.focus = false; ui.wrap = false; ui.finished = true; ui.pendingFocus = null;
  if (timer.end) hideTimer();
  const rr = remGet(); if (rr.train.on) applyReminders(false);
  renderLog(true);
  const r = $('#done-card'); if (r) r.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
}
function applyFocus() {
  const on = !!ui.focus && state.view === 'log';
  $('#view-log').classList.toggle('focus', on);
  $('#view-log').classList.toggle('wrapup', on && !!ui.wrap);
  document.body.classList.toggle('focusing', on);
  $('#focusbar').hidden = !on;
  const cards = Array.from(document.querySelectorAll('#log-cards [data-card]'));
  cards.forEach(c => c.classList.remove('cur'));
  renderIntro();
  if (!on) { $('#fx-after').innerHTML = ''; $('#fx-tip').innerHTML = ''; if (state.view && TITLES[state.view]) setTitle(state.view); return; }
  const ids = focusIds(); const n = ids.length;
  if (!n) { ui.focus = false; applyFocus(); return; }
  const id = curFocusId(); ui.fIdx = ids.indexOf(id);
  if (!ui.wrap) { const card = cards.find(c => c.dataset.card === id); if (card) card.classList.add('cur'); }
  $('#brand').textContent = (dayPlan(state.day).name || 'Workout');
  const st = ids.map(exState);
  const nDone = st.filter(x => x === 'done').length;
  $('#fx-count').textContent = ui.wrap ? 'Wrap up · ' + nDone + ' of ' + n + ' done' : 'Exercise ' + (ui.fIdx + 1) + ' of ' + n;
  const cnt = { done: 0, later: 0, skip: 0, todo: 0 }; st.forEach(x => { cnt[x]++; });
  $('#fx-prog').setAttribute('role', 'img');
  $('#fx-prog').setAttribute('aria-label', cnt.done + ' done, ' + cnt.todo + ' to do' + (cnt.later ? ', ' + cnt.later + ' for later' : '') + (cnt.skip ? ', ' + cnt.skip + ' skipped' : ''));
  $('#fx-prog').innerHTML = ids.map((x, i) => '<i class="' + st[i] + (!ui.wrap && i === ui.fIdx ? ' cur' : '') + '" title="' + esc(R.ex[x].name || '') + '"></i>').join('');
  $('#fx-prev').disabled = !ui.wrap && ui.fIdx === 0;
  $('#fx-next').disabled = !!ui.wrap;
  const pend = ui.pendingFocus;
  const nx = pend && pend !== 'wrap' ? ids.find(x => baseIdOf(x) === pend) : (pend === 'wrap' ? null : nextPendingId(id));
  const curSt = exState(id);
  const left = st.filter(x => x === 'todo' || x === 'later').length;
  let html = '';
  if (ui.wrap) {
    const laterL = ids.filter(x => exState(x) === 'later'), todoL = ids.filter(x => exState(x) === 'todo');
    html = (todoL.length + laterL.length ? '<div class="card wrap-left"><b>Not done yet</b>' + todoL.concat(laterL).map(x => '<div class="wl-row"><span>' + esc(R.ex[x].name) + (exState(x) === 'later' ? ' <small class="muted">· later</small>' : '') + '</span><button type="button" class="btn ghost later-btn now" data-fx="go" data-id="' + esc(baseIdOf(x)) + '">Do now</button></div>').join('') + '<p class="muted small" style="margin:8px 0 0">Finish anyway and these stay unlogged for today.</p></div>' : '')
      + '<button type="button" class="btn big" data-fx="finish">Finish workout</button>'
      + '<button type="button" class="btn sec big2" data-addtoday="1">+ Add an exercise</button>';
  } else if (nx) {
    const go = curSt !== 'todo';
    html = '<button type="button" class="btn big' + (go ? '' : ' alt') + '" data-fx="go" data-id="' + esc(baseIdOf(nx)) + '">Next: ' + esc(R.ex[nx].name || 'Next exercise') + ' ›</button>'
      + (pend ? '<p class="muted small fx-wait">Moves on when your rest ends. Tap to go now.</p>' : '');
  } else {
    html = '<button type="button" class="btn big' + (curSt === 'todo' ? ' alt' : '') + '" data-fx="wrap">' + (curSt === 'todo' ? 'Wrap up' : 'Wrap up workout') + ' ›</button>'
      + (pend ? '<p class="muted small fx-wait">Moves on when your rest ends. Tap to go now.</p>' : '');
  }
  if (!ui.wrap && left > (curSt === 'todo' || curSt === 'later' ? 1 : 0) && nDone > 0) html += '<button type="button" class="btn sec big2" data-fx="wrap">End workout now</button>';
  if (!ui.wrap && curSt === 'done') { const bl = bestLine(R.ex[id]); html = bl + html; if (bl && !(ui.cheered || {})[id]) { ui.cheered = ui.cheered || {}; ui.cheered[id] = true; setTimeout(() => celebrate(document.querySelector('#fx-after .pr-banner')), 60); } }
  if (ui.wrap) { const bs = sessionBests(); if (bs.length) html = '<div class="pr-banner" role="status"><span class="pr-star" aria-hidden="true">★</span><span><b>' + bs.length + ' new best' + (bs.length === 1 ? '' : 's') + ' today</b><small>' + bs.map(x => esc(x.name)).join(', ') + '</small></span></div>' + html; }
  $('#fx-after').innerHTML = '<div class="fx-after">' + html + '</div>';
  $('#fx-tip').innerHTML = tipSeen('focus') ? '' : '<div class="coach"><span><b>Tip:</b> the blue numbers are your target. Tap ✓ to log a set as shown, or change a number first. Enter 0 reps and tap ✓ to skip a set.</span><button type="button" class="linklike" data-tip-close="focus">OK</button></div>';
}
// "Last week" recap: shown on Today for the first days of a new week until dismissed.
function renderRecap() {
  const el = $('#recap-card'); if (!el) return;
  const cw = weekOf(todayIso(), G.start) || 0, key = 'recomp-recap-' + (G.start || '') + '-' + (cw - 1);
  let seen = false; try { seen = localStorage.getItem(key) === '1'; } catch (e) {}
  if (cw < 2 || seen || ui.focus || state.date !== todayIso()) { el.innerHTML = ''; return; }
  const wdays = daysBetween(weekRange(cw, G.start)[0], todayIso());
  if (wdays > 2) { el.innerHTML = ''; return; }
  const r = weekRecap(cw - 1), goal = weeklyGoal(), sk = weekStreak();
  if (!r.st.sessions && !r.n) { el.innerHTML = ''; return; }
  const u = state.profile && state.profile.bodyUnit === 'lb' ? 'lb' : 'kg';
  const dwTxt = r.dw == null ? '' : (Math.abs(r.dw) < 0.05 ? 'Weight steady' : 'Weight ' + signed(u === 'lb' ? r.dw * 2.20462 : r.dw, 1) + ' ' + u);
  const msg = r.st.sessions >= goal ? 'You hit your goal of ' + goal + '.' : r.st.sessions ? (goal - r.st.sessions) + ' short of your goal of ' + goal + '. A fresh week starts now.' : 'No workouts logged. A fresh week starts now.';
  el.innerHTML = '<section class="card recap" aria-label="Last week"><div class="recap-h"><h3>Last week</h3><button type="button" class="linklike" data-recap-close="' + esc(key) + '">Got it</button></div>'
    + '<div class="recap-row"><div><b class="num">' + r.st.sessions + '<small>/' + goal + '</small></b><span>workouts</span></div><div><b class="num">' + r.st.total + '</b><span>sets</span></div><div><b class="num">' + r.bests + '</b><span>new bests</span></div>'
    + (sk.weeks ? '<div><b class="num">' + sk.weeks + '</b><span>week streak</span></div>' : '') + '</div>'
    + '<p class="small muted" style="margin:8px 0 0">' + esc(msg) + (dwTxt ? ' ' + esc(dwTxt) + '.' : '') + '</p></section>';
}
function renderToday(info) {
  const dp = dayPlan(state.day); if (!dp) return;
  const wk = weekOf(state.date, G.start), tw = totalWeeks(G), dl = isDeload(state.date, G);
  const isToday = state.date === todayIso();
  $('#today-eyebrow').textContent = (isToday ? 'Today' : fmtDate(state.date, true)) + (wk > 0 && wk <= tw ? ' · Week ' + wk + ' of ' + tw : '') + (dl ? ' · Deload' : '');
  const goal = weeklyGoal(), nDone = info.nDone;
  const grewTo = ui.lastDots != null && nDone > ui.lastDots ? nDone : 0; ui.lastDots = nDone;
  // The how-to line under the exercise list is only needed for the first few workouts.
  const lh = document.querySelector('.log-help'); if (lh) lh.hidden = Object.keys(state.sessions).filter(k => { const x = state.sessions[k]; return x && x.ex && Object.keys(x.ex).length; }).length >= 3;
  const sk = weekStreak();
  $('#week-dots').innerHTML = '<span class="wd-l">This week</span>' + Array.from({ length: goal }, (_, i) => '<i class="' + (i < nDone ? 'on' : '') + (grewTo && i === grewTo - 1 ? ' pop' : '') + '"></i>').join('') + '<span class="wd-n num">' + nDone + '/' + goal + '</span>'
    + (sk.weeks >= 2 ? '<span class="wd-streak" title="Weeks in a row with your workout goal met">🔥 ' + sk.weeks + ' wk</span>' : '');
  $('#week-dots').setAttribute('aria-hidden', 'false'); $('#week-dots').setAttribute('role', 'img');
  $('#week-dots').setAttribute('aria-label', 'This week: ' + nDone + ' of ' + goal + ' workouts' + (sk.weeks >= 2 ? ', ' + sk.weeks + '-week streak' : ''));
  renderNudge(); renderQuickWeigh();
  updateWidget(info);
  // New badges show once the workout is over and rated (never mid-workout, never over the rating card).
  // A workout that's never rated shows them the next time the app opens on another day.
  const curS = state.sessions[sessKey()], midWorkout = !!(curS && hasLogged(curS) && !curS.rating && state.date === todayIso());
  clearTimeout(ui.badgeT); if (!ui.focus && !midWorkout && !$('#perm-screen')) ui.badgeT = setTimeout(() => { if (!$('#perm-screen')) checkBadges(); }, 700);
  // Pro (after launch): the paywall may show on its own after the 3rd rated workout, once a week at most.
  clearTimeout(ui.pwT); if (!ui.focus && !midWorkout) ui.pwT = setTimeout(maybePaywall, 3000);
  const btn = $('#start-btn');
  const total = info.total, n = info.n, any = info.any;
  btn.hidden = !total;
  btn.classList.toggle('done', total > 0 && n >= total);
  btn.textContent = !total ? '' : n >= total ? 'Done ✓ · Review' : any ? 'Resume workout' : 'Start workout';
  const dc = $('#done-card');
  if (total && n >= total && any) {
    const s = state.sessions[sessKey()] || { ex: {} };
    let sets = 0, vol = 0, volU = null;
    Object.keys(s.ex || {}).forEach(id => { (s.ex[id].sets || []).filter(isDoneSet).forEach(x => { sets++; if (x.w > 0) { vol += toKg(x.w, x.u) * x.r; } }); });
    const bu = bodyU();
    dc.innerHTML = '<section class="card donecard"><div class="dc-ico">✓</div><div><h3>Workout complete</h3><p class="muted small">' + n + ' exercise' + (n === 1 ? '' : 's') + ' · ' + sets + ' sets' + (vol > 0 ? ' · ' + Math.round(fromKg(vol, bu)).toLocaleString() + ' ' + bu + ' lifted' : '') + (function () { const k = sessionBests().length; return k ? ' · ★ ' + k + ' new best' + (k === 1 ? '' : 's') : ''; })() + '</p><p class="small">' + (s.rating ? 'Rated. Nice work.' : 'Rate it below so next time’s suggestions fit.') + '</p></div></section>';
  } else dc.innerHTML = '';
}
function bindToday() {
  $('#start-btn').addEventListener('click', () => { if (!state.readonly) { const cs = state.sessions[sessKey()]; if (!(cs && cs.startAt) && state.date === todayIso()) updateSession(x => { x.startAt = new Date().toISOString(); }); } startFocus(); maybeWarmup(); });
  $('#fx-prev').addEventListener('click', () => { if (ui.wrap) focusTo(focusIds().length - 1); else focusTo(ui.fIdx - 1); });
  $('#fx-next').addEventListener('click', () => focusTo(ui.fIdx + 1));
  $('#fx-close').addEventListener('click', () => { ui.focus = false; ui.wrap = false; ui.pendingFocus = null; renderLog(true); });
  $('#fx-after').addEventListener('click', e => {
    const b = e.target.closest('[data-fx]'); if (!b) return;
    const f = b.dataset.fx;
    if (f === 'go') {
      const id = focusIds().find(x => baseIdOf(x) === b.dataset.id); if (!id) return;
      if (ui.wrap || exState(id) === 'later') updateSession(sess => { sess.later = (sess.later || []).filter(x => x !== b.dataset.id); });
      focusOn(focusIds().find(x => baseIdOf(x) === b.dataset.id));
    } else if (f === 'wrap') showWrap();
    else finishFocus();
  });
  document.addEventListener('click', e => {
    const rc = e.target.closest('[data-recap-close]'); if (rc) { try { localStorage.setItem(rc.dataset.recapClose, '1'); } catch (x) {} renderRecap(); return; }
    const c = e.target.closest('[data-tip-close]'); if (c) { tipDone(c.dataset.tipClose); applyFocus(); renderIntro(); return; }
    const h = e.target.closest('[data-go="help"]'); if (h) { ui.howOpen = true; go('profile'); setTimeout(() => { const x = $('#howto'); if (x) x.scrollIntoView({ block: 'start' }); }, 60); }
  });
  bindProfile();
  bindReminders();
  $('#day-change').addEventListener('click', openDaySheet);
  $('#day-title-btn').addEventListener('click', openDaySheet);
  $('#day-sheet').addEventListener('click', e => { if (e.target.closest('[data-sheet-close]')) closeDaySheet(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#day-sheet').hidden) closeDaySheet(); });
}
function openDaySheet() {
  renderDayChips();
  const sh = $('#day-sheet'); sh.hidden = false; document.body.classList.add('sheet-open');
  requestAnimationFrame(() => sh.classList.add('on'));
  const cur = sh.querySelector('button[aria-pressed="true"]') || sh.querySelector('button[data-day]'); if (cur) cur.focus();
}
function closeDaySheet() {
  const sh = $('#day-sheet'); if (sh.hidden) return;
  sh.classList.remove('on'); document.body.classList.remove('sheet-open');
  setTimeout(() => { sh.hidden = true; }, reduceMotion() ? 0 : 180);
  const t = $('#day-change'); if (t && state.view === 'log') t.focus();
}
