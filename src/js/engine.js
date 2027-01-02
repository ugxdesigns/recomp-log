// Suggestion engine: plans every set from history. Shared by the app and tests/engine.test.cjs.
// ---- Owner's plan constants (from the Lean Recomp Plan doc) ----
const START = '2026-11-07';
const END = '2027-01-29';
const SCAN_DATE = '2026-11-01';
const START_WEIGHT = 78.65;
const GOAL_WEIGHT = 75;
const GOAL_BF = 15;
const OWNER_GOAL = { start: START, end: END, baseline: SCAN_DATE, startWeight: START_WEIGHT, goalWeight: GOAL_WEIGHT, goalBf: GOAL_BF, direction: 'lose', deloadEvery: 6, bodyUnit: 'kg' };

// Day finishers, as real exercises (they used to be notes, so they couldn't be logged or timed).
const FINISHERS = {
  pull: { id: 'bike-row-intervals', name: 'Bike or rower intervals', sets: 1, lo: 5, hi: 8, kind: 'straight', load: 'hiit', step: 0, on: 30, off: 60, note: 'On the bike or rower: 30 s hard, 60 s easy.' },
  push: { id: 'incline-walk', name: 'Incline treadmill walk', sets: 1, lo: 8, hi: 12, kind: 'straight', load: 'cardio', step: 0.5, zone: 2, note: 'Incline 10–12%, without holding the rails.' },
};
const OLD_FINISHER_NOTES = { 'Finish with 8 min on the bike or rower: 30 s hard, 60 s easy, 5 rounds.': 'pull', 'Finish with an 8 min incline walk at 10–12%, without holding the rails.': 'push' };
const PLAN = [
  { key: 'd1', name: 'Upper', focus: 'Strength', ex: [
    { id: 'incline-db-press', name: 'Incline dumbbell press', sets: 3, lo: 6, hi: 8, kind: 'main', load: 'db', step: 2.5 },
    { id: 'cs-row', name: 'Chest-supported row', sets: 3, lo: 6, hi: 8, kind: 'main', load: 'machine', step: 2.5 },
    { id: 'pull-up', name: 'Neutral-grip pull-up', sets: 3, lo: 6, hi: 10, kind: 'straight', load: 'bw', step: 2.5 },
    { id: 'db-shoulder-press', name: 'Seated DB shoulder press', sets: 3, lo: 8, hi: 10, kind: 'straight', load: 'db', step: 2.5 },
    { id: 'cable-lateral', name: 'Cable lateral raise', sets: 3, lo: 12, hi: 15, kind: 'straight', load: 'cable', step: 2.5 },
    { id: 'rope-pushdown', name: 'Rope pushdown', sets: 3, lo: 10, hi: 12, kind: 'straight', load: 'cable', step: 2.5 },
  ] },
  { key: 'd2', name: 'Lower A', focus: 'Quads', note: 'Start with box jumps, 3 × 3, after your warm-up. They aren’t logged.', ex: [
    { id: 'squat', name: 'Barbell back squat', sets: 3, lo: 5, hi: 7, kind: 'main', load: 'barbell', step: 2.5 },
    { id: 'leg-press', name: 'Leg press', sets: 3, lo: 10, hi: 12, kind: 'straight', load: 'machine', step: 5, plateDefault: true },
    { id: 'lying-leg-curl', name: 'Lying leg curl', sets: 3, lo: 10, hi: 12, kind: 'straight', load: 'machine', step: 2.5 },
    { id: 'leg-extension', name: 'Leg extension', sets: 3, lo: 12, hi: 15, kind: 'straight', load: 'machine', step: 2.5 },
    { id: 'standing-calf', name: 'Standing calf raise', sets: 3, lo: 10, hi: 12, kind: 'straight', load: 'machine', step: 5 },
    { id: 'hanging-raise', name: 'Hanging knee or leg raise', sets: 3, lo: 10, hi: 15, kind: 'straight', load: 'bw', step: 0,
      hardText: 'All sets hit 15. Make it harder: straighter legs, a slower lowering, or a light dumbbell between your feet.' },
  ] },
  { key: 'd3', name: 'Pull', focus: 'Back, biceps', ex: [
    { id: 'lat-pulldown', name: 'Lat pulldown', sets: 3, lo: 8, hi: 10, kind: 'main', load: 'cable', step: 2.5 },
    { id: 'sa-cable-row', name: 'Single-arm cable row', sets: 3, lo: 10, hi: 12, kind: 'straight', load: 'cable', step: 2.5, each: true },
    { id: 'straight-arm-pulldown', name: 'Straight-arm pulldown', sets: 2, lo: 12, hi: 15, kind: 'straight', load: 'cable', step: 2.5 },
    { id: 'face-pull', name: 'Face pull', sets: 3, lo: 12, hi: 15, kind: 'straight', load: 'cable', step: 2.5 },
    { id: 'db-lateral', name: 'DB lateral raise (light)', sets: 3, lo: 15, hi: 20, kind: 'straight', load: 'db', step: 1 },
    { id: 'incline-curl', name: 'Incline DB curl', sets: 3, lo: 10, hi: 12, kind: 'straight', load: 'db', step: 1 },
    { id: 'hammer-curl', name: 'Hammer curl', sets: 3, lo: 10, hi: 12, kind: 'straight', load: 'db', step: 1 },
    FINISHERS.pull,
  ] },
  { key: 'd4', name: 'Push', focus: 'Chest, delts', ex: [
    { id: 'flat-db-press', name: 'Flat dumbbell press', sets: 3, lo: 6, hi: 10, kind: 'main', load: 'db', step: 2.5 },
    { id: 'machine-incline', name: 'Machine incline press', sets: 3, lo: 8, hi: 12, kind: 'straight', load: 'machine', step: 2.5 },
    { id: 'cable-fly', name: 'Low-to-high cable fly', sets: 2, lo: 12, hi: 15, kind: 'straight', load: 'cable', step: 2.5 },
    { id: 'lateral-raise', name: 'Machine or DB lateral raise', sets: 4, lo: 12, hi: 20, kind: 'straight', load: 'db', step: 1 },
    { id: 'oh-triceps', name: 'Overhead cable triceps ext.', sets: 3, lo: 10, hi: 12, kind: 'straight', load: 'cable', step: 2.5 },
    { id: 'cable-crunch', name: 'Cable crunch', sets: 3, lo: 10, hi: 15, kind: 'straight', load: 'cable', step: 2.5 },
    FINISHERS.push,
  ] },
  { key: 'd5', name: 'Lower B', focus: 'Hinge, glutes', ex: [
    { id: 'rdl', name: 'Romanian deadlift', sets: 3, lo: 6, hi: 8, kind: 'main', load: 'barbell', step: 2.5 },
    { id: 'bss', name: 'Bulgarian split squat', sets: 3, lo: 8, hi: 10, kind: 'straight', load: 'db', step: 2.5, each: true },
    { id: 'hip-thrust', name: 'Hip thrust', sets: 3, lo: 8, hi: 12, kind: 'straight', load: 'barbell', step: 2.5 },
    { id: 'seated-leg-curl', name: 'Seated leg curl', sets: 3, lo: 10, hi: 12, kind: 'straight', load: 'machine', step: 2.5 },
    { id: 'seated-calf', name: 'Seated calf raise', sets: 3, lo: 12, hi: 15, kind: 'straight', load: 'machine', step: 5 },
    { id: 'farmer-carry', name: 'Farmer carry', sets: 3, lo: 30, hi: 40, kind: 'straight', load: 'carry', step: 2.5 },
  ] },
];

// Exercise types a person can pick in their own routine.
const TYPES = {
  barbell: { label: 'Barbell', weighted: true, step: 2.5 },
  db: { label: 'Dumbbell', weighted: true, step: 2.5 },
  machine: { label: 'Machine', weighted: true, step: 2.5 },
  assist: { label: 'Assisted machine', weighted: true, step: 2.5 },
  cable: { label: 'Cable', weighted: true, step: 2.5 },
  bw: { label: 'Bodyweight', weighted: false, step: 0 },
  time: { label: 'Timed hold', weighted: false, step: 0 },
  carry: { label: 'Carry', weighted: false, step: 2.5 },
  cardio: { label: 'Cardio', weighted: false, step: 0.5 },
  kb: { label: 'Kettlebell', weighted: true, step: 4 },
  band: { label: 'Resistance band', weighted: false, step: 0 },
  hiit: { label: 'Intervals (HIIT)', weighted: false, step: 0 },
};
const REP_WORD = { carry: 'Metres', time: 'Seconds', cardio: 'Minutes', hiit: 'Rounds' };
// Kettlebells come in fixed sizes, so weights snap to a real bell instead of adding 2.5 kg.
const BELLS = { kg: [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 32, 36, 40, 44, 48], lb: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 70, 80, 90, 100] };
// The bell at or just below w (dir -1), at or just above (dir 1), or the nearest (dir 0).
function snapBell(w, unit, dir) {
  if (w == null || !(w > 0)) return w;
  const b = BELLS[unit === 'lb' ? 'lb' : 'kg'];
  if (dir > 0) { for (let i = 0; i < b.length; i++) if (b[i] >= w - 1e-9) return b[i]; return b[b.length - 1]; }
  if (dir < 0) { for (let i = b.length - 1; i >= 0; i--) if (b[i] <= w + 1e-9) return b[i]; return b[0]; }
  return b.reduce((a, x) => (Math.abs(x - w) < Math.abs(a - w) ? x : a), b[0]);
}
// The next bell up from w (for "go up").
function nextBell(w, unit) { const b = BELLS[unit === 'lb' ? 'lb' : 'kg']; for (let i = 0; i < b.length; i++) if (b[i] > w + 1e-9) return b[i]; return b[b.length - 1]; }

function mk(id, name, sets, lo, hi, load, kind, extra) { return Object.assign({ id: id, name: name, sets: sets, lo: lo, hi: hi, load: load, kind: kind || 'straight', step: TYPES[load].step }, extra || {}); }
const TEMPLATES = {
  recomp5: { label: '5-day recomp plan', blurb: 'Upper, Lower A, Pull, Push, Lower B. About an hour each.', days: PLAN },
  full3: { label: '3-day full body', blurb: 'Three whole-body workouts a week. Good for busy weeks or getting started.', days: [
    { key: 'fa', name: 'Full body A', focus: 'Squat, press', ex: [
      mk('fa-squat', 'Barbell back squat', 3, 5, 7, 'barbell', 'main'),
      mk('fa-db-press', 'Flat dumbbell press', 3, 6, 10, 'db', 'main'),
      mk('fa-pulldown', 'Lat pulldown', 3, 8, 10, 'cable'),
      mk('fa-leg-curl', 'Lying leg curl', 3, 10, 12, 'machine'),
      mk('fa-plank', 'Plank', 3, 30, 60, 'time'),
    ] },
    { key: 'fb', name: 'Full body B', focus: 'Hinge, row', ex: [
      mk('fb-rdl', 'Romanian deadlift', 3, 6, 8, 'barbell', 'main'),
      mk('fb-row', 'Chest-supported row', 3, 6, 8, 'machine', 'main'),
      mk('fb-ohp', 'Seated DB shoulder press', 3, 8, 10, 'db'),
      mk('fb-leg-press', 'Leg press', 3, 10, 12, 'machine', 'straight', { step: 5, plateDefault: true }),
      mk('fb-knee-raise', 'Hanging knee raise', 3, 10, 15, 'bw'),
    ] },
    { key: 'fc', name: 'Full body C', focus: 'Single leg, pull', ex: [
      mk('fc-incline', 'Incline dumbbell press', 3, 6, 8, 'db', 'main'),
      mk('fc-bss', 'Bulgarian split squat', 3, 8, 10, 'db', 'straight', { each: true }),
      mk('fc-pullup', 'Assisted or bodyweight pull-up', 3, 6, 10, 'bw'),
      mk('fc-hip-thrust', 'Hip thrust', 3, 8, 12, 'barbell'),
      mk('fc-lateral', 'Cable lateral raise', 3, 12, 15, 'cable'),
      mk('fc-curl', 'Dumbbell curl', 3, 10, 12, 'db', 'straight', { step: 1 }),
    ] },
  ] },
  ul4: { label: '4-day upper / lower', blurb: 'Two upper and two lower days. Each muscle twice a week.', days: [
    { key: 'ua', name: 'Upper A', focus: 'Press, row', ex: [
      mk('ua-db-press', 'Flat dumbbell press', 3, 6, 8, 'db', 'main'),
      mk('ua-row', 'Chest-supported row', 3, 6, 8, 'machine', 'main'),
      mk('ua-ohp', 'Seated DB shoulder press', 3, 8, 10, 'db'),
      mk('ua-pulldown', 'Lat pulldown', 3, 8, 10, 'cable'),
      mk('ua-pushdown', 'Rope pushdown', 3, 10, 12, 'cable'),
      mk('ua-curl', 'Dumbbell curl', 3, 10, 12, 'db', 'straight', { step: 1 }),
    ] },
    { key: 'la', name: 'Lower A', focus: 'Squat', ex: [
      mk('la-squat', 'Barbell back squat', 3, 5, 7, 'barbell', 'main'),
      mk('la-rdl', 'Romanian deadlift', 3, 8, 10, 'barbell'),
      mk('la-ext', 'Leg extension', 3, 12, 15, 'machine'),
      mk('la-curl', 'Lying leg curl', 3, 10, 12, 'machine'),
      mk('la-calf', 'Standing calf raise', 3, 10, 12, 'machine', 'straight', { step: 5 }),
    ] },
    { key: 'ub', name: 'Upper B', focus: 'Incline, pull', ex: [
      mk('ub-incline', 'Incline dumbbell press', 3, 6, 8, 'db', 'main'),
      mk('ub-pullup', 'Pull-up or assisted pull-up', 3, 6, 10, 'bw'),
      mk('ub-sa-row', 'Single-arm cable row', 3, 10, 12, 'cable', 'straight', { each: true }),
      mk('ub-lateral', 'Cable lateral raise', 3, 12, 15, 'cable'),
      mk('ub-oh-tri', 'Overhead cable triceps ext.', 3, 10, 12, 'cable'),
      mk('ub-hammer', 'Hammer curl', 3, 10, 12, 'db', 'straight', { step: 1 }),
    ] },
    { key: 'lb', name: 'Lower B', focus: 'Hinge, glutes', ex: [
      mk('lb-leg-press', 'Leg press', 3, 8, 10, 'machine', 'main', { step: 5, plateDefault: true }),
      mk('lb-hip-thrust', 'Hip thrust', 3, 8, 12, 'barbell'),
      mk('lb-bss', 'Bulgarian split squat', 3, 8, 10, 'db', 'straight', { each: true }),
      mk('lb-seated-curl', 'Seated leg curl', 3, 10, 12, 'machine'),
      mk('lb-plank', 'Plank', 3, 30, 60, 'time'),
    ] },
  ] },
  blank: { label: 'Build my own', blurb: 'Start with an empty day and add your own exercises, including cardio and holds.', days: [
    { key: 'd1', name: 'Day 1', focus: '', ex: [] },
  ] },
};

