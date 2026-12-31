// ---------- Exercise library (for "+ Add exercise" and "Swap") ----------
// [name, type, muscle group, main lift?, sets, from, to, extra flags]
const LIBRARY = [
  ['Barbell bench press', 'barbell', 'chest', 1, 3, 5, 8], ['Incline barbell bench press', 'barbell', 'chest', 1, 3, 6, 8],
  ['Dumbbell bench press', 'db', 'chest', 1, 3, 6, 10], ['Incline dumbbell press', 'db', 'chest', 1, 3, 6, 10],
  ['Machine chest press', 'machine', 'chest', 0, 3, 8, 12], ['Incline machine press', 'machine', 'chest', 0, 3, 8, 12],
  ['Pec deck', 'machine', 'chest', 0, 3, 10, 15], ['Cable fly', 'cable', 'chest', 0, 3, 10, 15], ['Dumbbell fly', 'db', 'chest', 0, 3, 10, 15],
  ['Push-up', 'bw', 'chest', 0, 3, 8, 20], ['Dip', 'bw', 'chest', 0, 3, 6, 12], ['Assisted dip', 'assist', 'chest', 0, 3, 6, 10],
  ['Dumbbell pullover', 'db', 'chest', 0, 3, 10, 15, { oneDb: true }],
  ['Pull-up', 'bw', 'back', 0, 3, 5, 10], ['Chin-up', 'bw', 'back', 0, 3, 5, 10], ['Assisted pull-up', 'assist', 'back', 0, 3, 6, 10],
  ['Lat pulldown', 'cable', 'back', 1, 3, 8, 10], ['Close-grip lat pulldown', 'cable', 'back', 0, 3, 10, 12],
  ['Seated cable row', 'cable', 'back', 0, 3, 8, 12], ['Single-arm cable row', 'cable', 'back', 0, 3, 10, 12, { each: true }],
  ['Chest-supported row', 'machine', 'back', 1, 3, 6, 8], ['Machine row', 'machine', 'back', 0, 3, 8, 12],
  ['Barbell row', 'barbell', 'back', 1, 3, 6, 8], ['One-arm dumbbell row', 'db', 'back', 0, 3, 8, 12, { each: true, oneDb: true }],
  ['T-bar row', 'machine', 'back', 0, 3, 8, 10, { plate: true }], ['Straight-arm pulldown', 'cable', 'back', 0, 3, 12, 15],
  ['Face pull', 'cable', 'shoulders', 0, 3, 12, 15], ['Back extension', 'bw', 'back', 0, 3, 10, 15],
  ['Overhead press', 'barbell', 'shoulders', 1, 3, 5, 8], ['Seated dumbbell shoulder press', 'db', 'shoulders', 1, 3, 6, 10],
  ['Machine shoulder press', 'machine', 'shoulders', 0, 3, 8, 12], ['Arnold press', 'db', 'shoulders', 0, 3, 8, 12],
  ['Dumbbell lateral raise', 'db', 'shoulders', 0, 3, 12, 15], ['Cable lateral raise', 'cable', 'shoulders', 0, 3, 12, 15, { each: true }],
  ['Machine lateral raise', 'machine', 'shoulders', 0, 3, 12, 15], ['Reverse pec deck', 'machine', 'shoulders', 0, 3, 12, 15],
  ['Rear-delt dumbbell fly', 'db', 'shoulders', 0, 3, 12, 15], ['Dumbbell shrug', 'db', 'back', 0, 3, 10, 15],
  ['Barbell curl', 'barbell', 'arms', 0, 3, 8, 12], ['Dumbbell curl', 'db', 'arms', 0, 3, 8, 12], ['Incline dumbbell curl', 'db', 'arms', 0, 3, 10, 12],
  ['Hammer curl', 'db', 'arms', 0, 3, 10, 12], ['Cable curl', 'cable', 'arms', 0, 3, 10, 12], ['Preacher curl machine', 'machine', 'arms', 0, 3, 8, 12],
  ['Rope pushdown', 'cable', 'arms', 0, 3, 10, 12], ['Overhead cable triceps extension', 'cable', 'arms', 0, 3, 10, 15],
  ['Skull crusher', 'barbell', 'arms', 0, 3, 8, 12], ['Close-grip bench press', 'barbell', 'arms', 1, 3, 6, 10],
  ['Dumbbell overhead triceps extension', 'db', 'arms', 0, 3, 10, 12, { oneDb: true }], ['Triceps dip machine', 'machine', 'arms', 0, 3, 8, 12],
  ['Barbell back squat', 'barbell', 'quads', 1, 3, 5, 7], ['Front squat', 'barbell', 'quads', 1, 3, 5, 8],
  ['Leg press', 'machine', 'quads', 0, 3, 8, 12, { plate: true }], ['Hack squat', 'machine', 'quads', 1, 3, 6, 10, { plate: true }],
  ['Smith machine squat', 'machine', 'quads', 0, 3, 6, 10], ['Goblet squat', 'db', 'quads', 0, 3, 8, 12, { oneDb: true }],
  ['Bulgarian split squat', 'db', 'quads', 0, 3, 8, 12, { each: true }], ['Walking lunge', 'db', 'quads', 0, 3, 10, 12, { each: true }],
  ['Step-up', 'db', 'quads', 0, 3, 8, 12, { each: true }], ['Leg extension', 'machine', 'quads', 0, 3, 12, 15],
  ['Romanian deadlift', 'barbell', 'hams', 1, 3, 6, 10], ['Deadlift', 'barbell', 'hams', 1, 3, 3, 6], ['Dumbbell Romanian deadlift', 'db', 'hams', 0, 3, 8, 12],
  ['Hip thrust', 'barbell', 'hams', 1, 3, 8, 12], ['Lying leg curl', 'machine', 'hams', 0, 3, 10, 12], ['Seated leg curl', 'machine', 'hams', 0, 3, 10, 12],
  ['Cable pull-through', 'cable', 'hams', 0, 3, 12, 15], ['Hip abduction machine', 'machine', 'hams', 0, 3, 12, 20], ['Hip adduction machine', 'machine', 'quads', 0, 3, 12, 15],
  ['Standing calf raise', 'machine', 'calves', 0, 3, 10, 15], ['Seated calf raise', 'machine', 'calves', 0, 3, 12, 20],
  ['Leg-press calf raise', 'machine', 'calves', 0, 3, 12, 20], ['Single-leg calf raise', 'bw', 'calves', 0, 3, 10, 20, { each: true }],
  ['Plank', 'time', 'core', 0, 3, 30, 60], ['Side plank', 'time', 'core', 0, 3, 20, 45, { each: true }], ['Hanging knee raise', 'bw', 'core', 0, 3, 10, 15],
  ['Cable crunch', 'cable', 'core', 0, 3, 10, 15], ['Ab wheel rollout', 'bw', 'core', 0, 3, 8, 12], ['Dead bug', 'bw', 'core', 0, 3, 8, 12, { each: true }],
  ['Pallof press', 'cable', 'core', 0, 3, 10, 12, { each: true }], ['Farmer carry', 'carry', 'core', 0, 3, 30, 40],
  ['Incline treadmill walk', 'cardio', 'cardio', 0, 1, 10, 20], ['Exercise bike', 'cardio', 'cardio', 0, 1, 10, 20], ['Rowing machine', 'cardio', 'cardio', 0, 1, 8, 15],
  ['Stair climber', 'cardio', 'cardio', 0, 1, 8, 15], ['Elliptical', 'cardio', 'cardio', 0, 1, 10, 20],
  // 1.5.0: kettlebells
  ['Kettlebell swing', 'kb', 'hams', 0, 3, 12, 20], ['Kettlebell goblet squat', 'kb', 'quads', 1, 3, 8, 12], ['Kettlebell front squat', 'kb', 'quads', 1, 3, 6, 10],
  ['Kettlebell deadlift', 'kb', 'hams', 1, 3, 8, 12], ['Single-leg kettlebell deadlift', 'kb', 'hams', 0, 3, 8, 12, { each: true }],
  ['Kettlebell clean and press', 'kb', 'shoulders', 0, 3, 5, 8, { each: true }], ['Kettlebell overhead press', 'kb', 'shoulders', 0, 3, 6, 10, { each: true }],
  ['Kettlebell snatch', 'kb', 'shoulders', 0, 3, 5, 10, { each: true }], ['Kettlebell high pull', 'kb', 'shoulders', 0, 3, 10, 15], ['Kettlebell halo', 'kb', 'shoulders', 0, 3, 8, 12],
  ['Kettlebell floor press', 'kb', 'chest', 0, 3, 8, 12, { each: true }], ['Kettlebell pullover', 'kb', 'back', 0, 3, 10, 15], ['Kettlebell row', 'kb', 'back', 0, 3, 8, 12, { each: true }],
  ['Kettlebell reverse lunge', 'kb', 'quads', 0, 3, 8, 12, { each: true }], ['Kettlebell step-up', 'kb', 'quads', 0, 3, 8, 12, { each: true }], ['Kettlebell hip thrust', 'kb', 'hams', 0, 3, 10, 15],
  ['Kettlebell curl', 'kb', 'arms', 0, 3, 10, 12], ['Kettlebell overhead triceps extension', 'kb', 'arms', 0, 3, 10, 12],
  ['Turkish get-up', 'kb', 'core', 0, 3, 1, 3, { each: true }], ['Kettlebell windmill', 'kb', 'core', 0, 3, 5, 8, { each: true }], ['Kettlebell Russian twist', 'kb', 'core', 0, 3, 10, 20],
  ['Kettlebell farmer carry', 'carry', 'core', 0, 3, 30, 40], ['Kettlebell suitcase carry', 'carry', 'core', 0, 3, 20, 30, { each: true }],
  // Resistance bands
  ['Band row', 'band', 'back', 0, 3, 12, 20], ['Band pulldown', 'band', 'back', 0, 3, 12, 20], ['Band pull-apart', 'band', 'shoulders', 0, 3, 15, 25], ['Band face pull', 'band', 'shoulders', 0, 3, 15, 20],
  ['Band lateral raise', 'band', 'shoulders', 0, 3, 12, 20], ['Band chest press', 'band', 'chest', 0, 3, 12, 20], ['Band curl', 'band', 'arms', 0, 3, 12, 20], ['Band triceps pushdown', 'band', 'arms', 0, 3, 12, 20],
  ['Band good morning', 'band', 'hams', 0, 3, 12, 20], ['Banded glute bridge', 'band', 'hams', 0, 3, 15, 25], ['Banded lateral walk', 'band', 'hams', 0, 3, 10, 20, { each: true }],
  // More bodyweight and dumbbell moves
  ['Bodyweight squat', 'bw', 'quads', 0, 3, 12, 25], ['Reverse lunge', 'bw', 'quads', 0, 3, 8, 15, { each: true }], ['Split squat', 'bw', 'quads', 0, 3, 8, 15, { each: true }],
  ['Glute bridge', 'bw', 'hams', 0, 3, 12, 20], ['Single-leg glute bridge', 'bw', 'hams', 0, 3, 8, 15, { each: true }], ['Single-leg hip hinge', 'bw', 'hams', 0, 3, 8, 12, { each: true }], ['Nordic curl', 'bw', 'hams', 0, 3, 3, 8],
  ['Pike push-up', 'bw', 'shoulders', 0, 3, 6, 12], ['Decline push-up', 'bw', 'chest', 0, 3, 8, 15], ['Wide push-up', 'bw', 'chest', 0, 3, 8, 20], ['Bench dip', 'bw', 'arms', 0, 3, 8, 15], ['Inverted row', 'bw', 'back', 0, 3, 8, 15],
  ['Bird dog', 'bw', 'core', 0, 3, 8, 12, { each: true }], ['Bicycle crunch', 'bw', 'core', 0, 3, 12, 20, { each: true }], ['Russian twist', 'bw', 'core', 0, 3, 12, 20],
  ['Hollow hold', 'time', 'core', 0, 3, 20, 40], ['Wall sit', 'time', 'quads', 0, 3, 30, 60], ['Dead hang', 'time', 'back', 0, 3, 20, 45], ['Copenhagen plank', 'time', 'core', 0, 3, 15, 30, { each: true }], ['Bear crawl', 'time', 'core', 0, 3, 20, 40],
  ['Dumbbell floor press', 'db', 'chest', 1, 3, 8, 12], ['Dumbbell step-up', 'db', 'quads', 0, 3, 8, 12, { each: true }], ['Single-leg Romanian deadlift', 'db', 'hams', 0, 3, 8, 12, { each: true }], ['Dumbbell hip thrust', 'db', 'hams', 0, 3, 10, 15],
  // Cardio: steady (Zone 2) and intervals
  ['Brisk walk', 'cardio', 'cardio', 0, 1, 20, 40, { zone: 2 }], ['Running', 'cardio', 'cardio', 0, 1, 20, 40, { zone: 2 }], ['Treadmill run', 'cardio', 'cardio', 0, 1, 15, 30, { zone: 2 }],
  ['Cycling', 'cardio', 'cardio', 0, 1, 30, 60, { zone: 2 }], ['Swimming', 'cardio', 'cardio', 0, 1, 20, 40, { zone: 2 }], ['Ski erg', 'cardio', 'cardio', 0, 1, 10, 20, { zone: 2 }], ['Jump rope', 'cardio', 'cardio', 0, 1, 5, 15],
  ['Bike sprints', 'hiit', 'cardio', 0, 1, 6, 10, { on: 30, off: 60 }], ['Rower sprints', 'hiit', 'cardio', 0, 1, 6, 10, { on: 30, off: 60 }], ['Treadmill sprints', 'hiit', 'cardio', 0, 1, 6, 10, { on: 20, off: 60 }],
  ['Kettlebell swing intervals', 'hiit', 'cardio', 0, 1, 8, 12, { on: 20, off: 40 }], ['Bodyweight intervals', 'hiit', 'cardio', 0, 1, 8, 12, { on: 20, off: 40, note: 'Burpees, mountain climbers or high knees.' }],
  ['Tabata', 'hiit', 'cardio', 0, 1, 6, 8, { on: 20, off: 10 }], ['Jump rope intervals', 'hiit', 'cardio', 0, 1, 8, 12, { on: 30, off: 30 }], ['Battle ropes', 'hiit', 'cardio', 0, 1, 6, 10, { on: 20, off: 40 }],
];
// Keeps a removed exercise (and its history) findable under Progress.
function retire(r, ex) { if (hasHistory(ex.id)) { r.retired = r.retired || []; if (!r.retired.some(x => x.id === ex.id)) r.retired.push(Object.assign({}, ex)); } }
// A routine exercise built from a library entry (keeps the id it's given).
function fromLibrary(e, id) {
  const ex = { id: id, name: e[0], sets: e[4], lo: e[5], hi: e[6], load: e[1], kind: e[3] ? 'main' : 'straight', step: TYPES[e[1]].step, group: e[2] };
  return Object.assign(ex, e[7] || {});
}
const lib = { mode: null, di: -1, ei: -1, q: '', g: '' };
function libMatches() {
  const q = lib.q.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean);
  return LIBRARY.filter(e => (!lib.g || e[2] === lib.g) && words.every(w => (e[0] + ' ' + TYPES[e[1]].label + ' ' + MUSCLE_LABEL[e[2]]).toLowerCase().indexOf(w) !== -1));
}
function renderLibList() {
  const list = $('#lib-list'); if (!list) return;
  const inDay = lib.di >= 0 && R.days[lib.di] ? (R.days[lib.di].ex || []).map(x => (x.name || '').toLowerCase()) : [];
  const rows = libMatches();
  const q = lib.q.trim();
  const custom = q ? '<button type="button" class="lib-row custom" data-lib-custom><b>+ Add “' + esc(q.slice(0, 60)) + '” as your own</b><small>Set the type, sets and reps yourself</small></button>' : '';
  // Your own entry goes last when the list has matches, first when it doesn't.
  list.innerHTML = (rows.length ? '' : custom)
    + (rows.length ? rows.map(e => { const i = LIBRARY.indexOf(e); const have = inDay.indexOf(e[0].toLowerCase()) !== -1;
      return '<button type="button" class="lib-row" data-lib="' + i + '"><b>' + esc(e[0]) + (have ? ' <span class="lib-have">in this day</span>' : '') + '</b><small>' + esc(TYPES[e[1]].label) + ' · ' + esc(MUSCLE_LABEL[e[2]]) + ' · ' + (e[1] === 'hiit' ? e[5] + '–' + e[6] + ' rounds · ' + e[7].on + ' s on, ' + e[7].off + ' s off' : e[4] + ' × ' + e[5] + '–' + e[6] + (e[1] === 'time' ? ' s' : e[1] === 'carry' ? ' m' : e[1] === 'cardio' ? ' min' : '')) + (e[7] && e[7].zone ? ' · Zone ' + e[7].zone : '') + (e[3] ? ' · main lift' : '') + '</small></button>'; }).join('')
      + custom
      : '<p class="muted small" style="margin:8px 2px">Nothing matches. Add it as your own with the button above.</p>');
}
function openLibrary(mode, di, ei) {
  lib.mode = mode; lib.di = di; lib.ei = ei; lib.q = ''; lib.g = '';
  const sh = $('#lib-sheet');
  $('#lib-h').textContent = mode === 'swap' ? 'Swap for…' : mode === 'today' ? 'Add to today' : 'Add an exercise';
  $('#lib-note').textContent = mode === 'swap' ? 'The old exercise’s history stays under Progress.' : mode === 'today' ? 'Just for today’s workout. Sets and reps are filled in.' : 'Sets, reps and type are filled in. You can change them after.';
  $('#lib-keep-l').hidden = mode !== 'today'; $('#lib-keep').checked = false;
  $('#lib-q').value = '';
  $('#lib-groups').innerHTML = '<button type="button" data-lib-g="" aria-pressed="true">All</button>' + MUSCLES.filter(m => m[0] !== 'other').map(m => '<button type="button" data-lib-g="' + m[0] + '" aria-pressed="false">' + esc(m[1]) + '</button>').join('');
  renderLibList();
  sh.hidden = false; document.body.classList.add('sheet-open');
  requestAnimationFrame(() => sh.classList.add('on'));
}
function closeLibrary() {
  const sh = $('#lib-sheet'); if (sh.hidden) return;
  sh.classList.remove('on'); document.body.classList.remove('sheet-open');
  setTimeout(() => { sh.hidden = true; }, reduceMotion() ? 0 : 180);
}
function pickLibrary(e, customName) {
  const di = lib.di, ei = lib.ei, mode = lib.mode, keep = $('#lib-keep').checked; closeLibrary();
  const id = newId('x');
  if (mode === 'today') { addToToday(e ? fromLibrary(e, id) : { id: id, name: customName || 'Extra exercise', sets: 3, lo: 8, hi: 12, load: 'machine', kind: 'straight', step: TYPES.machine.step }, keep); return; }
  if (mode === 'swap') {
    mutateRoutine(r => {
      const old = r.days[di].ex[ei]; retire(r, old);
      ui.swapNotes[id] = 'Replaced ' + (old.name || 'the old exercise') + '. Its history stays under Progress.';
      let fresh = e ? fromLibrary(e, id) : Object.assign({}, old, { id: id, name: customName || '' });
      if (!e) ['group', 'oneDb', 'alts', 'hardText', 'rest', 'plate', 'plateDefault'].forEach(k => { delete fresh[k]; });
      r.days[di].ex[ei] = fresh;
    }, true);
  } else {
    mutateRoutine(r => { r.days[di].ex.push(e ? fromLibrary(e, id) : { id: id, name: customName || '', sets: 3, lo: 8, hi: 12, load: 'machine', kind: 'straight', step: TYPES.machine.step }); }, true);
  }
  ui.openDays[R.days[di] ? R.days[di].key : ''] = true;
  if (!e) { ui.editEx = id; ui.focusName = !customName; }
  renderPlan();
  const row = document.querySelector('#plan-root [data-exid="' + CSS.escape(id) + '"]'); if (row) row.scrollIntoView({ block: 'center' });
}
// An exercise added during a workout: today only (kept in routine.extras so its history has a name), or into the day's plan.
function addToToday(ex, keep) {
  const di = R.days.findIndex(d => d.key === state.day);
  mutateRoutine(r => { if (keep && di !== -1) r.days[di].ex.push(ex); else r.extras = (r.extras || []).filter(x => x.id !== ex.id).concat([ex]); }, false);
  applyRole();
  if (!keep) updateSession(sess => { sess.add = (sess.add || []).filter(x => x !== ex.id).concat([ex.id]); });
  ui.expanded[ex.id] = true; logSig = '';
  if (ui.focus) { focusOn(ex.id); return; }
  renderLog(true);
  const el = document.querySelector('#log-cards [data-card="' + CSS.escape(ex.id) + '"]'); if (el) el.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
}
function bindLibrary() {
  document.addEventListener('click', ev => { if (ev.target.closest('[data-addtoday]')) openLibrary('today', R.days.findIndex(d => d.key === state.day), -1); });
  const sh = $('#lib-sheet');
  sh.addEventListener('click', ev => {
    if (ev.target.closest('[data-sheet-close]')) { closeLibrary(); return; }
    const g = ev.target.closest('[data-lib-g]');
    if (g) { lib.g = g.dataset.libG; sh.querySelectorAll('[data-lib-g]').forEach(b => b.setAttribute('aria-pressed', String(b === g))); renderLibList(); return; }
    if (ev.target.closest('[data-lib-custom]')) { pickLibrary(null, lib.q.trim().slice(0, 60)); return; }
    const r = ev.target.closest('[data-lib]'); if (r) pickLibrary(LIBRARY[+r.dataset.lib]);
  });
  $('#lib-q').addEventListener('input', ev => { lib.q = ev.target.value; renderLibList(); });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !sh.hidden) closeLibrary(); });
}
function toInt(v, lo, hi, dflt) { const n = parseInt(v, 10); return isNaN(n) ? dflt : Math.max(lo, Math.min(hi, n)); }
function bindPlanEditor() {
  const root = $('#plan-root');
  root.addEventListener('toggle', e => {
    const d = e.target;
    if (d.matches && d.matches('details[data-acc="goal"]')) ui.goalOpen = d.open;
    else if (d.matches && d.matches('details.day-acc')) ui.openDays[d.dataset.key] = d.open;
  }, true);
  root.addEventListener('input', e => {
    const t = e.target;
    const dayEl = t.closest('.day-acc'), ed = t.closest('.ex-edit');
    if (t.dataset.df && dayEl) { const di = +dayEl.dataset.d; mutateRoutine(r => { r.days[di][t.dataset.df] = t.value; }); }
    else if (t.dataset.rf && ed && t.type !== 'checkbox' && t.tagName !== 'SELECT') {
      const di = +ed.dataset.d, ei = +ed.dataset.e, f = t.dataset.rf;
      mutateRoutine(r => {
        const ex = r.days[di].ex[ei];
        if (f === 'name') ex.name = t.value;
        else if (f === 'sets') ex.sets = toInt(t.value, 1, 10, ex.sets);
        else if (f === 'lo') { ex.lo = toInt(t.value, 1, 600, ex.lo); if (ex.hi < ex.lo) ex.hi = ex.lo; }
        else if (f === 'hi') { ex.hi = toInt(t.value, 1, 600, ex.hi); if (ex.hi < ex.lo) ex.hi = ex.lo; }
        else if (f === 'on' || f === 'off') ex[f] = toInt(t.value, 5, 600, ex[f] || (f === 'on' ? 30 : 60));
        else if (f === 'rest') { const v = parseInt(t.value, 10); if (isNaN(v) || v <= 0) delete ex.rest; else ex.rest = Math.min(900, v); }
      });
    }
  });
  root.addEventListener('change', e => {
    const t = e.target; const ed = t.closest('.ex-edit');
    if (t.dataset.sf && ed) {
      const ex = R.ex[R.days[+ed.dataset.d].ex[+ed.dataset.e].id]; const v = parseNum(t.value); const k = stepKey(ex, unitFor(ex));
      if (t.dataset.sf === 'base' && v != null && v >= 200) { t.value = ''; return; }
      updateSettings(st => { const m = t.dataset.sf === 'inc' ? 'jump' : 'bar'; st[m] = st[m] || {}; if (v == null || v < 0) delete st[m][k]; else st[m][k] = v; });
      logSig = ''; return;
    }
    if (ed && t.dataset.alt) {
      const l = t.dataset.alt;
      mutateRoutine(r => {
        const ex = r.days[+ed.dataset.d].ex[+ed.dataset.e];
        const rest = (ex.alts || []).filter(a => (typeof a === 'string' ? a : a && a.load) !== l);
        if (t.checked) rest.push(l);
        if (rest.length) ex.alts = rest; else delete ex.alts;
      }, true);
      return;
    }
    if (!ed || !t.dataset.rf) return;
    const di = +ed.dataset.d, ei = +ed.dataset.e, f = t.dataset.rf;
    if (f === 'ss') {
      mutateRoutine(r => {
        const xs = r.days[di].ex, ex = xs[ei];
        if (t.checked) {
          const nx = xs[ei + 1]; if (!nx) return;
          // Pairs only: free up anything either one was paired with before.
          [ex, nx].forEach(x => { if (x.ss) { const g = x.ss; xs.forEach(y => { if (y.ss === g) delete y.ss; }); } });
          const g = newId('s'); ex.ss = g; nx.ss = g;
        } else if (ex.ss) { const g = ex.ss; xs.forEach(y => { if (y.ss === g) delete y.ss; }); }
      }, true);
      return;
    }
    if (f === 'load') mutateRoutine(r => {
      const ex = r.days[di].ex[ei]; const k = t.value; ex.load = k; ex.step = TYPES[k].step;
      if (!TYPES[k].weighted) ex.kind = 'straight';
      if (k === 'cardio') { ex.sets = 1; ex.lo = 20; ex.hi = 30; ex.each = false; }
      else if (k === 'hiit') { ex.sets = 1; ex.lo = 6; ex.hi = 10; ex.each = false; ex.on = ex.on || 30; ex.off = ex.off || 60; delete ex.ss; }
      else if (k === 'time') { ex.lo = 30; ex.hi = 60; }
      else if (k === 'carry') { ex.lo = 30; ex.hi = 40; }
      else if (ex.lo > 30) { ex.lo = 8; ex.hi = 12; }
    }, true);
    else if (f === 'main') mutateRoutine(r => { r.days[di].ex[ei].kind = t.checked ? 'main' : 'straight'; }, true);
    else if (f === 'each') mutateRoutine(r => { r.days[di].ex[ei].each = t.checked; }, true);
    else if (f === 'oneDb') mutateRoutine(r => { r.days[di].ex[ei].oneDb = t.checked; }, true);
    else if (f === 'plate') mutateRoutine(r => { r.days[di].ex[ei].plate = t.checked; }, true);
    else if (f === 'zone') mutateRoutine(r => { const ex = r.days[di].ex[ei]; if (+t.value) ex.zone = +t.value; else delete ex.zone; }, true);
    else if (f === 'group') mutateRoutine(r => { const ex = r.days[di].ex[ei]; if (t.value) ex.group = t.value; else delete ex.group; }, true);
    else if (f === 'sets' || f === 'lo' || f === 'hi') renderPlan();
  });
  root.addEventListener('submit', e => {
    e.preventDefault();
    const st = $('#g-status');
    const nu = $('#g-bu').value;
    const sw = parseNum($('#g-sw').value), tw = parseNum($('#g-tw').value), bf = parseNum($('#g-bf').value);
    const dir = $('#g-dir').value, sd = $('#g-sd').value, td = $('#g-td').value;
    if (sw == null || toKg(sw, nu) < 30 || toKg(sw, nu) > 250) { st.textContent = 'Enter a starting weight in ' + nu + '.'; return; }
    if (!sd || !td || td <= sd) { st.textContent = 'The target date must come after the start date.'; return; }
    const goal = { direction: dir, startWeight: +toKg(sw, nu).toFixed(4), targetWeight: dir === 'maintain' || tw == null ? null : +toKg(tw, nu).toFixed(4), startDate: sd, targetDate: td, targetBf: bf || null };
    saveGoal(goal, nu, $('#g-deload').checked ? 6 : 0, ($('#g-name').value || '').trim().slice(0, 30));
    state.dayManual = false;
    st.textContent = 'Saved.';
    renderHeader();
  });
  root.addEventListener('click', e => {
    const b = e.target.closest('button[data-ract]'); if (!b) return;
    const a = b.dataset.ract;
    const dayEl = b.closest('.day-acc'); const item = b.closest('.ex-item');
    const di = dayEl ? +dayEl.dataset.d : -1, ei = item ? +item.dataset.e : -1;
    const swap = (arr, i, j) => { const x = arr[i]; arr[i] = arr[j]; arr[j] = x; };
    if (a === 'day-add') { const key = newId('k'); ui.openDays[key] = true; mutateRoutine(r => { r.days.push({ key: key, name: 'Day ' + (r.days.length + 1), focus: '', ex: [] }); }, true); }
    else if (a === 'ex-add') openLibrary('add', di, -1);
    else if (a === 'ex-edit') { const id = R.days[di].ex[ei].id; ui.editEx = ui.editEx === id ? null : id; renderPlan(); }
    else if (a === 'ex-done') { ui.editEx = null; mutateRoutine(r => { const ex = r.days[di].ex[+b.closest('.ex-edit').dataset.e]; if (!ex.name) ex.name = 'Untitled exercise'; }, true); }
    else if (a === 'day-up' && di > 0) mutateRoutine(r => swap(r.days, di, di - 1), true);
    else if (a === 'day-down') mutateRoutine(r => { if (di < r.days.length - 1) swap(r.days, di, di + 1); }, true);
    else if (a === 'ex-up' && ei > 0) mutateRoutine(r => swap(r.days[di].ex, ei, ei - 1), true);
    else if (a === 'ex-down') mutateRoutine(r => { const xs = r.days[di].ex; if (ei < xs.length - 1) swap(xs, ei, ei + 1); }, true);
    else if (a === 'ex-swap') { const ed = b.closest('.ex-edit'); openLibrary('swap', di, +ed.dataset.e); }
    else if (a === 'day-del') { if (arm(b, 'day:' + di, 'Tap again to remove')) mutateRoutine(r => { r.days[di].ex.forEach(x => retire(r, x)); r.days.splice(di, 1); }, true); }
    else if (a === 'ex-del') { const ed = b.closest('.ex-edit'); const ex2 = +ed.dataset.e; if (arm(b, 'ex:' + di + ':' + ex2, 'Tap again to remove')) { ui.editEx = null; mutateRoutine(r => { retire(r, r.days[di].ex[ex2]); r.days[di].ex.splice(ex2, 1); }, true); } }
  });
}
