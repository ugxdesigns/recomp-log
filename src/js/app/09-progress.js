// ---------- progress ----------
function liftSeries(ex) {
  return historyFor(ex.id, state.sessions, null, null).filter(h => !h.deload && !h.light)
    .map(h => ({ date: h.date, sets: h.sets, m: sessionMetric(ex, h.sets) })).filter(p => p.m);
}
function liftStatus(series) { return series.length < 2 ? 'new' : trendStatus(series[0].m.value, series[series.length - 1].m.value); }
function mainLiftDowns() {
  let n = 0;
  R.days.forEach(d => (d.ex || []).forEach(e => { const ex = R.ex[e.id]; if (ex && ex.kind === 'main' && liftStatus(liftSeries(ex)) === 'down') n++; }));
  return n;
}
const STATUS = { up: ['up', '▲ Up'], hold: ['hold', '■ Holding'], down: ['down', '▼ Down'], new: ['new', 'New'] };
function metricText(m, ex, v) {
  if (m.unit === 'kg') { const du = unitFor(ex); return fmt1(fromKg(v, du)) + ' ' + du; }
  if (m.unit === 'km') return fmtKg(Math.round(v * 100) / 100) + ' km';
  return Math.round(v) + ' ' + m.unit;
}
function groupShort(g) { return g === 'hams' ? 'Hams & glutes' : MUSCLE_LABEL[g] || 'Other'; }
// Every exercise with logged history: today's routine, its equipment options, and anything swapped out.
function allLifts() {
  const lifts = [], seen = {};
  const add = (ex, day) => { if (!ex || seen[ex.id]) return; seen[ex.id] = 1; const s = liftSeries(ex); if (s.length) lifts.push({ ex: ex, day: day, s: s, status: liftStatus(s), g: muscleOf(ex), bests: bestsIn(s) }); };
  R.days.forEach(d => (d.ex || []).forEach(e => { add(R.ex[e.id], d); altLoads(e).forEach(l => add(R.ex[variantId(e.id, l)], d)); }));
  (R.retired || []).forEach(ex => { if (R.ex[ex.id]) return; const sw = { name: 'Swapped out' }; add(ex, sw); altLoads(ex).forEach(l => add(makeVariant(ex, l), sw)); });
  lifts.sort((a, b) => MUSCLE_ORDER(a.g) - MUSCLE_ORDER(b.g) || (a.ex.kind === 'main' ? 0 : 1) - (b.ex.kind === 'main' ? 0 : 1) || R.days.indexOf(a.day) - R.days.indexOf(b.day));
  return lifts;
}
function MUSCLE_ORDER(g) { const i = MUSCLES.findIndex(m => m[0] === g); return i === -1 ? 99 : i; }
// Any logged exercise id, current or old, mapped to its exercise (for muscle group lookups).
function exLookup() {
  const map = Object.assign({}, R.ex);
  (R.retired || []).forEach(ex => { if (!map[ex.id]) map[ex.id] = ex; altLoads(ex).forEach(l => { const v = makeVariant(ex, l); if (!map[v.id]) map[v.id] = v; }); });
  return map;
}
function weekWindow(w) { return weekRange(w, G.start); }
function weekStats(w, look) {
  const win = weekWindow(w), sets = {}; let sessions = 0, total = 0;
  Object.keys(state.sessions).forEach(k => {
    const s = state.sessions[k]; if (!s || !s.ex || !s.date || s.date < win[0] || s.date > win[1]) return;
    let any = false;
    Object.keys(s.ex).forEach(id => {
      const n = loggedSets(s.ex[id] && s.ex[id].sets).length; if (!n) return;
      any = true; total += n;
      const g = look[id] ? muscleOf(look[id]) : 'other'; sets[g] = (sets[g] || 0) + n;
    });
    if (any) sessions++;
  });
  return { sessions: sessions, total: total, sets: sets, win: win };
}
// Streak: weeks in a row (ending last week, plus this week once it's reached) with the weekly workout goal met.
function weekStreak() {
  const look = exLookup(), goal = weeklyGoal(), cw = weekOf(todayIso(), G.start) || 0;
  if (cw < 1) return { weeks: 0, thisMet: false };
  const met = w => weekStats(w, look).sessions >= goal;
  let n = 0;
  for (let w = cw - 1; w >= 1 && met(w); w--) n++;
  const thisMet = met(cw);
  return { weeks: n + (thisMet ? 1 : 0), thisMet: thisMet, goal: goal };
}
// Last week in numbers, for the recap card on Today.
function weekRecap(w) {
  const look = exLookup(), st = weekStats(w, look);
  let bests = 0; allLifts().forEach(l => l.bests.forEach(b => { if (b.date >= st.win[0] && b.date <= st.win[1]) bests++; }));
  const ws = Object.keys(state.body).sort().filter(d => d >= st.win[0] && d <= st.win[1]).map(d => state.body[d]).filter(b => b && b.weight > 0);
  const dw = ws.length >= 2 ? ws[ws.length - 1].weight - ws[0].weight : null;
  return { st: st, bests: bests, dw: dw, n: ws.length };
}
function spark(vals, w, h) {
  const pts = vals.filter(v => v != null && isFinite(v));
  w = w || 84; h = h || 28;
  if (!pts.length) return '<svg class="spark" width="' + w + '" height="' + h + '" aria-hidden="true"></svg>';
  let lo = Math.min.apply(null, pts), hi = Math.max.apply(null, pts);
  if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
  const X = i => pts.length === 1 ? w / 2 : 4 + i * (w - 8) / (pts.length - 1), Y = v => 4 + (hi - v) / (hi - lo) * (h - 8);
  const d = pts.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join('');
  const li = pts.length - 1;
  return '<svg class="spark" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + (pts.length > 1 ? '<path d="' + d + '"/>' : '') + '<circle cx="' + X(li).toFixed(1) + '" cy="' + Y(pts[li]).toFixed(1) + '" r="3.5"/></svg>';
}
function changeText(l) {
  if (l.s.length < 2) return 'First workout';
  const a = l.s[0].m, b = l.s[l.s.length - 1].m, du = unitFor(l.ex), dv = b.value - a.value;
  if (b.unit !== a.unit) return '';
  return (b.unit === 'kg' ? signed(fromKg(dv, du), 0) + ' ' + du : b.unit === 'km' ? signed(dv, 2) + ' km' : signed(dv, 0) + ' ' + b.unit) + ' since first';
}
function topSetText(l) {
  const last = l.s[l.s.length - 1], du = unitFor(l.ex);
  const shown = inUnit(l.ex, [last.sets[0]], du)[0];
  return fmtSet(l.ex, shown) + (l.ex.load === 'cardio' || !shown.w ? '' : ' ' + du);
}
function gainText(l, b) {
  const m = l.s[b.i].m, du = unitFor(l.ex);
  return m.unit === 'kg' ? signed(fromKg(b.gain, du), 0) + ' ' + du + ' est. 1-rep max' : m.unit === 'km' ? signed(b.gain, 2) + ' km' : signed(b.gain, 0) + ' ' + m.unit;
}
function renderProgress() {
  const root = $('#progress-root');
  const lifts = allLifts();
  if (!lifts.length) {
    root.innerHTML = '<div class="card empty"><h2 style="font-size:22px;text-transform:uppercase;margin-bottom:6px;color:var(--ink)">Nothing logged yet</h2>'
      + 'Log a workout on Today and your week, your strength by muscle group and every exercise will chart here.'
      + '<div style="margin-top:12px"><button type="button" class="btn" data-go="log">Open the log</button></div></div>';
    return;
  }
  const look = exLookup();
  const today = todayIso(), tw = totalWeeks(G);
  const cw = Math.max(1, Math.min(weekOf(today, G.start) || 1, tw));
  const thisW = weekStats(cw, look), lastW = cw > 1 ? weekStats(cw - 1, look) : null;
  // ---- This week ----
  const wkBests = [];
  lifts.forEach(l => l.bests.forEach(b => { if (b.date >= thisW.win[0] && b.date <= thisW.win[1]) wkBests.push({ l: l, b: b }); }));
  const recent = [];
  lifts.forEach(l => l.bests.forEach(b => { if (b.date >= addDays(today, -27)) recent.push({ l: l, b: b }); }));
  recent.sort((x, y) => (x.b.date < y.b.date ? 1 : x.b.date > y.b.date ? -1 : 0));
  const goalN = weeklyGoal();
  const tiles = '<div class="wtiles">'
    + '<div class="wtile"><span class="t-label">Workouts</span><b>' + thisW.sessions + '<small> / ' + goalN + '</small></b><span class="t-sub">' + (lastW ? 'Last week ' + lastW.sessions : 'Week 1') + '</span></div>'
    + '<div class="wtile"><span class="t-label">Sets</span><b>' + thisW.total + '</b><span class="t-sub">' + (lastW ? 'Last week ' + lastW.total : '&nbsp;') + '</span></div>'
    + '<div class="wtile"><span class="t-label">New bests</span><b>' + wkBests.length + '</b><span class="t-sub">' + (recent.length ? recent.length + ' in 4 weeks' : '&nbsp;') + '</span></div></div>'
    + (function () { const sk = weekStreak(); return sk.weeks ? '<p class="streak-line"><span aria-hidden="true">🔥</span> <b>' + sk.weeks + '-week streak</b> of ' + sk.goal + '+ workouts' + (sk.thisMet ? '' : ' · ' + Math.max(0, sk.goal - thisW.sessions) + ' more this week keeps it going') + '</p>' : ''; })();
  const bestList = recent.length ? '<div class="card"><div class="section-h"><h2>Recent bests</h2><span class="muted small">Last 4 weeks</span></div><ul class="bests">' + recent.slice(0, 5).map(x => {
    const p = x.l.s[x.b.i]; const du = unitFor(x.l.ex); const sh = inUnit(x.l.ex, [p.sets[0]], du)[0];
    return '<li><span><b>' + esc(x.l.ex.name) + '</b><small>' + fmtDate(p.date) + ' · ' + esc(fmtSet(x.l.ex, sh)) + (x.l.ex.load === 'cardio' || !sh.w ? '' : ' ' + du) + '</small></span><span class="chip up">▲ ' + esc(gainText(x.l, x.b)) + '</span></li>';
  }).join('') + '</ul></div>' : '';
  const gs = MUSCLES.map(m => m[0]).filter(g => (thisW.sets[g] || 0) + ((lastW && lastW.sets[g]) || 0) > 0);
  const bmax = Math.max.apply(null, [1].concat(gs.map(g => Math.max(thisW.sets[g] || 0, (lastW && lastW.sets[g]) || 0))));
  const bars = gs.length ? '<p class="muted small" style="margin:0 0 8px">Sets logged this week' + (lastW ? ', against last week (the grey mark).' : '.') + '</p><div class="mbars">' + gs.map(g => {
    const v = thisW.sets[g] || 0, lv = lastW ? (lastW.sets[g] || 0) : null;
    return '<div class="mbar"><span class="mb-name">' + esc(groupShort(g)) + '</span><span class="mb-track">' + (v ? '<span class="mb-fill" style="width:' + (v / bmax * 100).toFixed(1) + '%"></span>' : '') + (lv ? '<span class="mb-tick" style="left:' + (lv / bmax * 100).toFixed(1) + '%"></span>' : '') + '</span><span class="mb-val num">' + v + (lv != null ? ' <small>vs ' + lv + '</small>' : '') + '</span></div>';
  }).join('') + '</div>' : '';
  const mtrend = muscleTrendHtml(cw, look);
  const card1 = '<div class="card"><div class="section-h"><h2>This week</h2><span class="muted small">Week ' + cw + (isDeload(thisW.win[0], G) ? ' · deload' : '') + '</span></div>' + tiles + outsideHtml(thisW.win) + '</div>';
  const setsCard = bars || mtrend ? '<div class="card"><div class="section-h"><h2>Sets per muscle</h2></div>' + bars + (mtrend ? proLocked('muscles', mtrend) : '') + '</div>' : '';
  // ---- Strength by muscle group ----
  const groups = MUSCLES.map(m => m[0]).filter(g => lifts.some(l => l.g === g));
  if (state.progressGroup !== 'all' && groups.indexOf(state.progressGroup) === -1) state.progressGroup = 'all';
  const pg = state.progressGroup;
  const trends = {}; groups.forEach(g => { trends[g] = groupTrend(lifts.filter(l => l.g === g)); });
  const mains = lifts.filter(l => l.ex.kind === 'main' && l.status !== 'new');
  const gt = groups.filter(g => trends[g].status !== 'new');
  const lead = (mains.length ? 'Main lifts: ' + mains.filter(l => l.status !== 'down').length + ' of ' + mains.length + ' up or holding. ' : '') + (gt.length ? 'Muscle groups: ' + gt.filter(g => trends[g].status !== 'down').length + ' of ' + gt.length + ' up or holding.' : 'Trends appear once an exercise has two workouts.') + (G.direction === 'lose' && (mains.length || gt.length) ? ' In a calorie deficit, holding is a win.' : '');
  // One compact row per muscle group: name, trend line, change, status. Tap to see its exercises.
  const mtiles = '<div class="mrows">' + groups.map(g => {
    const t = trends[g], st = STATUS[t.status] || STATUS.new, n = lifts.filter(l => l.g === g).length;
    return '<button type="button" class="mrow" data-pgrp="' + g + '" aria-pressed="' + (pg === g) + '"><span class="mr-name"><b>' + esc(groupShort(g)) + '</b><small>' + n + ' exercise' + (n > 1 ? 's' : '') + '</small></span>'
      + spark(t.points.map(p => p.y), 72, 24) + '<span class="mr-val num">' + (t.pct == null ? '—' : (Math.abs(t.pct) < 0.05 ? '0' : signed(t.pct, 1)) + '%') + '</span><span class="chip ' + st[0] + '">' + st[1] + '</span></button>';
  }).join('') + '</div>';
  const card2 = '<div class="card"><div class="section-h"><h2>Strength by muscle</h2></div><p class="small" style="margin:0 0 10px">' + esc(lead) + '</p>' + mtiles
    + '<p class="muted small" style="margin:10px 0 0">Change in estimated strength since each exercise’s first workout (the middle value across the group; deload weeks left out). Tap a group for its exercises.</p></div>';
  // ---- Exercises ----
  const pool = pg === 'all' ? lifts : lifts.filter(l => l.g === pg);
  if (state.progressEx && !pool.some(l => l.ex.id === state.progressEx)) state.progressEx = null;
  let list = '', lastG = null;
  pool.forEach(l => {
    if (pg === 'all' && l.g !== lastG) { list += '<div class="ex-grp">' + esc(MUSCLE_LABEL[l.g]) + '</div>'; lastG = l.g; }
    const st = STATUS[l.status] || STATUS.new, open = state.progressEx === l.ex.id;
    const isW = l.s[0].m.unit === 'kg', du = unitFor(l.ex);
    list += '<button type="button" class="exrow" data-pex="' + esc(l.ex.id) + '" aria-expanded="' + open + '"><span class="er-name">' + esc(l.ex.name) + '<small>' + esc(l.day.name || '') + (l.ex.kind === 'main' ? ' · main lift' : '') + ' · ' + l.s.length + ' workout' + (l.s.length > 1 ? 's' : '') + '</small></span>'
      + spark(l.s.map(p => isW ? fromKg(p.m.value, du) : p.m.value), 64, 28)
      + '<span class="er-val num">' + esc(topSetText(l)) + '<small class="' + st[0] + '">' + (l.status === 'new' ? 'New' : st[1].slice(0, 1) + ' ' + esc(changeText(l))) + '</small></span></button>';
    if (open) {
      const hist = l.s.slice().reverse().map(p => '<tr><td class="num nw">' + fmtDate(p.date, true) + '</td><td class="num">' + esc(inUnit(l.ex, p.sets, du).map(x => fmtSet(l.ex, x)).join(' · ')) + '</td><td class="num">' + metricText(p.m, l.ex, p.m.value) + '</td></tr>').join('');
      list += '<div class="exdetail"><div id="p-legend"></div><div class="chart" id="p-chart"></div><div class="tablebox" style="margin-top:10px"><table><thead><tr><th>Date</th><th>Sets</th><th>' + esc(l.s[0].m.label) + '</th></tr></thead><tbody>' + hist + '</tbody></table></div></div>';
    }
  });
  // Every exercise: folded away by default (it's long); opens when you tap a muscle above or pick an exercise.
  const exOpen = !!(ui.pexOpen || state.progressEx || pg !== 'all');
  const card3 = '<details class="card acc" id="p-exercises" data-acc="pex"' + (exOpen ? ' open' : '') + '><summary><span><b>All exercises</b><small>' + (pg !== 'all' ? esc(MUSCLE_LABEL[pg]) + ' · ' + pool.length + ' of ' + lifts.length : lifts.length + ' exercise' + (lifts.length > 1 ? 's' : '')) + ' · chart and every workout</small></span></summary>'
    + (pg !== 'all' ? '<p class="small" style="margin:10px 0 0">Showing ' + esc(MUSCLE_LABEL[pg]) + ' · <button type="button" class="linkbtn" data-pgrp="all">Show all</button></p>' : '')
    + '<p class="muted small" style="margin:10px 0 6px">Latest top set, and the change in strength since your first workout. Tap one for its chart and every workout.</p><div class="exlist">' + list + '</div></details>';
  // ---- Sessions per week ----
  const weeks = [];
  for (let w = 1; w <= tw; w++) {
    const fut = w > cw; const st = fut ? null : (w === cw ? thisW : (w === cw - 1 && lastW ? lastW : weekStats(w, look)));
    weeks.push({ label: String(w), value: st ? st.sessions : null, cur: w === cw, deload: isDeload(weekWindow(w)[0], G), tip: 'Week ' + w + (isDeload(weekWindow(w)[0], G) ? ' · deload' : '') });
  }
  const done = weeks.filter(w => w.value != null && !w.cur);
  const avgS = done.length ? avg(done.map(w => w.value)) : null;
  const card4 = '<div class="card"><div class="section-h"><h2>Workouts per week</h2></div><div class="chart" id="wk-chart"></div>'
    + '<p class="muted small" style="margin:6px 0 0">' + (avgS != null ? fmt1(avgS) + ' workouts a week on average across finished weeks.' : 'Your first week is in progress.') + (weeks.some(w => w.deload) ? ' D marks a deload week.' : '') + '</p></div>';
  const e1 = e1rmHtml();
  // Lifts, in three parts: this week at a glance; strength (how strong you're getting); volume (how much you train).
  root.innerHTML = card1
    + '<h3 class="pgroup">Strength</h3>' + card2 + (e1 ? proLocked('e1rm', e1) : '') + bestList
    + '<h3 class="pgroup">Volume</h3>' + setsCard + card4
    + '<h3 class="pgroup">Exercises</h3>' + card3;
  const sel = pool.find(l => l.ex.id === state.progressEx);
  if (sel) drawLiftChart(sel);
  barChart($('#wk-chart'), { bars: weeks, goal: goalN, height: 170, aria: 'Workouts logged in each week of the plan', fmt: v => v + ' workout' + (v === 1 ? '' : 's') });
}
function drawLiftChart(sel) {
  const pts = sel.s;
  const m0 = pts[0].m;
  const du = unitFor(sel.ex);
  const series = [];
  const twoSeries = m0.unit === 'kg' && TYPES[sel.ex.load] && TYPES[sel.ex.load].weighted;
  if (twoSeries) {
    series.push({ name: 'Estimated 1-rep max', cls: 's1', line: true, dots: true, endLabel: true, fmt: v => fmt1(v) + ' ' + du, points: pts.map(p => ({ x: p.date, y: fromKg(p.m.value, du) })) });
    series.push({ name: 'Top set weight', cls: 's2', line: true, dots: true, endLabel: true, fmt: v => fmt1(v) + ' ' + du, points: pts.map(p => ({ x: p.date, y: fromKg(p.m.top || 0, du) })) });
  } else {
    series.push({ name: m0.label, cls: 's1', line: true, dots: true, endLabel: true, fmt: v => metricText(m0, sel.ex, m0.unit === 'kg' ? toKg(v, du) : v), points: pts.map(p => ({ x: p.date, y: p.m.unit === 'kg' ? fromKg(p.m.value, du) : p.m.value })) });
  }
  $('#p-legend').innerHTML = series.length > 1 ? '<div class="legend">' + series.map(s => '<span><i class="key-line bg-' + s.cls + '"></i>' + esc(s.name) + '</span>').join('') + '</div>' : '<div class="legend"><span>' + esc(series[0].name) + '</span></div>';
  let x0 = pts[0].date, x1 = pts[pts.length - 1].date;
  if (x0 === x1) { x0 = addDays(x0, -3); x1 = addDays(x1, 3); }
  lineChart($('#p-chart'), { series: series, xMin: x0, xMax: x1, height: 220, aria: sel.ex.name + ': ' + series[0].name + ' by workout' });
}