// ---- Equipment options ----
// An exercise can list other equipment it can be done with (ex.alts). Each option is its own
// exercise behind the scenes, id "<id>@<type>", so weights, suggestions and history never mix.
const EQUIP = ['barbell', 'db', 'machine', 'cable', 'assist'];
const EQUIP_WORD = { barbell: 'barbell', db: 'dumbbell', machine: 'machine', cable: 'cable', assist: 'assisted' };
function altLoads(e) {
  const out = [];
  (e.alts || []).forEach(a => { const l = typeof a === 'string' ? a : a && a.load; if (EQUIP.indexOf(l) !== -1 && l !== e.load && out.indexOf(l) === -1) out.push(l); });
  return out;
}
// Dumbbell exercises: a pair (weight is per dumbbell) or one dumbbell (pullover, goblet squat,
// single-arm row). Set on the Plan tab; if never set, guessed from the name.
const ONE_DB = /pullover|pull-over|goblet|single[- ]arm|one[- ]arm|concentration|overhead[^,]*(tricep|extension)|tricep[^,]*overhead|\bsa\b/i;
function oneDb(ex) {
  if (!ex || ex.load !== 'db') return false;
  if (ex.oneDb != null) return !!ex.oneDb;
  return ONE_DB.test(String(ex.name || ''));
}
function variantId(id, load) { return id + '@' + load; }
function baseIdOf(id) { const s = String(id); const i = s.indexOf('@'); return i === -1 ? s : s.slice(0, i); }
function variantName(name, load) {
  const w = EQUIP_WORD[load], re = /\b(barbell|dumbbells?|db|machine|cable)\b/i;
  const n = String(name || '').trim();
  if (load === 'assist') return /assist/i.test(n) ? n : 'Assisted ' + (n ? n.charAt(0).toLowerCase() + n.slice(1) : 'exercise');
  if (re.test(n)) return n.replace(re, (m, g, at) => (at === 0 ? w[0].toUpperCase() + w.slice(1) : w));
  return (n || 'Exercise') + ' (' + w + ')';
}
function makeVariant(e, load) {
  const a = (e.alts || []).find(x => x && typeof x === 'object' && x.load === load);
  const v = Object.assign({}, e, { id: variantId(e.id, load), load: load, step: TYPES[load].step, name: (a && a.name) || variantName(e.name, load), base: e.id, via: load, baseName: e.name, baseLoad: e.load });
  delete v.alts; delete v.plate; delete v.plateDefault;
  if (load === 'machine' && (e.load === 'barbell' || /smith/i.test(v.name))) v.plateDefault = true;
  return v;
}
function indexRoutine(days) {
  const ex = {};
  (days || []).forEach(d => (d.ex || []).forEach(e => {
    const alts = altLoads(e), equip = alts.length ? [e.load].concat(alts) : null;
    ex[e.id] = Object.assign({ day: d.key }, e, { equip: equip });
    alts.forEach(l => { ex[variantId(e.id, l)] = Object.assign({ day: d.key }, makeVariant(e, l), { equip: equip }); });
  }));
  return ex;
}
const EXERCISES = indexRoutine(PLAN);

const PLATES_KG = [25, 20, 15, 10, 5, 2.5, 1.25];
const PLATES_LB = [45, 35, 25, 10, 5, 2.5];
const LB = 0.45359237;
const LB_STEP = { barbell: 5, db: 5, machine: 10, cable: 5, bw: 5, carry: 5, time: 5, kb: 5 };
function toKg(w, u) { return w == null ? null : (u === 'lb' ? w * LB : w); }
function fromKg(kg, u) { return kg == null ? null : (u === 'lb' ? kg / LB : kg); }
function convert(w, from, to) {
  if (w == null || (from || 'kg') === (to || 'kg')) return w;
  const kg = toKg(w, from || 'kg');
  return Math.round((to === 'lb' ? kg / LB : kg) * 2) / 2;
}
function defaultStep(ex, unit) {
  const base = ex.step != null ? ex.step : (TYPES[ex.load] ? TYPES[ex.load].step : 2.5);
  if (ex.load === 'cardio') return base;
  if (ex.load === 'kb') return unit === 'lb' ? 5 : 4;
  if (unit === 'lb') return base === 0 ? 0 : (LB_STEP[ex.load] || 5);
  return base;
}

// ---- Dates (ISO strings, computed in UTC so they never drift) ----
function parseDate(s) { const p = s.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2])); }
function isoDate(dt) { return dt.toISOString().slice(0, 10); }
function addDays(s, n) { const d = parseDate(s); d.setUTCDate(d.getUTCDate() + n); return isoDate(d); }
function daysBetween(a, b) { return Math.round((parseDate(b) - parseDate(a)) / 86400000); }
function dow(s) { return parseDate(s).getUTCDay(); }
function weekStart(d) { return addDays(d, -((dow(d) + 6) % 7)); }
// Training weeks run Sunday to Saturday. Week 1 is the week of the start date; a Thursday, Friday or Saturday
// start joins the next full week, so week 1 is never just a day or two.
function weekAnchor(start) { const d = dow(start), sun = addDays(start, -d); return d >= 4 ? addDays(sun, 7) : sun; }
function weekOf(date, start) { start = start || START; if (!date || date < start) return 0; return Math.max(1, Math.floor(daysBetween(weekAnchor(start), date) / 7) + 1); }
function weekRange(w, start) { start = start || START; const A = weekAnchor(start); return [w <= 1 ? start : addDays(A, (w - 1) * 7), addDays(A, Math.max(1, w) * 7 - 1)]; }
function totalWeeks(g) { return Math.max(1, weekOf(g.end, g.start)); }
function isDeload(date, g) { g = g || OWNER_GOAL; const w = weekOf(date, g.start); return !!(g.deloadEvery && w > 0 && w % g.deloadEvery === 0); }
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function fmtDate(s, withDay) { const d = parseDate(s); return (withDay ? WD[d.getUTCDay()] + ' ' : '') + d.getUTCDate() + ' ' + MO[d.getUTCMonth()]; }

// First and last day of the training week a date falls in (Sunday to Saturday).
function cycleStart(date, start) {
  if (!start || date < start) return addDays(date, -dow(date));
  return weekRange(weekOf(date, start), start)[0];
}
function cycleEnd(date, start) {
  if (!start || date < start) return addDays(date, 6 - dow(date));
  return weekRange(weekOf(date, start), start)[1];
}
function hasLogged(sess) { return !!(sess && sess.ex && Object.keys(sess.ex).some(id => loggedSets(sess.ex[id] && sess.ex[id].sets).length)); }
// Sessions run as a rotation: on any date, default to the first day not yet done earlier in that training week.
function pickDay(sessions, date, days, start) {
  days = days || PLAN;
  if (!days.length) return null;
  const keys = days.map(d => d.key);
  const all = Object.keys(sessions).map(k => sessions[k]).filter(s => s && s.date && hasLogged(s) && keys.indexOf(s.day) !== -1);
  const onDate = all.filter(s => s.date === date).sort((a, b) => ((b.updatedAt || '') > (a.updatedAt || '') ? 1 : -1));
  if (onDate.length) return onDate[0].day;
  const ws = cycleStart(date, start);
  const done = {}; all.forEach(s => { if (s.date >= ws && s.date < date) done[s.day] = true; });
  const next = days.find(d => !done[d.key]);
  return next ? next.key : days[0].key;
}
function doneInWeek(sessions, date, start) {
  const ws = cycleStart(date, start), we = cycleEnd(date, start), out = {};
  Object.keys(sessions).forEach(k => { const s = sessions[k]; if (s && s.date >= ws && s.date <= we && hasLogged(s) && (!out[s.day] || s.date < out[s.day])) out[s.day] = s.date; });
  return out;
}

// ---- Numbers ----
function roundTo(x, step) { if (!step) return +x.toFixed(2); return +(Math.round(x / step) * step).toFixed(2); }
function fmtKg(x) { if (x == null || isNaN(x)) return ''; return String(Math.round(x * 100) / 100); }
// ---- Muscle groups ----
const MUSCLES = [['chest', 'Chest'], ['back', 'Back'], ['shoulders', 'Shoulders'], ['arms', 'Arms'], ['quads', 'Quads'], ['hams', 'Hamstrings & glutes'], ['calves', 'Calves'], ['core', 'Core'], ['cardio', 'Cardio'], ['other', 'Other']];
const MUSCLE_LABEL = {}; MUSCLES.forEach(m => { MUSCLE_LABEL[m[0]] = m[1]; });
// Checked in order, so "leg curl" lands before "curl" and "chest-supported row" before "chest".
const MUSCLE_RULES = [
  ['calves', /calf|calves/],
  ['hams', /leg curl|hamstring|\brdl\b|romanian|deadlift|hip thrust|glute|good ?morning|back extension|hyperextension|swing|hip hinge/],
  ['quads', /squat|leg press|lunge|leg extension|step[- ]?up|hack|sissy|split/],
  ['core', /crunch|plank|\babs?\b|hanging|leg raise|knee raise|carry|pallof|twist|sit[- ]?up|dead ?bug|wood ?chop|core|oblique|rollout/],
  ['shoulders', /lateral|face pull|rear delt|reverse fl|shoulder|overhead press|\bohp\b|military|arnold|upright|delt|halo|high pull|pull-apart|pull apart|pike/],
  ['arms', /curl|tricep|pushdown|push-down|skull|kickback|preacher|hammer|french|close[- ]grip|\bdips?\b|forearm|wrist/],
  ['back', /\brows?\b|pull ?down|pull-down|pull[- ]?ups?|\bchin|\blats?\b|pullover|straight-arm|shrug|\bback\b/],
  ['chest', /bench|chest|press|fl(y|ies|ye)|push[- ]?ups?|pec/],
];
// The exercise's own group if set on the Plan tab, else a guess from its name.
function muscleOf(ex) {
  if (ex.group && MUSCLE_LABEL[ex.group]) return ex.group;
  if (ex.base) return guessMuscle({ name: ex.baseName, id: ex.base, load: ex.baseLoad });
  return guessMuscle(ex);
}
function guessMuscle(ex) {
  if (ex.load === 'cardio' || ex.load === 'hiit') return 'cardio';
  // The name decides; the id (from the original name) only helps when the name says nothing.
  const tryText = s => { for (let i = 0; i < MUSCLE_RULES.length; i++) if (MUSCLE_RULES[i][1].test(s)) return MUSCLE_RULES[i][0]; return null; };
  return tryText(String(ex.name || '').toLowerCase()) || tryText(String(ex.id || '').replace(/-/g, ' ').toLowerCase()) || 'other';
}
// Typical (median) % change across a group's exercises, at each date one of them was trained.
// lifts: [{ s: [{ date, m: { value, unit } }] }], oldest first. An exercise joins once it has a second session.
function groupTrend(lifts) {
  const usable = lifts.filter(l => l.s.length && l.s[0].m.value > 0);
  const dates = {};
  usable.forEach(l => l.s.forEach(p => { dates[p.date] = 1; }));
  const all = Object.keys(dates).sort();
  const pts = [];
  all.forEach(d => {
    const ch = [];
    usable.forEach(l => {
      const u = l.s[0].m.unit;
      const upto = l.s.filter(p => p.date <= d && p.m.unit === u);
      if (upto.length > 1) ch.push((upto[upto.length - 1].m.value - l.s[0].m.value) / l.s[0].m.value * 100);
    });
    if (ch.length) pts.push({ x: d, y: median(ch), n: ch.length });
  });
  if (pts.length && all.length) pts.unshift({ x: all[0], y: 0, n: 0 });
  const pct = pts.length ? pts[pts.length - 1].y : null;
  return { points: pts, pct: pct, status: pct == null ? 'new' : pct > 2 ? 'up' : pct < -2 ? 'down' : 'hold' };
}

