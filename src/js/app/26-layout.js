// ---------- 1.7.0 · Layout: Progress has Lifts · Body · Achievements; a quick weigh-in on Today ----------
function bodyShown() { return state.view === 'progress' && ui.ptab === 'body'; }
function renderProgressPane() {
  const t = ui.ptab || 'lifts';
  ['lifts', 'body', 'ach'].forEach(k => { const on = k === t; $('#pane-' + k).hidden = !on; const b = $('#ptab-' + k); b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
  if (t === 'body') renderBody();
  else if (t === 'ach') { ui.badgesOpen = true; $('#ach-root').innerHTML = badgesCardHtml(); }
  else { renderRecap(); renderProgress(); }
}
function bindLayout() {
  const topEl = $('#top'), onScroll = () => topEl.classList.toggle('scrolled', window.scrollY > 4);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const tabs = $('.ptabs');
  tabs.addEventListener('click', e => { const b = e.target.closest('[data-ptab]'); if (!b) return; ui.ptab = b.dataset.ptab; renderProgressPane(); window.scrollTo(0, 0); });
  tabs.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const ks = ['lifts', 'body', 'ach'], i = ks.indexOf(ui.ptab || 'lifts'), n = ks[(i + (e.key === 'ArrowRight' ? 1 : 2)) % 3];
    ui.ptab = n; renderProgressPane(); $('#ptab-' + n).focus(); e.preventDefault();
  });
  // Quick weigh-in on Today
  document.addEventListener('submit', e => {
    if (e.target.id !== 'qw-form') return; e.preventDefault();
    const st = $('#qw-status'), u = bodyU(), w = parseNum($('#qw-in').value), wkg = toKg(w, u), date = todayIso();
    if (state.readonly) { st.textContent = 'You have view-only access, so this can’t be saved.'; return; }
    if (w == null || wkg < 30 || wkg > 250) { st.textContent = 'Enter your weight in ' + u + '.'; return; }
    const prev = state.body[date] ? clone(state.body[date]) : { date: date };
    prev.weight = +wkg.toFixed(3); storeBody(date, prev);
    ui.qwJust = true; if (ui.rowOpen === 'wi') ui.rowOpen = ''; renderHeader(); renderLog(true);
  });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-qw="body"]')) { go('body'); return; }
    if (e.target.closest('[data-go="body"]')) { const q = $('#qw-in'); e.stopPropagation(); if (q && state.view === 'log') { q.scrollIntoView({ block: 'center' }); q.focus(); } else go('body'); return; }
    if (e.target.closest('[data-qw="edit"]')) { ui.qwEdit = true; renderQuickWeigh(); const i = $('#qw-in'); if (i) i.focus(); }
    const rw = e.target.closest('[data-row]'); if (rw) { ui.rowOpen = ui.rowOpen === rw.dataset.row ? '' : rw.dataset.row; renderQuickWeigh(); if (ui.rowOpen === 'wi') { const i = $('#qw-in'); if (i) i.focus(); } }
  }, true);
}
// ---- 1.8.0 · Today row: recovery, steps and weigh-in in one slim row (when Health Connect is on) ----
function recToday() { return (hcHas('sleep') || hcHas('restingHeartRate') || hcHas('heartRateVariability')) ? recoveryCheck(hcData(), todayIso()) : null; }
const REC_WORD = { good: 'Recovered', easy: 'Take it easier', rest: 'Rest day?' };
function hm(min) { return Math.floor(min / 60) + 'h ' + String(Math.round(min % 60)).padStart(2, '0') + 'm'; }
function recReasons(r) {
  const out = [];
  if (r.sleep) out.push('Slept ' + hm(r.sleep) + (r.sleepBase ? ' (usually ' + hm(r.sleepBase) + ')' : ''));
  if (r.rhr) out.push('Resting heart rate ' + r.rhr + ' bpm (usually ' + r.rhrBase + ')');
  if (r.hrv) out.push('HRV ' + r.hrv + ' ms (usually ' + r.hrvBase + ')');
  return out;
}
function ringSvg(frac) {
  const c = 2 * Math.PI * 15, f = Math.max(0, Math.min(1, frac));
  return '<svg class="ring" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" class="ring-bg"/><circle cx="18" cy="18" r="15" class="ring-fg" stroke-dasharray="' + (c * f).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 18 18)"/></svg>';
}
function todayRowHtml() {
  const u = bodyU(), ws = weighIns(state.body), last = ws[ws.length - 1], today = todayIso(), done = last && last.date === today;
  const show = kg => fmtKg(Math.round(fromKg(kg, u) * 10) / 10);
  const r = recToday(), D = hcData(), st = D.steps && D.steps[today], open = ui.rowOpen || '';
  const tiles = [];
  if (r) tiles.push('<button type="button" class="rt rec ' + r.level + '" data-row="rec" aria-expanded="' + (open === 'rec') + '"><span class="dot" aria-hidden="true"></span><b>' + REC_WORD[r.level] + '</b><small>' + (r.sleep ? hm(r.sleep) + ' sleep' : 'Recovery') + '</small></button>');
  if (hcHas('steps')) tiles.push('<button type="button" class="rt steps" data-row="steps" aria-expanded="' + (open === 'steps') + '">' + ringSvg((st || 0) / stepGoal()) + '<b class="num">' + (st != null ? st.toLocaleString() : '—') + '</b><small>of ' + stepGoal().toLocaleString() + ' steps</small></button>');
  tiles.push('<button type="button" class="rt wi' + (done ? ' done' : '') + '" data-row="wi" aria-expanded="' + (open === 'wi') + '"><b class="num">' + (done ? show(last.weight) + ' ' + u : 'Weigh in') + '</b><small>' + (done ? '✓ Today' : last ? 'Last ' + show(last.weight) + ' ' + u : 'Mornings, before food') + '</small></button>');
  let detail = '';
  if (open === 'rec' && r) detail = '<div class="row-detail card"><ul class="plain small">' + recReasons(r).map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>'
    + '<p class="small muted" style="margin:6px 0 0">' + (r.level === 'good' ? 'Train as planned.' : r.level === 'easy' ? 'A light day would help: same plan, a bit lighter.' : 'Your body could use a rest. If you train, keep it light.') + '</p>'
    + (lightDay() || r.level !== 'good' ? '' : '<p class="small" style="margin:6px 0 0">Sore or tired anyway? <button type="button" class="linklike" data-lightday="1">Make it a light day</button></p>') + '</div>';
  else if (open === 'steps') {
    const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(localDay(d.toISOString())); }
    const vals = days.map(d => D.steps[d] || 0), mx = Math.max(stepGoal(), ...vals), avg = Math.round(vals.reduce((a, b) => a + b, 0) / 7);
    detail = '<div class="row-detail card"><div class="mini-bars" aria-label="Steps, last 7 days">' + days.map((d, i) => '<span title="' + d + ': ' + vals[i].toLocaleString() + '"><i style="height:' + Math.max(4, Math.round(vals[i] / mx * 100)) + '%"' + (vals[i] >= stepGoal() ? ' class="hit"' : '') + '></i><em>' + 'SMTWTFS'[new Date(d + 'T12:00:00').getDay()] + '</em></span>').join('') + '<b class="goal-line" style="bottom:' + Math.round(stepGoal() / mx * 100) + '%"></b></div><p class="small muted" style="margin:6px 0 0">7-day average ' + avg.toLocaleString() + '. Goal and trend under Profile → Connections and Progress → Body.</p></div>';
  } else if (open === 'wi') detail = '<div class="row-detail">' + weighFormHtml(u, last, today, show) + '</div>';
  return '<div class="today-row n' + tiles.length + '">' + tiles.join('') + '</div>' + detail;
}
function weighFormHtml(u, last, today, show) {
  const ago = last ? daysBetween(last.date, today) : null;
  return '<form class="card qw" id="qw-form" novalidate><div class="qw-txt"><b>Weigh-in</b><small>' + (last ? 'Last ' + show(last.weight) + ' ' + u + (ago === 0 ? ' today' : ago === 1 ? ', yesterday' : ', ' + ago + ' days ago') : 'Mornings, before food') + '</small></div>'
    + '<label class="qw-in"><span class="sr-only">Weight in ' + u + '</span><input id="qw-in" class="in" type="text" inputmode="decimal" placeholder="' + (last ? show(last.weight) : (u === 'lb' ? '170' : '75')) + '"><span class="unit">' + u + '</span></label>'
    + '<button class="btn" type="submit">Save</button><p class="status-line small" id="qw-status" aria-live="polite"></p></form>';
}
// Weigh-in card on Today: a one-line form until you've weighed in today, then a short confirmation.
// With Health Connect on, it becomes one tile in the Today row.
function renderQuickWeigh() {
  const el = $('#qw-card'); if (!el) return;
  if (!state.profile || state.readonly) { el.innerHTML = ''; return; }
  if (hcOn() && (hcHas('steps') || recToday())) { el.innerHTML = todayRowHtml(); return; }
  const u = bodyU(), ws = weighIns(state.body), last = ws[ws.length - 1], today = todayIso(), done = last && last.date === today;
  const show = kg => fmtKg(Math.round(fromKg(kg, u) * 10) / 10);
  if (done && !ui.qwEdit) {
    el.innerHTML = '<div class="card qw done"><span class="qw-ic" aria-hidden="true">✓</span><div><b>Weighed in today: ' + show(last.weight) + ' ' + u + '</b><small>' + (ui.qwJust ? 'Saved. ' : '') + 'Trend and body fat under Progress → Body</small></div><button type="button" class="btn sec" data-qw="body">Trend</button></div>';
    return;
  }
  const ago = last ? daysBetween(last.date, today) : null;
  el.innerHTML = '<form class="card qw" id="qw-form" novalidate><div class="qw-txt"><b>Weigh-in</b><small>' + (last ? 'Last ' + show(last.weight) + ' ' + u + (ago === 0 ? ' today' : ago === 1 ? ', yesterday' : ', ' + ago + ' days ago') : 'Mornings, before food') + '</small></div>'
    + '<label class="qw-in"><span class="sr-only">Weight in ' + u + '</span><input id="qw-in" class="in" type="text" inputmode="decimal" placeholder="' + (last ? show(last.weight) : (u === 'lb' ? '170' : '75')) + '"><span class="unit">' + u + '</span></label>'
    + '<button class="btn" type="submit">Save</button><p class="status-line small" id="qw-status" aria-live="polite"></p></form>';
}

// Plans made before 1.7.0 had the Pull and Push finishers as notes. Turn them into real exercises once.
function migrateFinishers() {
  if (!state.profile || state.readonly || !state.profile.routine || !state.profile.routine.days) return;
  const days = state.profile.routine.days;
  if (!days.some(d => d && OLD_FINISHER_NOTES[d.note])) return;
  const p = clone(state.profile), used = {};
  p.routine.days.forEach(d => (d.ex || []).forEach(e => { used[e.id] = 1; }));
  p.routine.days.forEach(d => {
    const k = d && OLD_FINISHER_NOTES[d.note]; if (!k) return;
    delete d.note;
    if ((d.ex || []).some(e => e.load === 'hiit' || e.load === 'cardio')) return;
    const f = clone(FINISHERS[k]); let id = f.id, n = 2; while (used[id]) id = f.id + '-' + n++;
    f.id = id; used[id] = 1; d.ex = (d.ex || []).concat([f]);
  });
  saveProfile(p, 0);
}

