// ---------- 1.7.0 · Export to CSV, and bring in history from Strong, Hevy or a Recomp Log CSV ----------
function csvCell(v) { if (v == null) return ''; const s = String(v); return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
function csvLine(a) { return a.map(csvCell).join(','); }
const CSV_HEAD = ['Date', 'Workout', 'Exercise', 'Equipment', 'Set', 'Weight', 'Unit', 'Reps', 'Distance', 'Distance unit', 'Seconds', 'Rounds'];
function workoutsCsv() {
  const look = exLookup(), out = [csvLine(CSV_HEAD)];
  allWorkouts().forEach(s => {
    const dayName = s.title || ((R.days.find(d => d.key === s.day) || {}).name) || '';
    Object.keys(s.ex || {}).forEach(id => {
      const ex = look[id] || { name: id, load: 'straight' }, eq = (TYPES[ex.load] || {}).label || '';
      let n = 0;
      (s.ex[id].sets || []).forEach(x => {
        if (!isDoneSet(x)) return; n++;
        const row = [s.date, dayName, ex.name, eq, n, '', '', '', '', '', '', ''];
        if (ex.load === 'cardio') { row[8] = x.w || ''; row[9] = x.w ? 'km' : ''; row[10] = x.r != null ? Math.round(x.r * 60) : ''; }
        else if (ex.load === 'hiit') row[11] = x.r;
        else if (ex.load === 'time') { row[10] = x.r; if (x.w) { row[5] = x.w; row[6] = x.u || unitFor(ex); } }
        else if (ex.load === 'carry') { row[5] = x.w; row[6] = x.u || unitFor(ex); row[8] = x.r; row[9] = 'm'; }
        else if (ex.load === 'band') row[7] = x.r;
        else { row[5] = x.w; row[6] = x.u || unitFor(ex); row[7] = x.r; }
        out.push(csvLine(row));
      });
    });
  });
  return out.join('\n') + '\n';
}
function weighInsCsv() {
  const u = (state.profile && state.profile.bodyUnit) || 'kg', out = [csvLine(['Date', 'Weight', 'Unit', 'Body fat %', 'Waist'])];
  Object.keys(state.body || {}).sort().forEach(k => { const e = state.body[k]; if (!e) return; out.push(csvLine([e.date || k, e.weight != null ? +fromKg(e.weight, u).toFixed(2) : '', e.weight != null ? u : '', e.bf || '', e.waist || ''])); });
  return out.join('\n') + '\n';
}
async function saveCsv(btn, name, text) {
  const old = btn.textContent; btn.disabled = true; btn.textContent = 'Preparing…';
  try {
    if (NA && NA.native) await NA.shareFile(name, text, 'Recomp Log ' + (/weigh/.test(name) ? 'weigh-ins' : 'workouts'));
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
  } catch (e) { if (!/cancel/i.test(String(e && e.message))) flashNotice('The file couldn’t be saved. Try again.'); }
  finally { btn.disabled = false; btn.textContent = old; }
}

// ---- Reading CSV ----
function parseCsv(text) {
  text = String(text || '').replace(/^\uFEFF/, '');
  const first = text.split(/\r?\n/, 1)[0] || '';
  const delim = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',';
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === delim) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); if (row.some(c => c !== '')) rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  row.push(cell); if (row.some(c => c !== '')) rows.push(row);
  return rows;
}
const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
// "2023-01-05 18:03:21", "2023-01-05T18:03", "5 Jan 2024, 18:03", "Jan 5, 2024 6:03 PM" → { date: '2023-01-05', t: '18:03' }
function parseWhen(s) {
  s = String(s || '').trim(); let m;
  if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2}))?/))) return { date: m[1] + '-' + m[2] + '-' + m[3], t: m[4] ? m[4].padStart(2, '0') + ':' + m[5] : '' };
  if ((m = s.match(/^(\d{1,2}) ([A-Za-z]{3})[a-z]* (\d{4}),? ?(\d{1,2})?:?(\d{2})?/)) && MONTHS[m[2].toLowerCase()]) return { date: m[3] + '-' + String(MONTHS[m[2].toLowerCase()]).padStart(2, '0') + '-' + m[1].padStart(2, '0'), t: m[4] ? m[4].padStart(2, '0') + ':' + m[5] : '' };
  if ((m = s.match(/^([A-Za-z]{3})[a-z]* (\d{1,2}),? (\d{4})/)) && MONTHS[m[1].toLowerCase()]) return { date: m[3] + '-' + String(MONTHS[m[1].toLowerCase()]).padStart(2, '0') + '-' + m[2].padStart(2, '0'), t: '' };
  if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/))) return { date: m[3] + '-' + m[1].padStart(2, '0') + '-' + m[2].padStart(2, '0'), t: '' };
  return null;
}
const num = v => { if (v == null || v === '') return null; const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
// Equipment in brackets, as Strong and Hevy name exercises: "Bench Press (Barbell)".
const EQUIP_MAP = [[/smith/, 'machine'], [/assist/, 'assist'], [/barbell|ez bar|trap bar/, 'barbell'], [/dumbbell/, 'db'], [/cable/, 'cable'], [/machine|plate|lever/, 'machine'], [/kettlebell/, 'kb'], [/band/, 'band'], [/body ?weight|weighted|reps only/, 'bw']];
const CARDIO_RE = /run|jog|walk|treadmill|row(ing|er)|bike|cycl|elliptical|stair|swim|ski erg|hike|cardio/;
// Strong / Hevy names that differ from ours.
const ALIASES = {
  'bench press|barbell': 'Barbell bench press', 'squat|barbell': 'Barbell back squat', 'back squat|barbell': 'Barbell back squat', 'bent over row|barbell': 'Barbell row',
  'overhead press|barbell': 'Overhead press', 'shoulder press|dumbbell': 'Seated dumbbell shoulder press', 'seated shoulder press|dumbbell': 'Seated dumbbell shoulder press', 'shoulder press|machine': 'Machine shoulder press',
  'bicep curl|dumbbell': 'Dumbbell curl', 'bicep curl|barbell': 'Barbell curl', 'bicep curl|cable': 'Cable curl', 'triceps pushdown|cable': 'Rope pushdown', 'triceps rope pushdown|cable': 'Rope pushdown',
  'incline bench press|dumbbell': 'Incline dumbbell press', 'incline bench press|barbell': 'Incline barbell bench press', 'bench press|dumbbell': 'Dumbbell bench press', 'chest press|machine': 'Machine chest press',
  'romanian deadlift|barbell': 'Romanian deadlift', 'romanian deadlift|dumbbell': 'Dumbbell Romanian deadlift', 'lateral raise|dumbbell': 'Dumbbell lateral raise', 'lateral raise|cable': 'Cable lateral raise',
  'leg curl|machine': 'Lying leg curl', 'lying leg curl|machine': 'Lying leg curl', 'seated leg curl|machine': 'Seated leg curl', 'seated row|cable': 'Seated cable row', 'seated cable row|cable': 'Seated cable row',
  'pull up|': 'Pull-up', 'pull up|bw': 'Pull-up', 'chin up|': 'Chin-up', 'chin up|bw': 'Chin-up', 'push up|': 'Push-up', 'push up|bw': 'Push-up', 'pull up|assist': 'Assisted pull-up',
  'hip thrust|barbell': 'Hip thrust', 'calf raise|machine': 'Standing calf raise', 'standing calf raise|machine': 'Standing calf raise', 'seated calf raise|machine': 'Seated calf raise',
  'lat pulldown|cable': 'Lat pulldown', 'lat pulldown|machine': 'Lat pulldown', 'face pull|cable': 'Face pull', 'deadlift|barbell': 'Deadlift', 'front squat|barbell': 'Front squat',
  'goblet squat|dumbbell': 'Goblet squat', 'goblet squat|kb': 'Kettlebell goblet squat', 'kettlebell swing|kb': 'Kettlebell swing', 'dumbbell row|dumbbell': 'One-arm dumbbell row', 'single arm row|dumbbell': 'One-arm dumbbell row',
  'leg extension|machine': 'Leg extension', 'leg press|machine': 'Leg press', 'hammer curl|dumbbell': 'Hammer curl', 'skullcrusher|barbell': 'Skull crusher', 'skull crusher|barbell': 'Skull crusher', 'shrug|dumbbell': 'Dumbbell shrug',
  'plank|': 'Plank', 'running|': 'Running', 'rowing|machine': 'Rowing machine', 'cycling|': 'Cycling', 'treadmill|': 'Treadmill run',
};
const keyOf = s => String(s || '').toLowerCase().replace(/\bdb\b/g, 'dumbbell').replace(/[^a-z0-9]+/g, '');
function splitName(n) {
  const m = String(n).match(/^(.*?)\s*\(([^)]*)\)\s*$/), base = (m ? m[1] : n).trim(), eqTxt = m ? m[2].toLowerCase() : '';
  let load = null; for (const [re, l] of EQUIP_MAP) if (re.test(eqTxt)) { load = l; break; }
  return { base: base, load: load };
}
// Find the exercise for an imported name: yours first (plan or past), then the library, else a new one.
function matchExercise(name, hint, idx) {
  const sp = splitName(name), base = sp.base.toLowerCase().replace(/-/g, ' '), load = sp.load || hint;
  const ew = { barbell: 'barbell', db: 'dumbbell', cable: 'cable', machine: 'machine', kb: 'kettlebell', band: 'band' }[load] || '';
  const tries = [ALIASES[base + '|' + (load || '')], ALIASES[base + '|'], ew + ' ' + base, base + ' ' + ew, base, name].filter(Boolean);
  for (const t of tries) { const k = keyOf(t); if (idx.mine[k]) return { ex: idx.mine[k], how: 'yours' }; }
  for (const t of tries) { const k = keyOf(t); if (idx.lib[k]) return { lib: idx.lib[k], how: 'library' }; }
  const cardio = CARDIO_RE.test(base) && !/row$/.test(base.trim()) || load === 'cardio';
  return { fresh: { name: sp.base + (sp.load ? ' (' + (TYPES[sp.load] || {}).label + ')' : ''), load: cardio ? 'cardio' : load || 'straight-guess' }, how: 'new' };
}
function matchIndex() {
  const mine = {}, lib = {}, look = exLookup();
  Object.keys(look).forEach(id => { const e = look[id]; if (e && e.name && !/^v-/.test(id)) mine[keyOf(e.name)] = mine[keyOf(e.name)] || e; });
  LIBRARY.forEach(e => { lib[keyOf(e[0])] = e; });
  return { mine: mine, lib: lib };
}
// Rows → workouts: [{ date, t, title, ex: [{ name, sets: [{w, r, dist, sec, unit}] , hint }] }]
function readExport(text) {
  const rows = parseCsv(text); if (rows.length < 2) throw new Error('This file is empty.');
  const H = rows[0].map(h => h.trim().toLowerCase()), col = n => H.indexOf(n);
  let fmt, get;
  if (col('exercise_title') !== -1 && col('start_time') !== -1) {
    fmt = 'Hevy'; const wk = col('weight_kg'), wl = col('weight_lbs');
    get = r => ({ when: r[col('start_time')], title: r[col('title')], ex: r[col('exercise_title')], set: r[col('set_type')] === 'warmup' ? 'W' : r[col('set_index')],
      w: num(r[wk !== -1 ? wk : wl]), unit: wk !== -1 ? 'kg' : wl !== -1 ? 'lb' : null, reps: num(r[col('reps')]), dist: num(r[col('distance_km')] ?? r[col('distance_miles')]), sec: num(r[col('duration_seconds')]) });
  } else if (col('exercise name') !== -1 && col('set order') !== -1) {
    fmt = 'Strong'; const wu = col('weight unit');
    get = r => ({ when: r[col('date')], title: r[col('workout name')], ex: r[col('exercise name')], set: r[col('set order')], w: num(r[col('weight')]), unit: wu !== -1 ? (/lb/i.test(r[wu]) ? 'lb' : 'kg') : null,
      reps: num(r[col('reps')]), dist: num(r[col('distance')]), sec: num(r[col('seconds')]) });
  } else if (col('exercise') !== -1 && col('workout') !== -1 && col('set') !== -1) {
    fmt = 'Recomp Log';
    get = r => ({ when: r[col('date')], title: r[col('workout')], ex: r[col('exercise')], eq: r[col('equipment')], set: r[col('set')], w: num(r[col('weight')]), unit: r[col('unit')] || null,
      reps: num(r[col('reps')]), dist: num(r[col('distance')]), sec: num(r[col('seconds')]), rounds: num(r[col('rounds')]) });
  } else throw new Error('This file isn’t one Recomp Log can read. It reads CSV exports from Strong and Hevy, and its own CSV export.');
  const wmap = new Map(); let rowsUsed = 0, unitKnown = true;
  rows.slice(1).forEach(r => {
    const x = get(r); if (!x.ex) return;
    if (/^w$|rest|warm/i.test(String(x.set || ''))) return;
    const wh = parseWhen(x.when); if (!wh) return;
    const key = wh.date + ' ' + wh.t + ' ' + (x.title || '');
    if (!wmap.has(key)) wmap.set(key, { date: wh.date, t: wh.t, title: (x.title || '').trim(), ex: new Map() });
    const w = wmap.get(key);
    if (!w.ex.has(x.ex)) w.ex.set(x.ex, { name: x.ex.trim(), eq: x.eq, sets: [] });
    if (x.w == null && x.reps == null && x.dist == null && x.sec == null && x.rounds == null) return;
    if (x.unit == null && x.w) unitKnown = false;
    w.ex.get(x.ex).sets.push(x); rowsUsed++;
  });
  const workouts = [...wmap.values()].map(w => Object.assign(w, { ex: [...w.ex.values()].filter(e => e.sets.length) })).filter(w => w.ex.length).sort((a, b) => (a.date + a.t).localeCompare(b.date + b.t));
  return { fmt: fmt, workouts: workouts, rows: rowsUsed, unitKnown: fmt === 'Recomp Log' ? true : unitKnown };
}
function loadFromEq(label) { const k = Object.keys(TYPES).find(t => TYPES[t].label === label); return k || null; }
// Work out what would be imported, without changing anything.
function planImport(data, unit) {
  const idx = matchIndex(), exMap = new Map(), skipped = [], sessions = {};
  const have = {}; Object.keys(state.sessions || {}).forEach(k => { const s = state.sessions[k]; if (s && s.date && hasLogged(s)) have[s.date] = (have[s.date] || 0) + 1; });
  const keys = {};
  data.workouts.forEach(w => {
    if (have[w.date]) { skipped.push(w); return; }
    const exOut = {};
    w.ex.forEach(e => {
      let m = exMap.get(e.name);
      if (!m) {
        const hint = e.eq ? loadFromEq(e.eq) : (e.sets.some(s => s.rounds) ? 'hiit' : e.sets.every(s => !s.reps && (s.dist || s.sec)) ? (e.sets.some(s => s.dist) || CARDIO_RE.test(e.name.toLowerCase()) ? 'cardio' : 'time') : null);
        m = matchExercise(e.name, hint, idx); m.src = e.name; m.hint = hint;
        if (m.fresh && m.fresh.load === 'straight-guess') m.fresh.load = hint || (e.sets.some(s => s.w > 0) ? 'machine' : 'bw');
        exMap.set(e.name, m);
      }
      const ex = m.ex || (m.lib ? { load: m.lib[1] } : m.fresh);
      const sets = e.sets.map(s => {
        const u = s.unit || unit;
        if (ex.load === 'cardio') return { w: s.dist != null ? +s.dist : null, r: s.sec != null ? +(s.sec / 60).toFixed(1) : s.reps, done: true };
        if (ex.load === 'hiit') return { w: null, r: s.rounds || s.reps, done: true };
        if (ex.load === 'time') return { w: s.w || 0, r: s.sec != null ? s.sec : s.reps, u: u, done: true };
        if (ex.load === 'carry') return { w: s.w, r: s.dist != null ? Math.round(s.dist * (data.fmt === 'Recomp Log' ? 1 : 1000)) : s.reps, u: u, done: true };
        if (ex.load === 'assist') return { w: s.w != null ? -Math.abs(s.w) : null, r: s.reps, u: u, done: true };
        return { w: ex.load === 'band' ? null : (s.w != null ? s.w : 0), r: s.reps, u: u, done: true };
      }).filter(s => s.r != null && s.r > 0);
      if (sets.length) exOut[e.name] = sets;
    });
    if (!Object.keys(exOut).length) return;
    let k = w.date + '_imp'; keys[k] = (keys[k] || 0) + 1; if (keys[k] > 1) k += keys[k];
    sessions[k] = { date: w.date, day: 'imp', title: w.title || 'Imported workout', imported: data.fmt, ex: exOut };
  });
  const list = [...exMap.values()];
  const dates = Object.values(sessions).map(s => s.date).sort();
  return { fmt: data.fmt, sessions: sessions, n: Object.keys(sessions).length, skipped: skipped.length, exercises: list, first: dates[0], last: dates[dates.length - 1],
    mine: list.filter(m => m.how === 'yours').length, lib: list.filter(m => m.how === 'library').length, fresh: list.filter(m => m.how === 'new').length };
}
// Write it: exercises that aren't in your plan are added as past exercises (they show in Progress and their history).
function applyImport(pl) {
  const p = clone(state.profile), r = Object.assign({ days: [] }, p.routine); r.retired = (r.retired || []).slice();
  const taken = {}; Object.keys(exLookup()).forEach(id => { taken[id] = 1; });
  const idFor = new Map();
  pl.exercises.forEach(m => {
    if (m.ex) { idFor.set(m.src, m.ex.id); return; }
    let ex;
    if (m.lib) ex = fromLibrary(m.lib, '');
    else { const l = m.fresh.load; ex = { name: m.fresh.name, sets: 3, lo: l === 'cardio' ? 20 : 8, hi: l === 'cardio' ? 40 : 12, load: l, kind: 'straight', step: (TYPES[l] || TYPES.machine).step }; ex.group = guessMuscle(ex); }
    let id = 'imp-' + slugOf(ex.name), n = 2; while (taken[id]) id = 'imp-' + slugOf(ex.name) + '-' + n++;
    ex.id = id; taken[id] = 1; r.retired.push(ex); idFor.set(m.src, id);
  });
  const sess = {};
  Object.keys(pl.sessions).forEach(k => { const s = pl.sessions[k], ex = {}; Object.keys(s.ex).forEach(nm => { ex[idFor.get(nm)] = { sets: s.ex[nm] }; }); sess[k] = Object.assign({}, s, { ex: ex, updatedAt: new Date().toISOString() }); });
  p.routine = r; state.profile = p; applyRole();
  state.sessions = Object.assign({}, state.sessions, sess); logSig = '';
  if (signedIn()) {
    const jobs = [[base(), p]]; Object.keys(sess).forEach(k => jobs.push([sessPath(k), sess[k]]));
    (async () => { try { for (const j of jobs) await writeDoc(j[0], j[1]); } catch (e) { flashNotice('Part of the import didn’t reach your account yet. It will retry when you’re online.'); } })();
  } else {
    try { lsWrite(); } catch (e) { flashNotice('There isn’t enough space on this phone for that import.'); return false; }
  }
  return true;
}