function median(xs) { if (!xs.length) return null; const s = xs.slice().sort((a, b) => a - b), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; }
function e1rm(w, r) { if (!w || !r) return null; return w * (1 + r / 30); }
function avg(xs) { return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null; }

function setRange(ex, i) { return ex.kind === 'main' ? [ex.lo + 2 * i, ex.hi + 2 * i] : [ex.lo, ex.hi]; }
function plannedSets(ex, deload) { return deload ? Math.ceil(ex.sets / 2) : ex.sets; }
// A set counts once it is ticked. Sets saved before the tick existed have no done flag and count if they have reps.
function loggedSets(sets) { return (sets || []).filter(s => s && s.r != null && s.r > 0 && s.done !== false); }

// Light for one exercise in a session: the whole day was light (minus any it was turned off for), or just that exercise.
function lightIn(sess, exId) {
  if (!sess) return false;
  const b = baseIdOf(exId);
  if ((sess.normal || []).indexOf(b) !== -1) return false;
  return !!sess.lightDay || (sess.light || []).indexOf(b) !== -1;
}
// Recent sessions rated hard: two "too much" in the last three, or three hard-or-worse in a row, says fatigue is building.
function fatigueFlag(sessions, date) {
  const rated = Object.keys(sessions).map(k => sessions[k]).filter(s => s && s.rating && s.date && s.date < date && hasLogged(s))
    .sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 3);
  const tooMuch = rated.filter(s => s.rating === 'toomuch').length;
  return tooMuch >= 2 || (rated.length === 3 && rated.every(s => s.rating === 'hard' || s.rating === 'toomuch'));
}
// All logged sessions of one exercise before the session being edited, oldest first.
function historyFor(exId, sessions, curDate, curKey) {
  const out = [];
  Object.keys(sessions).forEach(k => {
    const s = sessions[k];
    if (!s || !s.ex || !s.ex[exId] || !s.date) return;
    if (curDate && !(s.date < curDate || (s.date === curDate && k !== curKey))) return;
    const sets = loggedSets(s.ex[exId].sets);
    if (!sets.length) return;
    out.push({ key: k, date: s.date, deload: !!s.deload, light: lightIn(s, exId), rating: s.rating || null, hurt: (s.hurt || []).indexOf(baseIdOf(exId)) !== -1, sets: sets });
  });
  out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return out;
}

// Back-off set weight for set i (1, 2, ...) below a top set. drop 'auto' = about 10% lighter each set.
function parseDrop(drop) {
  if (drop == null || drop === 'auto') return { pct: 10 };
  if (typeof drop === 'string' && drop.charAt(0) === 'p') return { pct: parseFloat(drop.slice(1)) || 0 };
  return { abs: Number(drop) || 0 };
}
function backoffWeight(top, i, drop, step) {
  if (top == null || isNaN(top)) return null;
  const d = parseDrop(drop);
  if (d.pct != null) { let w = top; for (let k = 0; k < i; k++) w = roundTo(w * (1 - d.pct / 100), step || 0.5); return Math.max(0, w); }
  return Math.max(0, +(top - i * d.abs).toFixed(2));
}
// Next-session suggestion from the progression rules.
function suggest(ex, hist, step, deload, unit, drop, rstep) {
  rstep = rstep || step;
  const U = ' ' + (unit || 'kg');
  const n = plannedSets(ex, deload);
  const real = hist.filter(h => !h.deload && h.sets.length);
  const last = real[real.length - 1];
  let res;
  if (ex.load === 'cardio') {
    if (!last) res = { tag: 'new', label: 'First time', weights: new Array(n).fill(null), text: 'Log your distance and minutes. Next time, aim a little further in the same time.' };
    else {
      const s0 = last.sets[0];
      res = { tag: 'beat', label: 'Beat it', weights: new Array(n).fill(s0.w),
        text: 'Last time: ' + (s0.w ? fmtKg(s0.w) + ' km in ' : '') + s0.r + ' min. Go a little further in the same time, or the same distance a bit faster.' };
    }
    return res;
  }
  if (!last) {
    const bwLike = ex.load === 'bw' || ex.load === 'time';
    res = { tag: 'new', label: 'First time', weights: new Array(n).fill(bwLike ? 0 : null),
      text: ex.load === 'time' ? 'Hold as long as you can with good form, aiming for ' + ex.lo + '–' + ex.hi + ' seconds.'
        : ex.load === 'bw' ? 'Start with bodyweight and find where you land in ' + ex.lo + '–' + ex.hi + ' reps.'
        : ex.load === 'carry' ? 'Pick the heaviest dumbbells you can carry ' + ex.lo + ' m while standing tall.'
        : 'Pick a weight you can lift for ' + ex.lo + ' reps with 1–2 left in the tank.' };
  } else if (ex.kind === 'main' && TYPES[ex.load] && TYPES[ex.load].weighted) {
    const top = last.sets[0];
    const prev = real[real.length - 2];
    let next = top.w, tag, label, text;
    if (top.r >= ex.hi) {
      next = +(top.w + step).toFixed(2); tag = 'up'; label = 'Go up';
      text = 'Top set hit ' + top.r + ' reps. Load ' + fmtKg(next) + U + ' for the top set.';
    } else if (top.r < ex.lo) {
      const prevTop = prev && prev.sets[0];
      if (prevTop && prevTop.r < ex.lo && prevTop.w <= top.w + 1e-9) {
        next = Math.max(0, +(top.w - step).toFixed(2)); tag = 'down'; label = 'Drop back';
        text = 'Missed ' + ex.lo + ' reps twice. Drop to ' + fmtKg(next) + U + ' and build back up.';
      } else {
        tag = 'repeat'; label = 'Repeat';
        text = 'Stay at ' + fmtKg(top.w) + U + ' and get at least ' + ex.lo + ' reps on the top set.';
      }
    } else {
      tag = 'beat'; label = 'Beat it';
      text = 'Stay at ' + fmtKg(top.w) + U + '. Beat ' + top.r + ' reps on the top set.';
    }
    const ws = [];
    for (let i = 0; i < Math.max(n, 3); i++) ws.push(i === 0 ? next : backoffWeight(next, i, drop, rstep));
    res = { tag: tag, label: label, text: text, weights: ws.slice(0, n) };
  } else {
    const w = last.sets[0].w || 0;
    const done = last.sets;
    const allTop = done.length >= ex.sets && done.every(s => s.r >= ex.hi);
    const word = ex.load === 'time' ? 's' : ex.load === 'carry' ? ' m' : '';
    let next = w, tag, label, text;
    if (allTop) {
      tag = 'up';
      if (!step) {
        label = 'Make it harder';
        text = hardOf(ex) || (ex.load === 'time' ? 'Every hold reached ' + ex.hi + ' s. Raise your target by 10–15 s, or add weight.'
          : 'All sets hit ' + ex.hi + '. Make it harder: slow the lowering, add a pause, or add weight.');
      } else {
        next = +(w + step).toFixed(2); label = 'Go up';
        if (ex.load === 'bw') text = 'All sets hit ' + ex.hi + '. Add weight: ' + fmtKg(next) + U + ' on a belt.';
        else if (ex.load === 'carry') text = 'Every carry hit ' + ex.hi + ' m. Go to ' + fmtKg(next) + U + ' per hand.';
        else if (ex.load === 'time') text = 'Every hold reached ' + ex.hi + ' s. Add weight: ' + fmtKg(next) + U + '.';
        else text = 'All sets hit ' + ex.hi + '. Go to ' + fmtKg(next) + U + '.';
      }
    } else {
      tag = 'beat'; label = 'Beat it';
      if (ex.load === 'carry') text = 'Stay at ' + fmtKg(w) + U + ' per hand and reach ' + ex.hi + ' m on every carry.';
      else {
        const total = done.reduce((a, s) => a + (s.r || 0), 0);
        const what = ex.load === 'time' ? ' total seconds' : ' total reps';
        text = 'Stay at ' + (w ? fmtKg(w) + U : 'bodyweight') + '. Beat ' + total + what + ' (' + done.map(s => s.r + word).join(', ') + ' last time).';
      }
    }
    res = { tag: tag, label: label, text: text, weights: new Array(n).fill(next) };
  }
  if (deload) {
    res.weights = res.weights.map(x => (x == null ? null : roundTo(x * 0.9, rstep || 0.5)));
    res.tag = 'deload'; res.label = 'Deload';
    res.text = 'Deload week: ' + n + ' set' + (n > 1 ? 's' : '') + ' about 10% lighter. Stop 3–4 reps short of failure.';
  }
  return res;
}

// Back-off weight when there is no history for that set: about 10% lighter per set, in loadable steps.
function autoBackoff(top, i, fine) {
  const d = Math.max(fine || 1, roundTo(top * 0.1 - 1e-9, fine || 1));
  // On light weights one loadable step can be a big cut: never drop more than ~15% a set (stay put and add reps instead).
  if (top > 0 && d > top * 0.15) return Math.max(0, +(top - Math.floor(i / 2) * d).toFixed(2));
  return Math.max(0, +(top - i * d).toFixed(2));
}

// ---- Progression engine ----
// Every weighted set is read as an estimate of strength (Epley, treating the set as all-out, so it never
// overestimates). Weights and reps for next time come from that estimate, with reps left in reserve:
// 1 on top sets and straight sets, 2 on back-offs. The goal sets how big a jump can be and how patient
// to be with a stall: in a calorie deficit, jumps are capped smaller and holding strength counts as a win.
const GOAL_TUNE = {
  lose: { cap: 0.075, stall: 4, cut: 0.075 },
  maintain: { cap: 0.10, stall: 3, cut: 0.10 },
  gain: { cap: 0.10, stall: 3, cut: 0.10 },
};
function tuneFor(goal) { return GOAL_TUNE[goal && goal.direction] || GOAL_TUNE.maintain; }
function est(w, r) { return w > 0 && r > 0 ? w * (1 + Math.min(r, 15) / 30) : null; }
function loadFor(E, reps, rir) { return E / (1 + (reps + rir) / 30); }
function repsAt(E, w, rir) { return w > 0 && E ? Math.floor(30 * (E / w - 1) - rir + 1e-6) : 0; }
// Can the next weight up still land in the range? (rounded, and a rep of slack: double progression's usual step)
function canJump(E, w, lo) { return w > 0 && E ? Math.round(30 * (E / w - 1)) >= lo - 1 : false; }
function floorTo(x, st) { return st ? +(Math.floor(x / st + 1e-6) * st).toFixed(2) : +x.toFixed(2); }
function clampN(x, a, b) { return Math.max(a, Math.min(b, x)); }
// About 10% lighter after a break. With coarse steps (a 20 lb dumbbell can only go to 15) that would be 25%:
// then keep the weight and ease in with fewer reps instead.
function easeBack(w, fine) { if (!(w > 0)) return w; const c = floorTo(w * 0.9, fine); return (w - c) / w > 0.15 ? w : Math.max(fine, c); }
// Comeback ramp: about f of the weight (f = 0.8 … 0.95). If the smallest step would cut far more than that, keep the weight (fewer reps instead).
function easeTo(w, fine, f) { if (!(w > 0) || !(f > 0) || f >= 1) return w; const c = floorTo(w * f, fine); return (w - c) / w > (1 - f) + 0.1 ? w : Math.max(fine, c); }
function hardOf(ex) { return ex.hardText || (ex.load === 'band' ? 'Every set hit ' + ex.hi + '. Move to a stronger band, or stand further from the anchor.' : null); }
function isWeighted(ex) { return !!(TYPES[ex.load] && TYPES[ex.load].weighted); }
function bestE(h) { return Math.max.apply(null, [0].concat(h.sets.map(x => est(x.w, x.r) || 0))); }
function doneSet(x) { return !!(x && x.r != null && x.r > 0 && x.done !== false); }