// ---- 1.8.0 · Workouts from other apps (Health Connect) this week: one quiet line ----
const OUT_NAMES = { running: 'Run', walking: 'Walk', biking: 'Ride', cycling: 'Ride', bikingStationary: 'Bike', swimming: 'Swim', hiking: 'Hike', yoga: 'Yoga', elliptical: 'Elliptical', rowing: 'Row', highIntensityIntervalTraining: 'HIIT', dancing: 'Dance', pilates: 'Pilates' };
function outsideHtml(win) {
  if (typeof hcHas !== 'function' || !hcHas('workouts') || !win) return '';
  const D = hcData().out || {}, list = Object.keys(D).map(k => D[k]).filter(w => { const d = localDay(w.start); return d >= win[0] && d <= win[1]; }).sort((a, b) => a.start < b.start ? -1 : 1);
  if (!list.length) return '';
  const mins = list.reduce((a, w) => a + (w.mins || 0), 0);
  const names = list.map(w => (OUT_NAMES[w.type] || 'Workout') + ' ' + w.mins + ' min').join(' · ');
  return '<p class="small muted out-line" style="margin:8px 0 0">Also from other apps: ' + list.length + ' workout' + (list.length > 1 ? 's' : '') + ', ' + mins + ' min (' + esc(names) + ')</p>';
}
