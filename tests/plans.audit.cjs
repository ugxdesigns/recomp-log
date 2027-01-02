// Audits every plan the app can make: each plan-builder combination and each ready-made plan.
// node tests/plans.audit.cjs [--json]  → prints findings grouped by kind (exit 0; it reports, it doesn't fail).
const fs = require('fs'), vm = require('vm');
const ctx = { console }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('src/js/engine.js', 'utf8') + ';this.E={buildPlan,TEMPLATES,BUILD_GOALS,BUILD_WHERE,BUILD_CARDIO,muscleOf,TYPES,SPLITS};', ctx);
const E = ctx.E;
global.window = global;
['figure', 'moves', 'moves2', 'resolve'].forEach(f => eval(fs.readFileSync('src/js/howto/' + f + '.js', 'utf8')));
const cueSrc = fs.readFileSync('src/js/app/24-cues.js', 'utf8');
const CUES = eval('(' + cueSrc.match(/const CUES = (\{[\s\S]*?\n\});/)[1] + ')');
const FALL = eval(cueSrc.match(/const CUE_FALLBACK = (\[[\s\S]*?\n\]);/)[1]);
const cueKey = n => String(n || '').toLowerCase().replace(/\(.*?\)/g, ' ').replace(/\bdb\b/g, 'dumbbell').replace(/\bext\.?(?=\s|$)/g, 'extension').replace(/\s+/g, ' ').trim();
const hasCues = ex => { const k = cueKey(ex.name); if (CUES[k] || CUES[k.replace(/^dumbbell /, '')]) return true; return FALL.some(([re]) => re.test(k)); };
function restFor(ex) { if (ex.rest > 0) return ex.rest; if (ex.load === 'cardio' || ex.load === 'hiit') return 0; if (ex.kind === 'main') return ex.load === 'barbell' ? 150 : 120; if (['bw', 'assist', 'carry'].includes(ex.load)) return 90; if (ex.load === 'time') return 60; return 75; }
// Minutes for a day: working sets (45 s, or the hold) + rests, cardio minutes, warm-up 6 min, 90 s per exercise to move and set up.
function dayMinutes(d) {
  let s = 6 * 60;
  d.ex.forEach(ex => {
    const each = ex.each ? 2 : 1;
    if (ex.load === 'cardio') { s += ex.lo * 60; return; }
    if (ex.load === 'hiit') { s += ex.lo * ((ex.on || 30) + (ex.off || 60)); return; }
    const work = ex.load === 'time' ? (ex.lo + ex.hi) / 2 : 45;
    s += 90 + ex.sets * each * work + (ex.sets * each - 1) * restFor(ex) * (ex.each ? 0.6 : 1);
  });
  return s / 60;
}
const PUSH = ['chest', 'shoulders'], PULL = ['back'];
const findings = {}; const note = (kind, msg) => { (findings[kind] = findings[kind] || new Set()).add(msg); };
function audit(label, days, o) {
  const sets = {}; let push = 0, pull = 0;
  days.forEach(d => {
    const names = d.ex.map(e => e.name);
    names.forEach((n, i) => { if (names.indexOf(n) !== i) note('Same exercise twice in one day', label + ' · ' + d.name + ': ' + n); });
    if (d.ex.filter(e => e.load !== 'cardio' && e.load !== 'hiit').length < 3) note('Very short day', label + ' · ' + d.name);
    d.ex.forEach(ex => {
      if (!HowToResolve.resolve(ex)) note('No how-to figure', ex.name);
      if (!hasCues(ex)) note('No tips', ex.name);
      if (!E.TYPES[ex.load]) note('Unknown type', ex.name + ' (' + ex.load + ')');
      const m = E.muscleOf(ex); if (m === 'other') note('Muscle group unknown', ex.name);
      if (m !== 'cardio') { sets[m] = (sets[m] || 0) + ex.sets * (ex.each ? 1 : 1); }
      const n = ex.name.toLowerCase();
      // Push: chest and overhead pressing. Pull: rows, pulldowns, pull-ups and rear delts. Arms aren't counted.
      if (/rear|face pull|pull-apart/.test(n)) pull += ex.sets;
      else if (/curl|triceps|pushdown|skull|kickback|dip/.test(n)) {}
      else if (/press|push-up|fly/.test(n) && !/leg press|pallof/.test(n)) push += ex.sets;
      else if (/row|pull|chin/.test(n) && !/pull-through/.test(n)) pull += ex.sets;
    });
    const mins = dayMinutes(d);
    if (o && mins > o.mins * 1.2 + 5) note('Longer than the time picked', label + ' · ' + d.name + ': about ' + Math.round(mins) + ' min for ' + o.mins);
    if (o && mins < o.mins * 0.6) note('Much shorter than the time picked', label + ' · ' + d.name + ': about ' + Math.round(mins) + ' min for ' + o.mins);
  });
  const nd = days.length;
  ['chest', 'back', 'quads', 'hams', 'shoulders'].forEach(g => { if (!sets[g] && nd >= 3) note('Muscle with no sets all week', label + ': ' + g); });
  Object.keys(sets).forEach(g => { if (sets[g] > 26) note('Very high weekly sets', label + ': ' + g + ' ' + sets[g]); if (['chest', 'back', 'quads'].includes(g) && sets[g] < 6 && nd >= 3 && (!o || o.goal === 'muscle' || o.goal === 'recomp')) note('Low weekly sets for the goal', label + ': ' + g + ' ' + sets[g]); });
  if (push && pull && (push / pull > 1.5 || pull / push > 2)) note('Push / pull imbalance', label + ': push ' + push + ' vs pull ' + pull + ' sets');
  return sets;
}
let combos = 0;
const goals = E.BUILD_GOALS.map(g => g[0]), wheres = E.BUILD_WHERE.map(w => w[0]), cardios = E.BUILD_CARDIO.map(c => c[0]);
for (const goal of goals) for (const days of [2, 3, 4, 5, 6]) for (const where of wheres) for (const mins of [30, 45, 60, 75]) for (const cardio of cardios) {
  for (const bench of where === 'gym' ? [true] : [true, false]) {
    const o = { goal, days, where, mins, cardio, bench }; combos++;
    audit([goal, days + 'd', where + (bench ? '' : '-nobench'), mins + 'min', cardio].join('/'), E.buildPlan(o), o);
  }
}
Object.keys(E.TEMPLATES).forEach(k => { const t = E.TEMPLATES[k]; if (t.days && t.days.length) audit('Ready-made: ' + t.label, t.days, null); });
console.log('Checked ' + combos + ' plan-builder combinations and ' + Object.keys(E.TEMPLATES).length + ' ready-made plans.\n');
Object.keys(findings).forEach(k => { const list = [...findings[k]]; console.log('## ' + k + ' (' + list.length + ')'); list.slice(0, 12).forEach(x => console.log('  - ' + x)); if (list.length > 12) console.log('  … ' + (list.length - 12) + ' more'); });
if (process.argv.includes('--json')) fs.writeFileSync('.dev/plans-audit.json', JSON.stringify(Object.fromEntries(Object.entries(findings).map(([k, v]) => [k, [...v]])), null, 1));