// The whole session for one exercise: a suggested weight and reps for every set, plus a one-line hint.
// o: { unit, step (the jump), fine (smallest loadable change), deload, light, actual (this session so far,
// same unit), goal, date }. Later sets adapt to what has been logged today.
function planSession(ex, hist, o) {
  o = o || {};
  const unit = o.unit || 'kg', U = ' ' + unit, step = o.step || 0, fine = o.fine || step || 1;
  const deload = !!o.deload, light = !!o.light, tune = tuneFor(o.goal), deficit = !!(o.goal && o.goal.direction === 'lose');
  const actual = o.actual || [];
  const ramp = o.ramp || null;
  const n = Math.max(Math.max(1, plannedSets(ex, deload) - (deload ? 0 : ramp ? ramp.fewer || 0 : o.fewer || 0)), actual.length);
  const W = isWeighted(ex);
  const isMain = ex.kind === 'main' && W;
  const word = ex.load === 'time' ? ' s' : ex.load === 'carry' ? ' m' : '';
  const repWord = ex.load === 'time' ? 'seconds' : ex.load === 'carry' ? 'metres' : 'reps';
  // History that counts: no deload or light days, and no weighted sets logged without a weight.
  const real = hist.filter(h => !h.deload && !h.light)
    .map(h => Object.assign({}, h, { sets: h.sets.filter(x => x && x.r > 0 && (!W || x.w > 0)) }))
    .filter(h => h.sets.length);
  const last = real[real.length - 1], prev = real[real.length - 2];
  const out = [];
  let tag, label, text;
  const fin = () => {
    if (deload || light) {
      const f = deload ? 0.9 : 0.85;
      out.forEach(x => { if (x.w != null && x.w > 0 && (W || ex.load === 'carry')) x.w = Math.max(0, floorTo(x.w * f, fine)); x.r = x.lo; });
      if (deload) { tag = 'deload'; label = 'Deload'; text = 'Deload week: fewer sets, about 10% lighter. Stop 3–4 reps short of failure.'; }
      else { tag = 'light'; label = o.hurt ? 'Go easy' : 'Light day'; text = o.hurt ? 'You marked this as hurting last time: about 15% lighter. Stop if it hurts again.' : 'About 15% lighter than planned. Won’t count against your progress.'; }
    }
    if (ex.load === 'kb') snapBells();
    return { tag: tag, label: label, text: text, sets: out, ref: last || null };
  };
  // Kettlebells: every weight lands on a real bell. A planned jump always reaches the next bell up.
  function snapBells() {
    out.forEach((x, i) => {
      if (!(x.w > 0)) return;
      const lw = last && last.sets[i] ? last.sets[i].w : null;
      let b = snapBell(x.w, unit, -1);
      if (lw > 0 && x.w > lw + 1e-9 && b <= lw + 1e-9 && !deload && !light) b = nextBell(lw, unit);
      x.w = b;
    });
  }
  if (ex.load === 'cardio') {
    const L0 = i => (last && (last.sets[i] || last.sets[0])) || null;
    for (let i = 0; i < n; i++) { const l = L0(i); out.push({ w: l ? l.w : null, r: l ? l.r : ex.lo, lo: ex.lo, hi: ex.hi }); }
    tag = last ? 'stay' : 'new'; label = last ? 'Beat it' : 'First time';
    text = last ? 'Same time as last workout, go a little further.' : 'Log your distance and minutes.';
    return { tag: tag, label: label, text: text, sets: out };
  }
  if (ex.load === 'hiit') {
    // Intervals: rounds of work and easy recovery. One more round each time, up to the top of the range.
    const on = ex.on || 30, off = ex.off || 60, lr = last ? last.sets[0].r : null;
    const r = lr == null ? ex.lo : Math.min(ex.hi, lr + (lr >= ex.lo ? 1 : 0));
    for (let i = 0; i < n; i++) out.push({ w: null, r: r, lo: ex.lo, hi: ex.hi });
    if (lr == null) { tag = 'new'; label = 'First time'; text = ex.lo + ' rounds: ' + on + ' s hard, ' + off + ' s easy. Hard means too out of breath to talk.'; }
    else if (lr >= ex.hi) { tag = 'up'; label = 'Make it harder'; text = 'All ' + ex.hi + ' rounds done last time. Push harder in the work part (more speed or resistance), or add 5 s to it.'; }
    else { tag = 'up'; label = 'One more round'; text = 'Last time: ' + lr + ' rounds. Aim for ' + r + ' today.'; }
    if (deload) { out.forEach(x => { x.r = Math.max(1, Math.ceil(x.r / 2)); }); tag = 'deload'; label = 'Deload'; text = 'Deload week: half the rounds, at a comfortable hard.'; }
    return { tag: tag, label: label, text: text, sets: out };
  }
  const gap = last && o.date ? daysBetween(last.date, o.date) : 0;
  const layoff = o.layoff || 0;
  // A comeback ramp from the app (several easier workouts after a break) replaces the one-off ease-back.
  const comeback = !!ramp || gap >= 28 || (layoff >= 10 && o.ramp === undefined);
  const backText = ramp ? ramp.text : layoff >= 10 ? 'First workout in ' + layoff + ' days' : gap + ' days since you last did this';
  const ease = w => ramp ? easeTo(w, fine, ramp.f) : easeBack(w, fine);
  // Stalled: no new best in the last few sessions. In a deficit a flat stall is a hold, only a slide is a reset.
  let stalled = false, sliding = false;
  if (W && real.length >= tune.stall + 1) {
    const es = real.map(bestE);
    const before = Math.max.apply(null, es.slice(0, es.length - tune.stall));
    const recent = Math.max.apply(null, es.slice(es.length - tune.stall));
    stalled = recent <= before * 1.005;
    const k = es.length;
    sliding = es[k - 1] < es[k - 2] * 0.98 && es[k - 2] < es[k - 3] * 0.98;
  }
  const reset = stalled && (!deficit || sliding);
  // pace: you ran out of steam on this one late in the last workout, so hold it (like "too much"), with a set fewer.
  const rate = o.pace ? 'toomuch' : last ? last.rating : null;  // how the last session of this exercise felt: easy, solid, hard, toomuch
  let hold = stalled && !reset;
  const A = i => (doneSet(actual[i]) ? actual[i] : null);
  let adapted = false;
  const typedW = i => (actual[i] && actual[i].w != null ? actual[i].w : null);

  if (!last) {
    // ---- First time ----
    tag = 'new'; label = 'First time';
    let w0 = (ex.load === 'bw' || ex.load === 'time' || ex.load === 'band') ? 0 : null;
    const guess = w0 === null && !typedW(0) ? starterWeight(ex, unit, fine) : null;
    if (guess != null) {
      w0 = guess; label = 'Starting guess';
      text = (starterAssumed() ? 'A light start. Add a weigh-in for a guess that fits you better.' : 'A light start from your body weight.') + ' Know what you usually lift? Type it in. Felt easy (3+ reps left)? Go up next set; a grind? Go down.';
    } else text = w0 === null ? (isMain ? 'Enter your top-set weight and the back-off sets fill in.' : 'Pick a weight you can lift for ' + ex.lo + '–' + ex.hi + ' with 1–2 left in the tank.') : 'Do as many good ' + repWord + ' as you can in the range.';
    for (let i = 0; i < n; i++) {
      const rng = setRange(ex, i);
      if (i === 0) { out.push({ w: w0, r: rng[0], lo: rng[0], hi: rng[1] }); continue; }
      const pw = typedW(i - 1) != null ? typedW(i - 1) : out[i - 1].w;
      let w = pw, r = rng[0];
      if (isMain) { const tw = typedW(0) != null ? typedW(0) : out[0].w; const a0 = A(0); w = tw == null ? null : (a0 && a0.w > 0 ? Math.min(floorTo(loadFor(est(a0.w, a0.r), rng[0], 2), fine), pw) : autoBackoff(tw, i, fine)); }
      out.push({ w: w, r: r, lo: rng[0], hi: rng[1] });
    }
    adaptStraight();
    return fin();
  }

  if (isMain) {
    // ---- Heaviest-first lift: a top set, then back-offs ----
    const rng0 = setRange(ex, 0);
    let T = last.sets[0];
    last.sets.forEach(x => { if ((est(x.w, x.r) || 0) > (est(T.w, T.r) || 0) * 1.02) T = x; });
    const E = est(T.w, T.r);
    let w0, r0, recal = false;
    if (comeback) {
      w0 = ease(T.w); r0 = rng0[0]; recal = true;
      tag = 'back'; label = 'Welcome back'; text = backText + (ramp ? '' : w0 < T.w ? ': top set about 10% lighter to ease back in.' : ': same top-set weight, fewer reps, to ease back in.');
    } else if (reset) {
      w0 = Math.min(T.w - fine, floorTo(T.w * (1 - tune.cut), fine)); r0 = rng0[0] + 1; recal = true;
      tag = 'reset'; label = 'Reset'; text = 'No new best in ' + tune.stall + ' workouts' + (deficit ? ' and it’s slipping' : '') + ': drop to ' + fmtKg(w0) + U + ' and build back up. You’ll pass your old best within a few weeks.';
    } else if (rate === 'toomuch') {
      w0 = T.w; r0 = T.r; hold = true;
      tag = 'hold'; label = 'Hold'; text = 'Last workout felt like too much: same top set, no need to beat it today.';
    } else if (rate === 'easy' && step && T.r === rng0[1] - 1) {
      w0 = +(T.w + step).toFixed(2); r0 = clampN(repsAt(E, w0, 1), rng0[0], rng0[1]);
      tag = 'up'; label = 'Go up'; text = 'Last workout felt easy and the top set hit ' + T.r + ': +' + fmtKg(step) + U + ' today.';
    } else if (T.r >= rng0[1] && step) {
      const want = floorTo(loadFor(E, rng0[0], 1), fine) - T.w;
      const capW = rate === 'hard' ? step : Math.max(step, floorTo(T.w * tune.cap, fine));
      const jump = clampN(floorTo(want, fine), step, capW);
      w0 = +(T.w + jump).toFixed(2); r0 = clampN(repsAt(E, w0, 1), rng0[0], rng0[1]); recal = jump > step;
      tag = 'up'; label = 'Go up';
      text = recal ? 'Top set hit ' + T.r + ', well past ' + rng0[1] + ': +' + fmtKg(jump) + U + ' today' + (jump >= capW && want > capW ? ' (capped' + (deficit ? ' for a deficit' : '') + '; more next time if it flies).' : '.')
        : 'Top set hit ' + T.r + ' last time: +' + fmtKg(jump) + U + ' today.';
    } else if (T.r < rng0[0]) {
      const pt = prev && prev.sets[0];
      const wayShort = rng0[0] - T.r >= 3, twice = pt && pt.r < rng0[0] && pt.w <= T.w + 1e-9 && pt.r >= T.r;
      if ((wayShort || twice) && step) {
        w0 = Math.max(fine, Math.min(T.w - fine, floorTo(loadFor(E, rng0[0], 1), fine))); r0 = rng0[0]; recal = true;
        tag = 'down'; label = 'Back off'; text = (wayShort ? fmtKg(T.w) + U + ' × ' + T.r + ' is too heavy for ' + rng0[0] + '–' + rng0[1] : 'Short of ' + rng0[0] + ' twice') + ': ' + fmtKg(w0) + U + ' puts you back in the range.';
      } else {
        w0 = T.w; r0 = Math.min(rng0[0], T.r + 1);
        tag = 'repeat'; label = 'Repeat'; text = 'Same top set. Get to ' + rng0[0] + ' reps; one off day doesn’t change the plan.';
      }
    } else if (hold) {
      w0 = T.w; r0 = T.r;
      tag = 'hold'; label = 'Hold'; text = 'Holding ' + fmtKg(T.w) + U + ' × ' + T.r + ' in a deficit is a win. Match it; add a rep if it moves well.';
    } else {
      w0 = T.w; r0 = Math.min(rng0[1], T.r + (rate === 'easy' ? 2 : 1));
      tag = 'stay'; label = 'Same weight'; text = (rate === 'easy' ? 'Last workout felt easy: ' : '') + 'Same top set, aim for ' + r0 + ' reps.';
    }
    out.push({ w: w0, r: r0, lo: rng0[0], hi: rng0[1] });
    // Back-offs: last time's sets move on their own when the top set is on plan; otherwise they are
    // worked out from the top set (today's, once it's logged) with 2 reps in reserve.
    const a0 = A(0);
    const topW = typedW(0) != null ? typedW(0) : w0;
    const offPlan = a0 ? (Math.abs(a0.w - w0) > 1e-9 || Math.abs(a0.r - r0) >= 2) : (typedW(0) != null && Math.abs(typedW(0) - w0) > 1e-9);
    const Eref = a0 && a0.w > 0 ? est(a0.w, a0.r) : (typedW(0) != null && Math.abs(typedW(0) - w0) > 1e-9 ? est(typedW(0), r0) : E);
    for (let i = 1; i < n; i++) {
      const rng = setRange(ex, i);
      const capPrev = typedW(i - 1) != null ? typedW(i - 1) : out[i - 1].w;
      const lb = last.sets[i];
      let w, r;
      if (lb && !recal && !offPlan && lb.w <= topW + 1e-9 && lb.r >= rng[0] - 1) {
        const Eb = Math.max(est(lb.w, lb.r), E);
        if (lb.r >= rng[1] && step && lb.w + step < topW - 1e-9 && (canJump(Eb, lb.w + step, rng[0]) || lb.r >= rng[1] + 3)) { w = +(lb.w + step).toFixed(2); r = clampN(repsAt(Eb, w, 2), rng[0], rng[1]); }
        else { w = lb.w; r = hold ? lb.r : Math.min(lb.r >= rng[1] ? rng[1] + 3 : rng[1], lb.r + 1); }
      } else {
        w = Math.max(0, floorTo(loadFor(Eref, rng[0], 2), fine));
        r = clampN(repsAt(Eref, w, 2), rng[0], rng[1]);
      }
      const cap = capPrev == null ? null : (i === 1 && topW > fine ? Math.min(capPrev, +(topW - fine).toFixed(2)) : capPrev);
      if (cap != null && w > cap) { w = cap; r = clampN(repsAt(Eref, w, 2), Math.min(rng[0], r), rng[1]); }
      out.push({ w: w, r: r, lo: rng[0], hi: rng[1] });
    }
    adaptStraight(1);
    if (a0 && offPlan && n > 1 && !deload && !light) text += ' Back-offs adjusted to today’s top set.';
    return fin();
  }

  // ---- Straight sets: each set moves on its own ----
  const lastSet = i => last.sets[i] || last.sets[last.sets.length - 1];
  const ups = [], pushes = [], drops = [];
  let anyDown = false, tooHeavy = false;
  const Ebest = W ? bestE(last) : 0;
  for (let i = 0; i < n; i++) {
    const b = lastSet(i);
    const lo = ex.lo, hi = ex.hi;
    let w = b.w || 0, r;
    if (comeback) { w = W ? ease(w) : w; r = lo; }
    else if (reset && W) { w = Math.min(w - fine, floorTo(w * (1 - tune.cut), fine)); r = lo + 1; }
    else if (rate === 'toomuch') { r = b.r; }
    else if (b.r >= hi) {
      if (!step) r = hi;
      else if (!W || !(b.w > 0)) { w = +(w + step).toFixed(2); r = lo; ups.push(i); }
      else {
        const Eb = Math.max(est(b.w, b.r), Ebest), cand = +(b.w + step).toFixed(2);
        // Kettlebells only come in big steps: at the top of the range, take the next bell and start low in the range.
        if (canJump(Eb, cand, lo) || b.r >= hi + 3 || ex.load === 'kb') {
          // A fresher set should beat what a later set managed at that weight last time.
          const seen = Math.max.apply(null, [0].concat(last.sets.filter(x => Math.abs(x.w - cand) < 1e-9).map(x => x.r + 1)));
          w = cand; r = clampN(Math.max(repsAt(Eb, cand, 1), seen), lo, hi); ups.push(i);
        }
        else { r = b.r + 1; pushes.push(i); }
      }
    } else if (b.r < lo) {
      // Short of the range. A rep short: chase it. Two or more short after a good first set (fatigue), or three
      // short on the first set (too heavy), or short twice without improving: lighter, so every set lands in range.
      const fatigue = i > 0 && last.sets[0] && last.sets[0].r >= lo && lo - b.r >= 2;
      const p0 = prev && (prev.sets[i] || prev.sets[prev.sets.length - 1]);
      const stuck = p0 && p0.r < lo && p0.w <= b.w + 1e-9 && p0.r >= b.r;
      const justUp = p0 && p0.w < b.w - 1e-9;
      const lighter = () => Math.max(0, Math.min(+(b.w - fine).toFixed(2), floorTo(loadFor(est(b.w, b.r), lo, i ? 0 : 1), fine)));
      if (W && b.w > 0 && fatigue) { w = lighter(); r = lo; drops.push(i); }
      else if (W && b.w > 0 && !justUp && (lo - b.r >= 3 || stuck)) { w = lighter(); r = lo; anyDown = true; if (lo - b.r >= 3) tooHeavy = true; }
      else r = Math.min(hi, b.r + 1);
    } else r = hold ? b.r : Math.min(hi, b.r + (rate === 'easy' ? 2 : 1));
    out.push({ w: Math.max(0, w), r: r, lo: lo, hi: hi });
  }
  const N = n, setList = xs => xs.length === 1 ? 'Set ' + (xs[0] + 1) : 'Sets ' + xs.map(x => x + 1).join(', ').replace(/, (\d+)$/, ' and $1');
  if (comeback) { tag = 'back'; label = 'Welcome back'; text = backText + (ramp ? '' : W && out.some((x, i) => x.w < (lastSet(i).w || 0) - 1e-9) ? ': a little lighter to ease back in.' : ': same weight, fewer reps, to ease back in.'); }
  else if (reset && W) { tag = 'reset'; label = 'Reset'; text = 'No new best in ' + tune.stall + ' workouts: about ' + Math.round(tune.cut * 100) + '% lighter, then build back up.'; }
  else if (rate === 'toomuch') { tag = 'hold'; label = 'Hold'; text = 'Last workout felt like too much: same weights and reps, no need to beat them today.'; }
  else if (anyDown) { tag = 'down'; label = 'Back off'; text = tooHeavy ? 'Last time’s weight was too heavy for ' + ex.lo + '–' + ex.hi + ': a little lighter puts you in the range.' : 'Short of ' + ex.lo + ' twice: a little lighter puts you back in the range.'; }
  else if (ups.length === N && !step) { tag = 'up'; label = 'Make it harder'; text = hardOf(ex) || (ex.load === 'time' ? 'Every hold hit ' + ex.hi + ' s. Raise your target or add weight.' : 'Every set hit ' + ex.hi + '. Slow the lowering or add a pause.'); }
  else if (!step && last.sets.every(x => x.r >= ex.hi)) { tag = 'up'; label = 'Make it harder'; text = hardOf(ex) || (ex.load === 'time' ? 'Every hold hit ' + ex.hi + ' s. Raise your target by 10–15 s, or add weight.' : 'Every set hit ' + ex.hi + '. Slow the lowering or add a pause.'); }
  else if (ups.length === N) { tag = 'up'; label = 'Go up'; text = 'Every set hit ' + ex.hi + word + ' last time: +' + fmtKg(step) + U + ' today.'; }
  else if (ups.length) { tag = 'up'; label = 'Go up'; text = setList(ups) + ' hit ' + ex.hi + word + ': +' + fmtKg(step) + U + ' on ' + (ups.length > 1 ? 'those' : 'that one') + '. The rest: one more ' + repWord.replace(/s$/, '') + '.'; }
  else if (pushes.length) { tag = 'push'; label = 'More reps first'; const pb = lastSet(pushes[0]); text = '+' + fmtKg(step) + U + ' is a big jump from ' + fmtKg(pb.w) + U + '. Push to ' + Math.min(ex.hi + 3, pb.r + 1) + ' reps first, then go up.'; }
  else if (drops.length) { tag = 'stay'; label = 'Same weight'; text = setList(drops) + ' fell below ' + ex.lo + ' last time: a little lighter there keeps every set in the range.'; }
  else if (hold) { tag = 'hold'; label = 'Hold'; text = 'Strength is holding in a deficit, which is the goal. Match last time; add a rep where it moves well.'; }
  else { tag = 'stay'; label = 'Same weight'; text = (rate === 'easy' ? 'Last session felt easy: ' : '') + 'Same weight' + (out.some((x, i) => i && Math.abs(x.w - out[0].w) > 1e-9) ? 's' : '') + ', one more ' + (ex.load === 'time' ? 'few seconds' : ex.load === 'carry' ? 'few metres' : 'rep') + ' per set' + (rate === 'easy' ? ', or two if it moves well' : '') + '.'; }
  adaptStraight();
  if (adapted && !deload && !light) text += ' Next sets adjusted to what you just did.';
  return fin();

  // Today: when a set is logged way off plan, the next ones adjust.
  function adaptStraight(from) {
    let follow = null; adapted = false;
    for (let i = Math.max(1, from || 0); i < n; i++) {
      const a = A(i - 1), plan = out[i - 1], nx = out[i];
      if (!nx || typedW(i) != null) continue;
      const lo = nx.lo, hi = nx.hi;
      if (a && W && a.w > 0) {
        if (plan.w != null && Math.abs(a.w - plan.w) > 1e-9 && !isMain) follow = { w: a.w, r: clampN(a.r, lo, hi) };
        else if (a.r < lo) {
          const nw = Math.max(0, Math.min(+(a.w - fine).toFixed(2), floorTo(loadFor(est(a.w, a.r), lo, isMain ? 1 : 0), fine)));
          if (nx.w == null || nw < nx.w) follow = { w: nw, r: lo };
        } else if (a.r >= hi + 3 && step && !isMain && nx.w != null && nx.w <= a.w + 1e-9) {
          const nw = +(a.w + step).toFixed(2);
          if (canJump(est(a.w, a.r), nw, lo)) follow = { w: nw, r: clampN(repsAt(est(a.w, a.r), nw, 1), lo, hi) };
        }
      }
      if (follow) { const pw = nx.w; nx.w = isMain && plan.w != null ? Math.min(follow.w, plan.w) : follow.w; nx.r = clampN(follow.r, lo, hi); if (pw !== nx.w) adapted = true; }
    }
  }
}