// ---- Profile card ----
const xfer = { data: null, plan: null, unit: null, err: '', open: false, showEx: false };
function transferCardHtml() {
  let body = '<p class="small" style="margin:0">Save your workouts or weigh-ins as a CSV file to open in a spreadsheet. Or bring in your history from Strong or Hevy.</p>'
    + '<div class="selrow"><button type="button" class="btn sec" data-xfer="csv-w">Export workouts</button><button type="button" class="btn sec" data-xfer="csv-b">Export weigh-ins</button></div>'
    + '<label class="btn sec filebtn">Bring in workouts (CSV)<input type="file" accept=".csv,text/csv,text/comma-separated-values,text/plain" data-xfer="file"></label>'
    + '<p class="muted small" style="margin:0">In Strong: Settings → Export data. In Hevy: Settings → Export &amp; import data → Export workouts.</p>';
  if (xfer.err) body += '<p class="small" role="alert" style="margin:0;color:var(--bad)">' + esc(xfer.err) + '</p>';
  const pl = xfer.plan;
  if (pl) {
    body += '<div class="xfer-sum" role="status"><b>' + esc(pl.fmt) + ' export: ' + pl.n + ' workout' + (pl.n === 1 ? '' : 's') + '</b>'
      + (pl.n ? '<span>' + fmtDate(pl.first) + ' ' + pl.first.slice(0, 4) + ' – ' + fmtDate(pl.last) + ' ' + pl.last.slice(0, 4) + '</span>' : '')
      + '<span>' + pl.exercises.length + ' exercises: ' + pl.mine + ' match yours, ' + pl.lib + ' from the library, ' + pl.fresh + ' new</span>'
      + (pl.skipped ? '<span>' + pl.skipped + ' skipped: you already logged a workout on that day</span>' : '') + '</div>'
      + (!xfer.data.unitKnown ? '<div class="set-line"><div><b>Weights in this file are in</b><small>The file doesn’t say; pick what you used in ' + esc(pl.fmt) + '</small></div><div class="seg" role="group" aria-label="Weight unit">' + ['kg', 'lb'].map(u => '<button type="button" data-xfer-unit="' + u + '" aria-pressed="' + (xfer.unit === u) + '">' + u + '</button>').join('') + '</div></div>' : '')
      + '<button type="button" class="linklike small" data-xfer="showex" aria-expanded="' + xfer.showEx + '">' + (xfer.showEx ? 'Hide' : 'Show') + ' how exercises will be matched</button>'
      + (xfer.showEx ? '<ul class="xfer-ex">' + pl.exercises.map(m => '<li><span>' + esc(m.src) + '</span><span>' + (m.ex ? '→ ' + esc(m.ex.name) : m.lib ? '→ ' + esc(m.lib[0]) + ' <small>(library)</small>' : '<small>new exercise</small>') + '</span></li>').join('') + '</ul>' : '')
      + '<div class="ed-actions"><button type="button" class="btn" data-xfer="go"' + (pl.n ? '' : ' disabled') + '>Bring in ' + pl.n + ' workout' + (pl.n === 1 ? '' : 's') + '</button><button type="button" class="btn sec" data-xfer="cancel">Cancel</button></div>'
      + '<p class="muted small" style="margin:0">They show in Progress and in each exercise’s history, and your suggestions use them. Nothing you’ve logged is changed. Save a backup first if you want to be able to undo it.</p>';
  }
  return '<details class="card acc" data-acc="xfer"' + (xfer.open || pl ? ' open' : '') + '><summary><span><b>Export and import</b><small>CSV files · Strong · Hevy</small></span></summary><div class="stack" style="margin-top:12px">' + body + '</div></details>';
}
function renderTransfer() { const el = document.querySelector('details[data-acc="xfer"]'); if (el) el.outerHTML = transferCardHtml(); }
function bindTransfer() {
  document.addEventListener('toggle', e => { const d = e.target; if (d.matches && d.matches('details[data-acc="xfer"]')) xfer.open = d.open; }, true);
  document.addEventListener('change', e => {
    const f = e.target.closest && e.target.closest('[data-xfer="file"]'); if (!f || !f.files || !f.files[0]) return;
    const rd = new FileReader();
    rd.onerror = () => { xfer.err = 'That file couldn’t be read.'; renderTransfer(); };
    rd.onload = () => {
      try {
        xfer.data = readExport(String(rd.result)); xfer.err = ''; xfer.showEx = false;
        xfer.unit = (state.profile && state.profile.bodyUnit) || 'kg';
        xfer.plan = planImport(xfer.data, xfer.unit);
        if (!xfer.data.workouts.length) { xfer.err = 'No workouts found in that file.'; xfer.plan = null; }
      } catch (err) { xfer.err = err.message || 'That file couldn’t be read.'; xfer.plan = null; }
      renderTransfer();
      const s = document.querySelector('.xfer-sum, details[data-acc="xfer"] [role="alert"]'); if (s) s.scrollIntoView({ block: 'center' });
    };
    rd.readAsText(f.files[0]);
  });
  document.addEventListener('click', e => {
    const u = e.target.closest('[data-xfer-unit]'); if (u && xfer.data) { xfer.unit = u.dataset.xferUnit; xfer.plan = planImport(xfer.data, xfer.unit); renderTransfer(); return; }
    const b = e.target.closest('[data-xfer]'); if (!b || b.tagName === 'INPUT') return;
    const a = b.dataset.xfer;
    if (a === 'csv-w') saveCsv(b, 'recomp-log-workouts-' + todayIso() + '.csv', workoutsCsv());
    else if (a === 'csv-b') saveCsv(b, 'recomp-log-weigh-ins-' + todayIso() + '.csv', weighInsCsv());
    else if (a === 'cancel') { xfer.plan = null; xfer.data = null; renderTransfer(); }
    else if (a === 'showex') { xfer.showEx = !xfer.showEx; renderTransfer(); }
    else if (a === 'go' && xfer.plan && !state.readonly) {
      const n = xfer.plan.n;
      if (applyImport(xfer.plan)) { xfer.plan = null; xfer.data = null; renderProfile(); flashNotice('Brought in ' + n + ' workout' + (n === 1 ? '' : 's') + '. See them in Progress.'); }
    }
  });
}
