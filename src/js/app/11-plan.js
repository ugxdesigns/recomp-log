// ---------- plan (routine and goal, for everyone) ----------
function myGoal() {
  const p = state.profile || {};
  return { goal: p.goal || {}, bodyUnit: p.bodyUnit || 'kg', deloadEvery: p.deloadEvery === 0 ? 0 : 6, name: p.name || '' };
}
function mutateRoutine(fn, rerender) {
  if (state.readonly) return;
  const cur = clone({ days: R.days, retired: R.retired || [] });
  fn(cur);
  const p = clone(state.profile); p.routine = Object.assign({}, p.routine, cur); saveProfile(p, rerender ? 0 : 600);
  logSig = '';
  if (rerender) renderPlan();
}
function saveGoal(goal, bodyUnit, deloadEvery, name) {
  const p = clone(state.profile); p.goal = goal; p.bodyUnit = bodyUnit; p.deloadEvery = deloadEvery; p.name = name; saveProfile(p, 0);
  logSig = '';
}
function hasHistory(exId) { return Object.keys(state.sessions).some(k => { const s = state.sessions[k]; return s && s.ex && Object.keys(s.ex).some(id => baseIdOf(id) === exId && (s.ex[id].sets || []).some(isDoneSet)); }); }
// Supersets: two exercises in a day share an `ss` group id and are done back to back.
function ssPartnerIn(day, ex) { if (!ex || !ex.ss || !day) return null; return (day.ex || []).find(x => x.id !== ex.id && x.ss === ex.ss) || null; }
function noSs(ex) { return !ex || ex.load === 'cardio' || ex.load === 'hiit'; }
function exMeta(ex) { return (ex.load === 'hiit' ? ex.lo + '–' + ex.hi + ' rounds · ' + (ex.on || 30) + ' s on, ' + (ex.off || 60) + ' s off' : ex.sets + ' × ' + ex.lo + '–' + ex.hi + repSuffix(ex)) + (ex.zone ? ' · Zone ' + ex.zone : '') + ' · ' + [typeLabel(ex)].concat(altLoads(ex).map(l => (TYPES[l] || {}).label || l)).join(' / ') + (ex.kind === 'main' ? ' · heaviest first' : '') + (ex.each ? ' · each side' : '') + ' · ' + MUSCLE_LABEL[muscleOf(ex)]; }
function goalSummary() {
  const m = myGoal(), g = m.goal, u = m.bodyUnit;
  const w = kg => kg == null ? '?' : String(Math.round(fromKg(kg, u) * 100) / 100);
  const dir = { lose: 'Lose fat', gain: 'Build muscle', maintain: 'Maintain' }[g.direction || 'lose'];
  return dir + (g.direction === 'maintain' ? ' around ' + w(g.startWeight) + ' ' + u : ' · ' + w(g.startWeight) + ' → ' + w(g.targetWeight) + ' ' + u) + ' · ' + (g.startDate ? fmtDate(g.startDate) : '?') + ' → ' + (g.targetDate ? fmtDate(g.targetDate) : '?');
}
function exEditHtml(ex, di, ei) {
  const unit = unitFor(ex);
  const weighted = TYPES[ex.load] && TYPES[ex.load].weighted;
  const word = REP_WORD[ex.load] || 'Reps';
  const plated = plateLoaded(ex);
  const curBase = (settings().bar || {})[stepKey(ex, unit)];
  const curInc = (settings().jump || {})[stepKey(ex, unit)];
  const hist = hasHistory(ex.id);
  return '<div class="ex-edit" data-d="' + di + '" data-e="' + ei + '">'
    + (hist ? '<p class="muted small ed-note">This exercise has history. Renaming it or changing its type keeps that history, so suggestions build on it. For a different exercise, use <b>Swap</b>; to do it with other equipment on some days, use <b>Can also be done with</b>.</p>' : '')
    + '<label class="full">Exercise name<input class="in" data-rf="name" value="' + esc(ex.name || '') + '" placeholder="For example: Barbell bench press" maxlength="60"></label>'
    + '<div class="ed-row"><label>Type<select class="in" data-rf="load">' + Object.keys(TYPES).map(k => '<option value="' + k + '"' + (k === ex.load ? ' selected' : '') + '>' + TYPES[k].label + '</option>').join('') + '</select></label>'
    + '<label>Sets<input class="in" data-rf="sets" inputmode="numeric" value="' + ex.sets + '"></label>'
    + '<label>' + word + ' from<input class="in" data-rf="lo" inputmode="numeric" value="' + ex.lo + '"></label>'
    + '<label>' + word + ' to<input class="in" data-rf="hi" inputmode="numeric" value="' + ex.hi + '"></label></div>'
    + '<div class="ed-row two"><label>Muscle group (for Progress)<select class="in" data-rf="group"><option value="">Automatic: ' + esc(MUSCLE_LABEL[guessMuscle(ex)]) + '</option>' + MUSCLES.map(m => '<option value="' + m[0] + '"' + (ex.group === m[0] ? ' selected' : '') + '>' + esc(m[1]) + '</option>').join('') + '</select></label></div>'
    + '<div class="ed-flags">'
    + (weighted ? '<label><input type="checkbox" data-rf="main"' + (ex.kind === 'main' ? ' checked' : '') + '> Main lift: heaviest set first, then lighter back-offs</label>' : '')
    + (ex.load === 'machine' ? '<label><input type="checkbox" data-rf="plate"' + (plated ? ' checked' : '') + '> Plate-loaded (shows plate buttons)</label>' : '')
    + (ex.load === 'db' ? '<label><input type="checkbox" data-rf="oneDb"' + (oneDb(ex) ? ' checked' : '') + '> One dumbbell</label>' : '')
    + (ex.load === 'cardio' || ex.load === 'hiit' ? '' : '<label><input type="checkbox" data-rf="each"' + (ex.each ? ' checked' : '') + '> Each side</label>')
    + (function () { const day = R.days[di], nx = day && day.ex[ei + 1], sp = ssPartnerIn(day, ex);
        if (sp) return '<label><input type="checkbox" data-rf="ss" checked> Superset with ' + esc(sp.name || 'the next exercise') + '</label>';
        return nx && !noSs(ex) && !noSs(nx) ? '<label><input type="checkbox" data-rf="ss"> Superset with the next exercise (' + esc(nx.name || 'untitled') + ')</label>' : ''; })()
    + '</div>'
    + (EQUIP.indexOf(ex.load) !== -1 ? '<div class="ed-flags"><span class="muted small">Can also be done with (you pick on the day; each keeps its own weights):</span>'
      + EQUIP.filter(l => l !== ex.load).map(l => '<label><input type="checkbox" data-alt="' + l + '"' + (altLoads(ex).indexOf(l) !== -1 ? ' checked' : '') + '> ' + TYPES[l].label + '</label>').join('') + '</div>' : '')
    + (ex.load === 'hiit' ? '<div class="ed-row two"><label>Work (seconds)<input class="in" data-rf="on" inputmode="numeric" value="' + (ex.on || 30) + '"></label><label>Easy (seconds)<input class="in" data-rf="off" inputmode="numeric" value="' + (ex.off || 60) + '"></label></div>' : '')
    + (ex.load === 'cardio' ? '<div class="ed-row two"><label>Heart-rate zone<select class="in" data-rf="zone"><option value="0">None</option>' + ZONES.map(z => '<option value="' + z[0] + '"' + (ex.zone === z[0] ? ' selected' : '') + '>' + z[1] + ' · ' + z[2] + '</option>').join('') + '</select></label></div>' : '')
    + (ex.load === 'cardio' || ex.load === 'hiit' || ex.load === 'band' ? '' : '<div class="ed-row two">'
      + '<label>Weight jump when you go up (' + unit + ')<input class="in" data-sf="inc" inputmode="decimal" value="' + (curInc > 0 ? fmtKg(curInc) : '') + '" placeholder="' + fmtKg(defaultStep(ex, unit)) + '"></label>'
      + '<label>Rest between sets (seconds)<input class="in" data-rf="rest" inputmode="numeric" value="' + (ex.rest > 0 ? ex.rest : '') + '" placeholder="' + restFor(Object.assign({}, ex, { rest: 0 })) + '"></label>'
      + (plated ? '<label>' + (ex.load === 'barbell' ? 'Bar' : 'Sled') + ' weight (' + unit + ')<input class="in" data-sf="base" inputmode="decimal" value="' + (curBase != null ? fmtKg(curBase) : '') + '" placeholder="' + fmtKg(baseFor(ex)) + '"></label>' : '')
      + '</div>')
    + (ex.load === 'cardio' || ex.load === 'hiit' ? '<div class="ed-row two"><label>Rest after (seconds)<input class="in" data-rf="rest" inputmode="numeric" value="' + (ex.rest > 0 ? ex.rest : '') + '" placeholder="none"></label></div>' : '')
    + '<div class="ed-actions"><button type="button" class="btn" data-ract="ex-done">Done</button>'
    + '<button type="button" class="btn alt" data-ract="ex-swap">Swap for another exercise</button>'
    + '<button type="button" class="btn ghost" data-ract="ex-del">Remove</button></div>'
    + (ui.swapNotes[ex.id] ? '<p class="muted small" style="margin:0">' + esc(ui.swapNotes[ex.id]) + '</p>' : '')
    + '</div>';
}
function renderPlan() {
  const root = $('#plan-root');
  if (!state.role || !state.profile) { root.innerHTML = ''; return; }
  const dayCards = R.days.map((d, di) => {
    const open = ui.openDays[d.key] != null ? ui.openDays[d.key] : false;
    const items = (d.ex || []).map((e, ei) => {
      const ex = R.ex[e.id] || e;
      const editing = ui.editEx === ex.id;
      const sp = ssPartnerIn(d, e), first = sp && (d.ex || []).indexOf(sp) > ei;
      return '<li class="ex-item' + (editing ? ' editing' : '') + (sp ? ' ss ' + (first ? 'ss-top' : 'ss-bot') : '') + '" data-exid="' + esc(ex.id) + '" data-d="' + di + '" data-e="' + ei + '">'
        + '<div class="ex-line"><span class="ex-move"><button type="button" class="mvbtn" data-ract="ex-up" aria-label="Move ' + esc(ex.name) + ' up"' + (ei === 0 ? ' disabled' : '') + '><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button><span class="ex-num">' + (ei + 1) + '</span><button type="button" class="mvbtn" data-ract="ex-down" aria-label="Move ' + esc(ex.name) + ' down"' + (ei === d.ex.length - 1 ? ' disabled' : '') + '><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></span>'
        + '<span class="ex-txt"><b>' + esc(ex.name || 'Untitled exercise') + '</b><small>' + esc(exMeta(ex)) + '</small>' + (sp ? '<span class="ss-tag">Superset with ' + esc(sp.name || 'next') + '</span>' : '') + '</span>'
        + '<button type="button" class="btn ghost ex-editbtn" data-ract="ex-edit" aria-expanded="' + editing + '">' + (editing ? 'Close' : 'Edit') + '</button></div>'
        + (editing ? exEditHtml(ex, di, ei) : '') + '</li>';
    }).join('');
    return '<details class="card acc day-acc" data-key="' + esc(d.key) + '" data-d="' + di + '"' + (open ? ' open' : '') + '><summary><span class="dnum">' + (di + 1) + '</span><span><b>' + esc(d.name || 'Day ' + (di + 1)) + '</b><small>' + esc((d.focus ? d.focus + ' · ' : '') + (d.ex || []).length + ' exercise' + ((d.ex || []).length === 1 ? '' : 's')) + '</small></span></summary>'
      + '<ol class="ex-list">' + (items || '<li class="muted small" style="padding:8px 0">No exercises yet.</li>') + '</ol>'
      + '<div class="day-actions"><button type="button" class="btn alt" data-ract="ex-add">+ Add exercise</button></div>'
      + '<details class="day-settings"><summary>Day name, note and order</summary><div class="form2" style="margin-top:8px">'
      + '<label>Day name<input class="in" data-df="name" value="' + esc(d.name || '') + '" maxlength="30"></label>'
      + '<label>Focus<input class="in" data-df="focus" value="' + esc(d.focus || '') + '" maxlength="40" placeholder="optional"></label>'
      + '<label style="grid-column:1/-1">Note shown on the log<input class="in" data-df="note" value="' + esc(d.note || '') + '" maxlength="140" placeholder="For example: finish with 10 min on the bike"></label></div>'
      + '<div class="ed-actions"><button type="button" class="btn ghost" data-ract="day-up"' + (di === 0 ? ' disabled' : '') + '>Move earlier</button><button type="button" class="btn ghost" data-ract="day-down"' + (di === R.days.length - 1 ? ' disabled' : '') + '>Move later</button><button type="button" class="btn ghost" data-ract="day-del">Remove day</button></div>'
      + '</details></details>';
  }).join('');
  root.innerHTML = '<div class="section-h"><h2>Your routine</h2><span class="muted small">Days run in order, on any days of the week. Tap a day to edit it.</span></div>'
    + '<div class="card rebuild"><div><b>Change my plan</b><small>New goal, days, equipment, time or cardio? Get a fresh set of days in a few taps.</small></div><button type="button" class="btn alt" data-ract="rebuild">Change</button></div>'
    + dayCards
    + '<div><button type="button" class="btn alt" data-ract="day-add">+ Add day</button></div>'
    + '<p class="muted small">Swapping or removing an exercise keeps its history under Progress. Goal and dates are under Progress → Body; units and backups under Profile.</p>';
  if (ui.focusName) { const el = root.querySelector('.ex-edit [data-rf="name"]'); if (el) el.focus(); ui.focusName = false; }
}
function introSteps() {
  return '<ol class="intro-steps">'
    + '<li><b>Start your workout.</b> You get one exercise at a time with the weight and reps to aim for.</li>'
    + '<li><b>Tap ✓ after each set.</b> Did something different? Change the numbers first. The rest timer starts on its own.</li>'
    + '<li><b>Rate the workout at the end.</b> Next time’s suggestions adjust to how it felt.</li>'
    + '<li><b>Weigh in a few mornings a week</b> under Progress → Body. Your trend is right below it.</li></ol>';
}
function howToHtml() {
  return '<details class="card acc" id="howto" data-acc="howto"' + (ui.howOpen ? ' open' : '') + '><summary><span><b>How Recomp Log works</b><small>The basics, and how the weights and reps are worked out</small></span></summary><div class="howto small">'
    + introSteps()
    + '<h4 class="howto-h">How the suggestions work</h4>'
    + '<p><b>Every set is a strength reading.</b> Weight × reps gives an estimated 1-rep max. Suggestions come from it, leaving about 1 rep in the tank on top sets and straight sets and 2 on back-offs.</p>'
    + '<p><b>In the range:</b> same weight, one more rep. <b>Top of the range:</b> go up. If you blew past it (say 10 reps when the range is 5–7), the jump is bigger, capped at ' + (G.direction === 'lose' ? '7.5% per workout while you’re in a calorie deficit' : '10% per workout') + '.</p>'
    + '<p><b>Big jumps on light weights</b> (15 → 20 lb dumbbells is +33%): push a few extra reps first, then go up. After a jump, you build reps at the new weight; it won’t bounce you back down.</p>'
    + '<p><b>Short of the range:</b> one rep short, chase it. Well short, or stuck twice, it suggests a lighter weight that lands in the range. A later set that drops off from fatigue gets a little lighter on its own.</p>'
    + '<p><b>During the workout:</b> back-offs are worked out from the top set you actually did. If a set comes in well under the range, the next one gets lighter. Change the weight on a set and the rest follow it.</p>'
    + '<p><b>Stalls:</b> ' + (G.direction === 'lose' ? 'in a deficit, no new best for 4 workouts is a <i>hold</i>, which is the goal while losing fat. Only if it slides two workouts running does it suggest a reset about 7.5% lighter.' : 'no new best for 3 workouts suggests a reset about 10% lighter, then build back up.') + '</p>'
    + '<p><b>After the workout:</b> rate it. <i>Easy</i> pushes next time a little harder (an extra rep, an earlier jump). <i>Hard</i> keeps the jumps small. <i>Too much</i> holds the same weights and reps. Two “too much” sessions close together, or three hard ones in a row, and the log suggests a light day. Anything you mark as hurting starts about 15% lighter next time.</p>'
    + '<p><b>Light days and breaks:</b> “Make it a light day” at the top of the log takes about 15% off everything (you can keep any exercise at normal weights) and doesn’t count against your progress. After 10+ days off, or a month since an exercise, it eases you back in about 10% lighter. Deload weeks and sets logged with no weight are left out too.</p>'
    + '<p><button type="button" class="linklike" data-tips="reset">Show the tips on Today again</button></p>'
    + '</div></details>';
}