// ---- Assisted machines (assisted pull-up, assisted dip) ----
// The weight on these is help, not load: less weight is harder. The engine plans in "weight actually
// lifted" (body weight minus assistance), then turns the answer back into an assistance number.
function isAssist(ex) { return !!ex && (ex.load === 'assist' || (ex.load === 'machine' && /assist/i.test(String(ex.name || '')))); }
// Body weight in kg, handed in by the app before each render (setBodyKg).
let BODY_KG = null;
function setBodyKg(v) { BODY_KG = v > 0 ? v : null; }
// A cautious first weight for an exercise you've never logged, from body weight (kg) and the exercise.
// Ratios are deliberately on the light side: the set adapts once you log what you actually did.
const STARTERS = [
  [/leg press/, { machine: 0.9 }], [/calf/, { machine: 0.5, db: 0.15, barbell: 0.4 }], [/hip thrust|glute bridge/, { barbell: 0.5, machine: 0.5 }],
  [/romanian|rdl|good morning|stiff/, { barbell: 0.4, db: 0.12 }], [/deadlift/, { barbell: 0.6 }],
  [/squat|hack/, { barbell: 0.5, machine: 0.5, db: 0.12 }], [/lunge|split squat|step-up/, { db: 0.08, barbell: 0.25 }],
  [/leg extension/, { machine: 0.25 }], [/leg curl/, { machine: 0.2 }], [/abduction|adduction/, { machine: 0.3 }],
  [/close-grip bench/, { barbell: 0.35 }], [/bench|chest press|incline.*press|press.*chest/, { barbell: 0.4, db: 0.15, machine: 0.3 }],
  [/overhead|shoulder press|military|arnold/, { barbell: 0.25, db: 0.08, machine: 0.2 }],
  [/pulldown|pull-down/, { cable: 0.35, machine: 0.35 }], [/row/, { barbell: 0.35, cable: 0.3, machine: 0.3, db: 0.15 }],
  [/shrug/, { db: 0.2, barbell: 0.4 }], [/curl/, { barbell: 0.15, db: 0.06, cable: 0.1, machine: 0.1 }],
  [/tricep|pushdown|skull|extension/, { cable: 0.12, db: 0.06, barbell: 0.12, machine: 0.15 }],
  [/pullover/, { db: 0.12, cable: 0.15, machine: 0.2 }], [/lateral|fly|raise|rear|face pull|straight-arm/, { db: 0.04, cable: 0.05, machine: 0.12 }],
];
const STARTER_DEFAULT = { barbell: 0.3, machine: 0.25, cable: 0.15, db: 0.08 };
// Warm-up sets before a main lift's top set (not logged, not counted): bar or ~50% for 10, then 50/70/85%.
// Barbell: starts with the empty bar; drops steps that would be at or below the one before.
function warmupSets(ex, topW, unit, fine) {
  if (!ex || ex.kind !== 'main' || !(topW > 0) || ['barbell', 'machine', 'db', 'cable'].indexOf(ex.load) === -1) return [];
  // Light non-barbell lifts don't need warm-ups (under ~20 kg / 45 lb, or 12 kg / 25 lb per dumbbell).
  if (ex.load !== 'barbell' && topW < (ex.load === 'db' ? (unit === 'lb' ? 25 : 12) : (unit === 'lb' ? 45 : 20))) return [];
  const st = fine || (unit === 'lb' ? 5 : 2.5);
  const out = [];
  const push = (w, r) => { w = floorTo(w, st); if (w > 0 && w < topW && (!out.length || w > out[out.length - 1].w)) out.push({ w: w, r: r }); };
  if (ex.load === 'barbell') {
    const bar = unit === 'lb' ? 45 : 20;
    if (topW <= bar) return [];
    out.push({ w: bar, r: 10 });
    push(topW * 0.5, 5); push(topW * 0.7, 3); if (topW >= (unit === 'lb' ? 200 : 90)) push(topW * 0.85, 1);
  } else { push(topW * 0.5, 8); push(topW * 0.75, 4); }
  return out;
}
const KB_STARTERS = [[/swing|deadlift|rdl/, 0.2], [/goblet|squat|lunge|split/, 0.15], [/press|snatch|jerk|get-up|windmill|halo/, 0.08], [/row|clean|carry/, 0.14]];
// Without a weigh-in, guesses assume a light 60 kg lifter, so they err on the easy side.
const STARTER_ASSUME_KG = 60;
function starterWeight(ex, unit, fine) {
  const bw = BODY_KG || STARTER_ASSUME_KG;
  const name = String(ex.name || '').toLowerCase();
  if (ex.load === 'kb' || (ex.load === 'carry' && /kettlebell/.test(name))) {
    let k = 0.12;
    if (ex.load === 'carry') k = 0.2; else for (const [re, v] of KB_STARTERS) if (re.test(name)) { k = v; break; }
    return snapBell(fromKg(bw * k, unit), unit, -1);
  }
  if (ex.load === 'carry') return Math.max(unit === 'lb' ? 10 : 5, floorTo(fromKg(bw * 0.2, unit), fine || (unit === 'lb' ? 5 : 2.5)));
  if (['barbell', 'machine', 'cable', 'db'].indexOf(ex.load) === -1) return null;
  let r = null;
  for (const [re, by] of STARTERS) if (re.test(name) && by[ex.load] != null) { r = by[ex.load]; break; }
  if (r == null) r = STARTER_DEFAULT[ex.load];
  const st = fine || (unit === 'lb' ? 5 : 2.5);
  let w = floorTo(fromKg(bw * r, unit), st);
  if (ex.load === 'barbell') w = Math.max(w, unit === 'lb' ? 45 : 20);
  // Never round a light lift down to nothing: the lightest step is still a start.
  return Math.max(w, st);
}
function starterAssumed() { return !BODY_KG; }
function bodyKgNow() { return BODY_KG; }
function planAssist(ex, hist, o) {
  const unit = o.unit || 'kg', U = ' ' + unit, step = o.step || 2.5, fine = o.fine || step;
  const bwKg = bodyKgNow();
  const asEx = Object.assign({}, ex, { load: 'machine' });
  const lastReal = hist.filter(h => !h.deload && !h.light).pop();
  const lastA = lastReal ? lastReal.sets[0].w : null;
  if (!(bwKg > 0)) {
    // No body weight yet: simple rule, fewer kg of help once every set reaches the top of the range.
    const p = planSession(asEx, hist, Object.assign({}, o, { step: 0 }));
    const allTop = lastReal && lastReal.sets.length >= ex.sets && lastReal.sets.every(x => x.r >= ex.hi);
    if (allTop && lastA > 0) { const a = Math.max(0, +(lastA - step).toFixed(2)); p.sets.forEach(x => { x.w = a; x.r = ex.lo; }); p.tag = 'up'; p.label = 'Less help'; p.text = 'Every set hit ' + ex.hi + ': ' + fmtKg(a) + U + ' of assistance today. Log a weigh-in for smarter suggestions.'; }
    else if (!lastReal) { p.text = 'Pick the assistance that lets you do ' + ex.lo + '–' + ex.hi + ' reps. Less assistance is harder.'; }
    else { p.text = 'Same assistance, one more rep per set. Log a weigh-in for smarter suggestions.'; }
    return p;
  }
  const BW = +fromKg(bwKg, unit).toFixed(2);
  const toEff = w => (w == null ? w : Math.max(fine, +(BW - w).toFixed(2)));
  const toA = e => (e == null ? e : Math.max(0, roundTo(BW - e, fine)));
  const effHist = hist.map(h => Object.assign({}, h, { sets: h.sets.map(x => Object.assign({}, x, { w: x.w > 0 || x.w === 0 ? toEff(x.w) : x.w })) }));
  const effActual = (o.actual || []).map(x => (x && x.w != null ? Object.assign({}, x, { w: toEff(x.w) }) : x));
  const p = planSession(asEx, effHist, Object.assign({}, o, { actual: effActual }));
  const lastSets = lastReal ? lastReal.sets : [];
  const effLast = effHist.filter(h => !h.deload && !h.light).pop();
  p.sets.forEach((x, i) => {
    if (x.w == null) return;
    let a = toA(x.w);
    // A set planned harder than last time (more weight lifted) must get less help, even after rounding.
    const lb = lastSets[i] || lastSets[lastSets.length - 1], le = effLast && (effLast.sets[i] || effLast.sets[effLast.sets.length - 1]);
    if (lb && le && x.w > le.w + 1e-9 && a > lb.w - fine + 1e-9) a = Math.max(0, +(lb.w - fine).toFixed(2));
    x.w = a;
  });
  if (p.ref) p.ref = hist.find(h => h.key === p.ref.key) || p.ref;
  const a0 = p.sets[0] && p.sets[0].w, A = a0 != null ? fmtKg(a0) + U : '', r0 = p.sets[0] && p.sets[0].r;
  const less = lastA != null && a0 != null ? +(lastA - a0).toFixed(2) : 0;
  switch (p.tag) {
    case 'new': p.text = 'Pick the assistance that lets you do ' + ex.lo + '–' + ex.hi + ' reps. Less assistance is harder.'; break;
    case 'up': {
      p.label = 'Less help';
      const lessIdx = p.sets.map((x, i) => { const lb = lastSets[i] || lastSets[lastSets.length - 1]; return lb && x.w != null && x.w < lb.w - 1e-9 ? i : -1; }).filter(i => i >= 0);
      const minA = Math.min.apply(null, p.sets.map(x => (x.w == null ? Infinity : x.w)));
      if (minA <= 0) p.text = 'You’ve outgrown the machine: try unassisted for as many good reps as you can, or use the lightest setting.';
      else if (lessIdx.length && lessIdx.length < p.sets.length) {
        const nm = lessIdx.length === 1 ? 'Set ' + (lessIdx[0] + 1) : 'Sets ' + lessIdx.map(i => i + 1).join(', ').replace(/, (\d+)$/, ' and $1');
        p.text = nm + ' hit ' + ex.hi + ': less help there (' + lessIdx.map(i => fmtKg(p.sets[i].w)).join(', ') + U + '). The rest: same help, one more rep. Less help = harder.';
      } else p.text = 'Every set hit the top of the range: ' + A + ' of assistance today' + (less > 0 ? ' (' + fmtKg(less) + U + ' less help)' : '') + '. Less help = harder.';
      break;
    }
    case 'push': p.text = 'Push to ' + (r0 || ex.hi) + ' reps at ' + A + ' first, then take away some help.'; break;
    case 'down': p.label = 'More help'; p.text = 'Last time was too hard for ' + ex.lo + '–' + ex.hi + ' reps: ' + A + ' of assistance puts you back in the range.'; break;
    case 'reset': p.label = 'More help'; p.text = 'No new best in a while: a bit more help (' + A + '), then work back down.'; break;
    case 'back': p.text = (o.layoff >= 10 ? 'First workout in a while' : 'It’s been a while') + ': a bit more help (' + A + ') to ease back in.'; break;
    case 'hold': p.text = 'Same assistance (' + A + '). Match last time; add a rep if it moves well.'; break;
    case 'deload': p.text = 'Deload week: fewer sets and a bit more help (' + A + '). Stop 3–4 reps short of failure.'; break;
    case 'light': p.text = (o.hurt ? 'You marked this as hurting last time: ' : 'Light day: ') + 'a bit more help (' + A + ').'; break;
    default: p.text = 'Same assistance (' + A + '), aim for ' + (r0 || ex.lo) + ' reps' + (p.sets.length > 1 ? ' per set' : '') + '.';
  }
  return p;
}
// Barbell loading per side.
function platesPerSide(total, unit, barWeight) {
  const lb = unit === 'lb', bar = barWeight != null ? barWeight : (lb ? 45 : 20), list = lb ? PLATES_LB : PLATES_KG;
  if (total == null || isNaN(total) || total < bar) return null;
  let rem = (total - bar) / 2;
  const out = [];
  list.forEach(p => { while (rem >= p - 1e-9) { out.push(p); rem = +(rem - p).toFixed(3); } });
  return { plates: out, exact: rem < 1e-6, rem: rem, bar: bar };
}

// One number per session for the progress chart. Weighted values come back in kg.
function sessionMetric(ex, sets) {
  const v = loggedSets(sets);
  if (!v.length) return null;
  if (ex.load === 'cardio') return { value: Math.max.apply(null, v.map(s => s.w || 0)) || v[0].r, unit: v.some(s => s.w > 0) ? 'km' : 'min', label: v.some(s => s.w > 0) ? 'Distance' : 'Minutes' };
  if (ex.load === 'hiit') return { value: Math.max.apply(null, v.map(s => s.r)), unit: 'rounds', label: 'Rounds' };
  if (ex.load === 'band') return { value: v.reduce((a, s) => a + s.r, 0), unit: 'reps', label: 'Total reps' };
  if (ex.load === 'time' && !v.some(s => s.w > 0)) return { value: v.reduce((a, s) => a + s.r, 0), unit: 's', label: 'Total seconds' };
  if ((ex.load === 'bw' || ex.load === 'time') && !v.some(s => s.w > 0)) return { value: v.reduce((a, s) => a + s.r, 0), unit: 'reps', label: 'Total reps' };
  if (ex.load === 'carry') return { value: Math.max.apply(null, v.map(s => toKg(s.w || 0, s.u))), unit: 'kg', label: 'Weight per hand' };
  if (ex.load === 'time') return { value: Math.max.apply(null, v.map(s => toKg(s.w || 0, s.u))), unit: 'kg', label: 'Added weight' };
  if (isAssist(ex)) {
    const bw = bodyKgNow();
    if (!(bw > 0)) return { value: v.reduce((a, s) => a + s.r, 0), unit: 'reps', label: 'Total reps' };
    // Help close to body weight isn't a real assisted set (often body weight typed in by mistake): skip it.
    const bestA = Math.max.apply(null, v.filter(s => toKg(s.w || 0, s.u) < bw * 0.9).map(s => e1rm(bw - toKg(s.w || 0, s.u), s.r) || 0));
    return bestA > 0 ? { value: bestA, unit: 'kg', label: 'Estimated 1-rep max (body weight minus help)' } : null;
  }
  const best = Math.max.apply(null, v.map(s => e1rm(toKg(s.w, s.u), s.r) || 0));
  if (!(best > 0)) return null;
  return { value: best, unit: 'kg', label: 'Estimated 1-rep max', top: toKg(v[0].w, v[0].u) };
}

// Sessions that beat every earlier session of the same exercise (the first session never counts).
function bestsIn(series) {
  const out = []; let top = null;
  series.forEach((p, i) => {
    if (!p.m || !(p.m.value > 0)) return;
    if (top != null && p.m.unit === top.unit && p.m.value > top.value + 1e-9) out.push({ i: i, date: p.date, value: p.m.value, gain: p.m.value - top.value });
    if (top == null || (p.m.unit === top.unit && p.m.value > top.value)) top = { value: p.m.value, unit: p.m.unit };
  });
  return out;
}
function trendStatus(first, last) {
  if (first == null || last == null || !first) return null;
  const ch = (last - first) / first;
  return ch > 0.02 ? 'up' : ch < -0.02 ? 'down' : 'hold';
}

// ---- Body weight (stored in kg) ----
function weighIns(body) {
  return Object.keys(body).map(k => body[k]).filter(e => e && e.date && e.weight > 0)
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}
function rollingAvg(entries, date, days) {
  const from = addDays(date, -((days || 7) - 1));
  return avg(entries.filter(e => e.weight > 0 && e.date >= from && e.date <= date).map(e => e.weight));
}
// Compares the last 7 days of weigh-ins with the 7 before. pace > 0 means losing.
function paceCheck(entries) {
  const ws = entries.filter(e => e.weight > 0);
  if (!ws.length) return { state: 'none' };
  const ref = ws[ws.length - 1].date;
  const w1 = ws.filter(e => e.date > addDays(ref, -7) && e.date <= ref);
  const w2 = ws.filter(e => e.date > addDays(ref, -14) && e.date <= addDays(ref, -7));
  if (w1.length < 2 || w2.length < 2) return { state: 'wait', n1: w1.length, n2: w2.length };
  const a1 = avg(w1.map(e => e.weight)), a2 = avg(w2.map(e => e.weight));
  const pace = a2 - a1;
  return { state: pace < 0.25 ? 'slow' : pace > 0.75 ? 'fast' : 'ok', pace: pace, a1: a1, a2: a2 };
}
// What to do about food, by goal direction. Numbers shown in the person's body unit.
function bodyAdvice(pc, g, downs) {
  const u = g.bodyUnit || 'kg';
  const f = kg => (Math.round(fromKg(Math.abs(kg), u) * 10) / 10).toFixed(1) + ' ' + u;
  if (downs >= 2) return { tag: 'down', label: 'Add food', text: downs + ' of your main lifts are trending down. Add about 150 kcal from carbs and check your sleep.' };
  if (!pc || pc.state === 'none' || pc.state === 'wait') return { tag: 'new', label: 'Collecting', text: 'The check needs at least 2 weigh-ins in each of the last two weeks. Weigh in 4 or more mornings a week.' };
  const p = pc.pace;
  const moving = p > 0 ? 'Losing ' + f(p) + ' a week.' : p < 0 ? 'Gaining ' + f(p) + ' a week.' : 'Holding steady.';
  if (g.direction === 'gain') {
    const gain = -p;
    if (gain < 0.05) return { tag: 'hold', label: 'Too slow', text: moving + ' Add about 150 kcal a day, mostly from carbs.' };
    if (gain > 0.35) return { tag: 'down', label: 'Too fast', text: moving + ' Cut about 150 kcal a day to keep the gain lean.' };
    return { tag: 'up', label: 'On pace', text: moving + ' Change nothing.' };
  }
  if (g.direction === 'maintain') {
    if (p > 0.2) return { tag: 'hold', label: 'Drifting down', text: moving + ' Add about 150 kcal a day.' };
    if (p < -0.2) return { tag: 'hold', label: 'Drifting up', text: moving + ' Cut about 150 kcal a day.' };
    return { tag: 'up', label: 'Steady', text: moving + ' Change nothing.' };
  }
  if (pc.state === 'slow') return { tag: 'hold', label: 'Slow', text: moving + ' Cut about 150 kcal (from carbs or fat) or add about 2,000 steps a day. If your waist is shrinking and your lifts are going up, change nothing.' };
  if (pc.state === 'fast') return { tag: 'down', label: 'Too fast', text: moving + ' Add about 150 kcal from carbs to protect muscle.' };
  return { tag: 'up', label: 'On pace', text: moving + ' Change nothing.' };
}
function planWeight(date, g) {
  g = g || OWNER_GOAL;
  if (g.goalWeight == null || g.direction === 'maintain') return g.startWeight;
  const t = Math.min(1, Math.max(0, daysBetween(g.start, date) / Math.max(1, daysBetween(g.start, g.end))));
  return g.startWeight + (g.goalWeight - g.startWeight) * t;
}

function niceStep(raw) {
  const c = [0.25, 0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200, 250, 500];
  for (let i = 0; i < c.length; i++) if (c[i] >= raw) return c[i];
  return c[c.length - 1];
}

// ---- Heart-rate zones ----
// Five zones as a share of maximum heart rate. Max comes from the person's own number, else 208 − 0.7 × age.
const ZONES = [
  [1, 'Zone 1', 'Very easy', 'Easy breathing. You could chat for hours.', 0.5, 0.6],
  [2, 'Zone 2', 'Easy', 'You can still talk in full sentences, breathing a little deeper.', 0.6, 0.7],
  [3, 'Zone 3', 'Steady', 'Short sentences only.', 0.7, 0.8],
  [4, 'Zone 4', 'Hard', 'A few words at a time.', 0.8, 0.9],
  [5, 'Zone 5', 'All-out', 'Too out of breath to talk.', 0.9, 1.0],
];
function maxHrFor(age, own) { if (own >= 120 && own <= 230) return Math.round(own); return age >= 10 && age <= 100 ? Math.round(208 - 0.7 * age) : null; }
function zoneRange(z, max) { const Z = ZONES[z - 1]; return Z && max ? [Math.round(max * Z[4]), Math.round(max * Z[5])] : null; }
function zoneOf(bpm, max) { if (!(bpm > 0) || !max) return 0; const p = bpm / max; return p < 0.5 ? 0 : p < 0.6 ? 1 : p < 0.7 ? 2 : p < 0.8 ? 3 : p < 0.9 ? 4 : 5; }
// Heart-rate samples [{ t: ms, bpm }] between start and end (ms). Each sample counts until the next one, at most 60 s.
function hrSummary(samples, start, end, max) {
  const xs = (samples || []).filter(x => x && x.bpm > 0 && x.t >= start && x.t <= end).sort((a, b) => a.t - b.t);
  if (!xs.length) return null;
  const zones = [0, 0, 0, 0, 0, 0];
  xs.forEach((x, i) => { const nt = i + 1 < xs.length ? xs[i + 1].t : Math.min(end, x.t + 5000); zones[zoneOf(x.bpm, max)] += Math.min(60000, Math.max(0, nt - x.t)) / 1000; });
  return { n: xs.length, avg: Math.round(avg(xs.map(x => x.bpm))), max: Math.max.apply(null, xs.map(x => x.bpm)), zones: zones.map(v => Math.round(v)) };
}

// ---- Plan builder ----
// A plan from a few answers: goal, days a week, where you train, minutes per workout, and cardio.
// Each day is a list of movement slots in priority order; each slot has an exercise for every setup.
const SLOT_EX = {
  squat: { gym: ['Barbell back squat', 'barbell'], db: ['Goblet squat', 'db', { oneDb: true }], kb: ['Kettlebell goblet squat', 'kb'], bw: ['Bodyweight squat', 'bw'] },
  hinge: { gym: ['Romanian deadlift', 'barbell'], db: ['Dumbbell Romanian deadlift', 'db'], kb: ['Kettlebell swing', 'kb'], bw: ['Single-leg hip hinge', 'bw', { each: true }] },
  hpush: { gym: ['Dumbbell bench press', 'db'], db: ['Dumbbell floor press', 'db'], kb: ['Kettlebell floor press', 'kb', { each: true }], bw: ['Push-up', 'bw'] },
  ipush: { gym: ['Incline dumbbell press', 'db'], db: ['Incline dumbbell press', 'db'], kb: ['Kettlebell floor press', 'kb', { each: true }], bw: ['Decline push-up', 'bw'] },
  vpush: { gym: ['Seated dumbbell shoulder press', 'db'], db: ['Seated dumbbell shoulder press', 'db'], kb: ['Kettlebell overhead press', 'kb', { each: true }], bw: ['Pike push-up', 'bw'] },
  hpull: { gym: ['Chest-supported row', 'machine'], db: ['One-arm dumbbell row', 'db', { each: true, oneDb: true }], kb: ['Kettlebell row', 'kb', { each: true }], bw: ['Band row', 'band'] },
  vpull: { gym: ['Lat pulldown', 'cable'], db: ['Dumbbell pullover', 'db', { oneDb: true, iso: true }], kb: ['Kettlebell pullover', 'kb', { iso: true }], bw: ['Band pulldown', 'band'] },
  lunge: { gym: ['Bulgarian split squat', 'db', { each: true }], db: ['Bulgarian split squat', 'db', { each: true }], kb: ['Kettlebell reverse lunge', 'kb', { each: true }], bw: ['Reverse lunge', 'bw', { each: true }] },
  quad: { gym: ['Leg extension', 'machine'], db: ['Dumbbell step-up', 'db', { each: true }], kb: ['Kettlebell step-up', 'kb', { each: true }], bw: ['Split squat', 'bw', { each: true }] },
  ham: { gym: ['Lying leg curl', 'machine'], db: ['Single-leg Romanian deadlift', 'db', { each: true }], kb: ['Single-leg kettlebell deadlift', 'kb', { each: true }], bw: ['Glute bridge', 'bw'] },
  glute: { gym: ['Hip thrust', 'barbell'], db: ['Dumbbell hip thrust', 'db'], kb: ['Kettlebell hip thrust', 'kb'], bw: ['Single-leg glute bridge', 'bw', { each: true }] },
  calf: { gym: ['Standing calf raise', 'machine'], db: ['Single-leg calf raise', 'bw', { each: true }], kb: ['Single-leg calf raise', 'bw', { each: true }], bw: ['Single-leg calf raise', 'bw', { each: true }] },
  lateral: { gym: ['Cable lateral raise', 'cable', { each: true }], db: ['Dumbbell lateral raise', 'db'], kb: ['Kettlebell halo', 'kb'], bw: ['Band lateral raise', 'band'] },
  rear: { gym: ['Face pull', 'cable'], db: ['Rear-delt dumbbell fly', 'db'], kb: ['Kettlebell high pull', 'kb'], bw: ['Band pull-apart', 'band'] },
  fly: { gym: ['Cable fly', 'cable'], db: ['Dumbbell fly', 'db'], kb: ['Push-up', 'bw'], bw: ['Wide push-up', 'bw'] },
  bi: { gym: ['Dumbbell curl', 'db'], db: ['Hammer curl', 'db'], kb: ['Kettlebell curl', 'kb'], bw: ['Band curl', 'band'] },
  tri: { gym: ['Rope pushdown', 'cable'], db: ['Dumbbell overhead triceps extension', 'db', { oneDb: true }], kb: ['Kettlebell overhead triceps extension', 'kb'], bw: ['Bench dip', 'bw'] },
  core: { gym: ['Cable crunch', 'cable'], db: ['Dead bug', 'bw', { each: true }], kb: ['Kettlebell Russian twist', 'kb'], bw: ['Dead bug', 'bw', { each: true }] },
  plank: { gym: ['Plank', 'time'], db: ['Plank', 'time'], kb: ['Plank', 'time'], bw: ['Plank', 'time'] },
  carry: { gym: ['Farmer carry', 'carry'], db: ['Farmer carry', 'carry'], kb: ['Kettlebell farmer carry', 'carry'], bw: ['Side plank', 'time', { each: true }] },
};
const COMPOUND = ['squat', 'hinge', 'hpush', 'ipush', 'vpush', 'hpull', 'vpull'];
const DAY_T = {
  FA: ['Full body A', 'Squat, press', ['squat', 'hpush', 'hpull', 'ham', 'lateral', 'core', 'bi']],
  FB: ['Full body B', 'Hinge, pull', ['hinge', 'vpush', 'vpull', 'lunge', 'rear', 'tri', 'plank']],
  FC: ['Full body C', 'Single leg, incline', ['lunge', 'ipush', 'hpull', 'glute', 'lateral', 'bi', 'carry']],
  UA: ['Upper A', 'Press, row', ['hpush', 'hpull', 'vpush', 'vpull', 'lateral', 'tri', 'bi']],
  LA: ['Lower A', 'Squat', ['squat', 'ham', 'lunge', 'calf', 'core', 'quad', 'plank']],
  UB: ['Upper B', 'Incline, pull', ['ipush', 'vpull', 'hpull', 'lateral', 'rear', 'bi', 'tri']],
  LB: ['Lower B', 'Hinge, glutes', ['hinge', 'glute', 'quad', 'ham', 'calf', 'carry', 'core']],
  PU: ['Push', 'Chest, shoulders', ['hpush', 'vpush', 'fly', 'lateral', 'tri', 'core', 'plank']],
  PL: ['Pull', 'Back, biceps', ['vpull', 'hpull', 'rear', 'bi', 'lateral', 'carry', 'core']],
  PU2: ['Push B', 'Shoulders, incline', ['vpush', 'ipush', 'lateral', 'fly', 'tri', 'plank', 'core']],
  PL2: ['Pull B', 'Row, rear delts', ['hpull', 'vpull', 'rear', 'bi', 'lateral', 'core', 'carry']],
};
const SPLITS = { 2: ['FA', 'FB'], 3: ['FA', 'FB', 'FC'], 4: ['UA', 'LA', 'UB', 'LB'], 5: ['UA', 'LA', 'PU', 'PL', 'LB'], 6: ['PU', 'PL', 'LA', 'PU2', 'PL2', 'LB'] };
// Sets and reps by goal: [sets, from, to] for the day's main lifts and for everything else.
const GOAL_REPS = {
  recomp: { main: [3, 5, 8], other: [3, 8, 12] },
  muscle: { main: [3, 6, 10], other: [3, 10, 15] },
  strength: { main: [4, 3, 6], other: [3, 6, 10] },
  endurance: { main: [3, 10, 15], other: [2, 12, 20], rest: 60 },
  health: { main: [3, 8, 12], other: [2, 10, 15] },
};
const BUILD_GOALS = [
  ['recomp', 'Lose fat, keep muscle', 'lose'], ['muscle', 'Build muscle', 'gain'], ['strength', 'Get stronger', 'maintain'],
  ['endurance', 'Fitness and endurance', 'maintain'], ['health', 'General health', 'maintain'],
];
const BUILD_WHERE = [['gym', 'Full gym'], ['db', 'Home: dumbbells'], ['kb', 'Home: kettlebells'], ['bw', 'Bodyweight + bands']];
const BUILD_CARDIO = [['none', 'None'], ['z2', 'Zone 2'], ['hiit', 'HIIT'], ['mix', 'Both']];
function slugOf(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
// Cardio length follows the time picked, so a 30-minute workout isn't mostly walking.
const Z2_MIN = { 30: [10, 15], 45: [15, 20], 60: [20, 25], 75: [25, 30] };
function cardioEx(kind, where, goal, mins) {
  const short = (mins || 60) <= 30;
  if (kind === 'hiit') {
    if (where === 'gym') return { name: 'Bike sprints', load: 'hiit', on: 30, off: 60, lo: short ? 5 : 6, hi: short ? 7 : 10 };
    if (where === 'kb') return { name: 'Kettlebell swing intervals', load: 'hiit', on: 20, off: 40, lo: short ? 6 : 8, hi: short ? 8 : 12 };
    return { name: 'Bodyweight intervals', load: 'hiit', on: 20, off: 40, lo: short ? 6 : 8, hi: short ? 8 : 12, note: 'Burpees, mountain climbers or high knees.' };
  }
  const z = Z2_MIN[mins] || Z2_MIN[60], add = goal === 'endurance' ? 10 : 0;
  return { name: where === 'gym' ? 'Incline treadmill walk' : 'Brisk walk', load: 'cardio', zone: 2, lo: z[0] + add, hi: z[1] + add };
}
// Without a bench, box or sturdy step at home, swap the moves that need one.
const NO_BENCH = {
  db: { ipush: ['Push-up', 'bw'], vpush: ['Standing dumbbell shoulder press', 'db'], lunge: ['Dumbbell reverse lunge', 'db', { each: true }], quad: ['Dumbbell split squat', 'db', { each: true }], glute: ['Dumbbell glute bridge', 'db'] },
  kb: { quad: ['Kettlebell split squat', 'kb', { each: true }], glute: ['Kettlebell glute bridge', 'kb'] },
  bw: { ipush: ['Close-grip push-up', 'bw', { group: 'chest' }], tri: ['Band triceps pushdown', 'band'] },
};
// Extra moves a day can take when there's time left, by kind of day.
const EXTRA_SLOTS = { full: ['tri', 'glute', 'bi', 'calf', 'quad', 'lateral', 'fly'], upper: ['fly', 'rear', 'tri', 'bi', 'lateral'], push: ['fly', 'lateral', 'tri'], pull: ['rear', 'bi', 'hpull', 'vpull', 'lateral'], lower: ['glute', 'quad', 'ham', 'calf', 'lunge', 'squat'] };

const CORE_SLOTS = ['core', 'plank', 'carry'];
// Rough time of one exercise in seconds: moving and setting up (90 s), the sets (about 45 s each, or the hold) and the rests between them.
function restSecOf(ex) {
  if (ex.rest > 0) return ex.rest;
  if (ex.load === 'cardio' || ex.load === 'hiit') return 0;
  if (ex.kind === 'main') return ex.load === 'barbell' ? 150 : 120;
  if (ex.load === 'bw' || ex.load === 'assist' || ex.load === 'carry') return 90;
  return ex.load === 'time' ? 60 : 75;
}
function exSeconds(ex) {
  if (ex.load === 'cardio') return ex.lo * 60;
  if (ex.load === 'hiit') return ex.lo * ((ex.on || 30) + (ex.off || 60)) + 60;
  const sides = ex.each ? 2 : 1, work = ex.load === 'time' ? (ex.lo + ex.hi) / 2 : 45, n = ex.sets * sides;
  return 90 + n * work + (n - 1) * restSecOf(ex) * (ex.each ? 0.6 : 1);
}
const WARM_SEC = 5 * 60;
function dayMinutes(day) { return Math.round((WARM_SEC + day.ex.reduce((a, e) => a + exSeconds(e), 0)) / 60); }
// o: { goal, days, where, mins, cardio, bench }
function buildPlan(o) {
  o = o || {};
  const goal = GOAL_REPS[o.goal] ? o.goal : 'recomp', nd = clampN(o.days || 3, 2, 6), where = SLOT_EX.squat[o.where] ? o.where : 'gym';
  const mins = [30, 45, 60, 75].indexOf(o.mins) !== -1 ? o.mins : 60, cardio = o.cardio || 'none';
  const noBench = where !== 'gym' && o.bench === false;
  const reps = GOAL_REPS[goal], keys = SPLITS[nd], used = {}, budget = mins * 60 + 150;
  let coreWeek = 0; const week = {}, WEEK_CAP = nd >= 5 ? 25 : 22;
  const legDay = k => /^L/.test(k), kindOf = k => /^F/.test(k) ? 'full' : legDay(k) ? 'lower' : /^PU/.test(k) ? 'push' : /^PL/.test(k) ? 'pull' : 'upper';
  const hiitDays = [], z2Days = [];
  if (cardio === 'hiit' || cardio === 'mix') keys.forEach((k, i) => { if (!legDay(k) && hiitDays.length < (cardio === 'mix' ? 1 : 2)) hiitDays.push(i); });
  if (cardio === 'z2' || cardio === 'mix') keys.forEach((k, i) => { if (hiitDays.indexOf(i) === -1 && (goal === 'endurance' || i % 2 === 1 || nd <= 2)) z2Days.push(i); });
  const pickFor = slot => (noBench && NO_BENCH[where] && NO_BENCH[where][slot]) || SLOT_EX[slot][where];
  const makeEx = (slot, si) => {
    const pick = pickFor(slot), load = pick[1], W = TYPES[load].weighted;
    const xtra = Object.assign({}, pick[2] || {}), iso = !!xtra.iso; delete xtra.iso;
    const isMain = W && !iso && (si === 0 || (si === 1 && COMPOUND.indexOf(slot) !== -1));
    const sr = isMain ? reps.main : reps.other;
    let lo = sr[1], hi = sr[2];
    if (load === 'time') { lo = 30; hi = 60; } else if (load === 'carry') { lo = 30; hi = 40; }
    else if (load === 'bw' || load === 'band') { lo = Math.max(lo, 8); hi = Math.max(hi, 15); }
    else if (load === 'kb' && slot === 'hinge') { lo = Math.max(lo, 10); hi = Math.max(hi, 15); }
    const e = mk('tmp', pick[0], sr[0], lo, hi, load, isMain ? 'main' : 'straight', xtra);
    if (reps.rest && !isMain) e.rest = reps.rest;
    e._slot = slot;
    return e;
  };
  const days = keys.map((k, di) => {
    const t = DAY_T[k], extra = hiitDays.indexOf(di) !== -1 ? 'hiit' : z2Days.indexOf(di) !== -1 ? 'z2' : null;
    const cx = extra ? cardioEx(extra, where, goal, mins) : null;
    let cardioE = null;
    if (cx) { cardioE = mk('tmp', cx.name, 1, cx.lo, cx.hi, cx.load, 'straight'); if (cx.on) { cardioE.on = cx.on; cardioE.off = cx.off; } if (cx.zone) cardioE.zone = cx.zone; if (cx.note) cardioE.note = cx.note; }
    const base = t[2], extras = EXTRA_SLOTS[kindOf(k)].filter(x => base.indexOf(x) === -1);
    const ex = [], names = {};
    let sec = WARM_SEC + (cardioE ? exSeconds(cardioE) : 0), coreDay = 0;
    base.concat(extras).forEach(slot => {
      if (ex.length >= 9) return;
      const isCore = CORE_SLOTS.indexOf(slot) !== -1;
      if (isCore && (coreDay >= 1 || coreWeek >= 12)) return;
      const e = makeEx(slot, ex.length), m = muscleOf(e);
      if (names[e.name]) return;
      if (e.kind !== 'main' && (week[m] || 0) + e.sets > WEEK_CAP) return;
      const t2 = exSeconds(e);
      if (ex.length >= 3 && sec + t2 > budget) return;
      ex.push(e); names[e.name] = 1; sec += t2; week[m] = (week[m] || 0) + e.sets;
      if (isCore) { coreDay++; coreWeek += e.sets; }
    });
    // Still over (the first three moves are always kept): a shorter walk, then 2 sets on the smaller moves.
    if (cardioE && cardioE.load === 'cardio') while (sec > budget && cardioE.lo > (mins <= 30 ? 5 : 10)) { cardioE.lo--; cardioE.hi = Math.max(cardioE.lo + 5, cardioE.hi - 1); sec -= 60; }
    for (let i = ex.length - 1; i >= 0 && sec > budget; i--) { const e = ex[i]; if (e.kind === 'main' && e.sets > 3) { const before = exSeconds(e); e.sets = 3; sec -= before - exSeconds(e); } }
    for (let i = ex.length - 1; i >= 0 && sec > budget; i--) { const e = ex[i]; if (e.kind !== 'main' && e.sets > 2) { const before = exSeconds(e); e.sets = 2; sec -= before - exSeconds(e); week[muscleOf(e)] -= 1; } }
    if (sec > budget && cardioE && cardioE.load === 'hiit') { while (sec > budget && cardioE.lo > 4) { cardioE.lo--; cardioE.hi = Math.max(cardioE.lo + 2, cardioE.hi - 1); sec -= (cardioE.on || 30) + (cardioE.off || 60); } }
    // Time left over: a third set on the 2-set moves, then a longer walk.
    const addSet = (e, max) => { const m = muscleOf(e); if (e.sets >= max || (m !== 'cardio' && (week[m] || 0) + 1 > WEEK_CAP)) return false; const d = exSeconds(Object.assign({}, e, { sets: e.sets + 1 })) - exSeconds(e); if (sec + d > budget) return false; e.sets++; sec += d; week[m] = (week[m] || 0) + 1; return true; };
    ex.forEach(e => { if (e.kind !== 'main') addSet(e, 3); });
    // Long days with room to spare: a 4th set on the main lifts.
    if (budget - sec > 5 * 60) ex.forEach(e => { if (e.kind === 'main') addSet(e, 4); });
    if (cardioE && cardioE.load === 'cardio') { const room = Math.floor((budget - sec) / 60); if (room > 0) { const add = Math.min(room, 15); cardioE.lo += add; cardioE.hi += add; sec += add * 60; } }
    if (cardioE) ex.push(cardioE);
    return { key: 'p' + k, name: t[0], focus: t[1] + (extra === 'hiit' ? ' + HIIT' : extra === 'z2' ? ' + Zone 2' : ''), ex: ex };
  });
  // Every muscle gets some work across the week: add a shoulder move if none made the cut.
  if (nd >= 3 && !days.some(d => d.ex.some(e => muscleOf(e) === 'shoulders'))) {
    const d = days.find(x => /^p[FU]/.test(x.key) || /^pP/.test(x.key)) || days[0];
    const i = d.ex.map(e => e.kind !== 'main' && e.load !== 'cardio' && e.load !== 'hiit').lastIndexOf(true);
    const lat = makeEx('lateral', 5); if (i !== -1) d.ex[i] = lat; else d.ex.splice(d.ex.length - (d.ex.some(e => e.load === 'cardio' || e.load === 'hiit') ? 1 : 0), 0, lat);
  }
  // Ids: the exercise name, with -2, -3 for repeats across the week.
  days.forEach(d => d.ex.forEach(e => { delete e._slot; const b = 'p-' + slugOf(e.name); used[b] = (used[b] || 0) + 1; e.id = used[b] > 1 ? b + '-' + used[b] : b; }));
  return days;
}
// ---- Recovery check (1.8.0) ----
// From Health Connect daily summaries: h = { sleep: {date: minutes asleep, filed under the morning}, rhr: {date: bpm}, hrv: {date: ms} }.
// Returns null without data, else { level: 'good' | 'easy' | 'rest', sleep, sleepBase, rhr, rhrBase, hrv, hrvBase, flags: { sleep, rhr, hrv } }
// where each flag is 0 (fine), 1 (a bit off) or 2 (well off). Baselines: sleep over the 7 nights before, RHR and HRV over 30 days (7+ days needed).
function recoveryCheck(h, date) {
  h = h || {};
  const back = n => { const out = []; const d = new Date(date + 'T12:00:00'); for (let i = 1; i <= n; i++) { const x = new Date(d); x.setDate(d.getDate() - i); out.push(x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0')); } return out; };
  const vals = (m, list) => list.map(k => m && m[k]).filter(v => v > 0);
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  const out = { level: null, sleep: null, sleepBase: null, rhr: null, rhrBase: null, hrv: null, hrvBase: null, flags: {} };
  let score = 0, any = false;
  const sl = h.sleep && h.sleep[date];
  if (sl > 0) {
    any = true; out.sleep = sl; const b = vals(h.sleep, back(7)); out.sleepBase = b.length >= 3 ? Math.round(avg(b)) : null;
    const f = sl < 300 || (out.sleepBase && sl < out.sleepBase - 120) ? 2 : sl < 360 || (out.sleepBase && sl < out.sleepBase - 60) ? 1 : 0;
    out.flags.sleep = f; score -= f;
  }
  const y = back(1)[0];
  const r = h.rhr && (h.rhr[date] || h.rhr[y]), rb = vals(h.rhr, back(30));
  if (r > 0 && rb.length >= 7) {
    any = true; out.rhr = r; out.rhrBase = Math.round(avg(rb));
    const f = r - out.rhrBase >= 8 ? 2 : r - out.rhrBase >= 5 ? 1 : 0; out.flags.rhr = f; score -= f;
  }
  const v = h.hrv && (h.hrv[date] || h.hrv[y]), vb = vals(h.hrv, back(30));
  if (v > 0 && vb.length >= 7) {
    any = true; out.hrv = v; out.hrvBase = Math.round(avg(vb));
    const q = v / out.hrvBase, f = q < 0.75 ? 2 : q < 0.85 ? 1 : 0; out.flags.hrv = f; score -= f;
  }
  if (!any) return null;
  out.level = score <= -3 ? 'rest' : score <= -1 ? 'easy' : 'good';
  return out;
}

function buildSummary(o) {
  const days = buildPlan(o), hiit = days.filter(d => d.ex.some(e => e.load === 'hiit')).length, z2 = days.filter(d => d.ex.some(e => e.zone)).length;
  const ms = days.map(dayMinutes), lo = Math.min.apply(null, ms), hi = Math.max.apply(null, ms), r5 = x => Math.max(5, Math.round(x / 5) * 5);
  return days.length + ' days: ' + days.map(d => d.name).join(', ') + '. About ' + (r5(lo) === r5(hi) ? r5(lo) : r5(lo) + '–' + r5(hi)) + ' min each with the warm-up'
    + (hiit || z2 ? ', with ' + [hiit ? hiit + ' HIIT finisher' + (hiit > 1 ? 's' : '') : '', z2 ? z2 + ' Zone 2 walk' + (z2 > 1 ? 's' : '') : ''].filter(Boolean).join(' and ') : '') + '.';
}

if (typeof module !== 'undefined') module.exports = {
  planSession, autoBackoff, cycleStart, backoffWeight, parseDrop, START, END, PLAN, EXERCISES, TEMPLATES, TYPES, OWNER_GOAL, indexRoutine, parseDate, convert, toKg, fromKg, defaultStep, pickDay, doneInWeek, weekStart,
  addDays, daysBetween, weekOf, totalWeeks, isDeload, roundTo, fmtKg, e1rm,
  setRange, plannedSets, historyFor, suggest, platesPerSide, sessionMetric, trendStatus, weighIns,
  rollingAvg, paceCheck, bodyAdvice, planWeight, niceStep, fmtDate, dow, MUSCLES, muscleOf, guessMuscle, groupTrend,
  FINISHERS, OLD_FINISHER_NOTES, BELLS, snapBell, nextBell, ZONES, maxHrFor, zoneRange, zoneOf, hrSummary, buildPlan, buildSummary, dayMinutes, recoveryCheck, SPLITS, BUILD_GOALS, BUILD_WHERE, BUILD_CARDIO, SLOT_EX,
  weekRange, cycleEnd, EQUIP, altLoads, variantId, baseIdOf, variantName, makeVariant, bestsIn, oneDb, est, loadFor, repsAt, tuneFor, lightIn, fatigueFlag,
};

