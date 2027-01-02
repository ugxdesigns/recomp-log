// ---------- log ----------
function isDoneSet(s) { return !!(s && s.r != null && s.r > 0 && s.done !== false); }
// A set ticked with 0 reps is skipped: it finishes the slot but isn't logged and never counts toward progress.
function isSkipSet(s) { return !!(s && s.skip && !(s.r > 0)); }
function isResolved(s) { return isDoneSet(s) || isSkipSet(s); }
function needsWeight(ex) { return ex.load !== 'bw' && ex.load !== 'time' && ex.load !== 'cardio' && !noWeight(ex); }
function rowLabel(ex, i, n) {
  if (ex.kind === 'main') return i === 0 ? 'Top set' : 'Back-off';
  if ((ex.load === 'cardio' || ex.load === 'hiit') && n === 1) return 'Workout';
  return 'Set ' + (i + 1);
}
// Everything a card needs: units, history in this unit, what's logged, and the plan for every set.
function cardCtx(ex, deload) {
  refreshBodyKg();
  const unit = unitFor(ex), step = stepFor(ex), fine = fineStep(ex);
  const plated = plateLoaded(ex), barW = baseFor(ex);
  const hist0 = historyFor(ex.id, state.sessions, state.date, sessKey()).map(h => Object.assign({}, h, { sets: inUnit(ex, h.sets, unit, fine) }));
  const ramp = rampFor(ex, hist0);
  // Workouts done during a comeback ramp don't count as the new normal: progress picks up from before the break.
  const hist = ramp.marks ? hist0.map(h => ramp.marks[h.key] ? Object.assign({}, h, { light: true }) : h) : hist0;
  const sess = state.sessions[sessKey()];
  let raw = sess && sess.ex && sess.ex[ex.id] && sess.ex[ex.id].sets;
  if (raw && !sess.v && !raw.some(isDoneSet)) raw = null;
  const saved = raw ? inUnit(ex, raw, unit, fine) : [];
  const sessNow = state.sessions[sessKey()], bidNow = baseIdOf(ex.id);
  const lastH = hist.filter(h => h.key !== sessKey()).pop();
  const normalNow = !!(sessNow && (sessNow.normal || []).indexOf(bidNow) !== -1);
  const hurtLight = !deload && !!(lastH && lastH.hurt) && !normalNow && !(sessNow && sessNow.lightDay);
  const light = !deload && (lightIn(sessNow, ex.id) || hurtLight);
  const lastS = lastH && state.sessions[lastH.key];
  const pace = !deload && !light && !ramp.plan && !!lastS && !lastH.light && fadedIn(lastS).indexOf(bidNow) !== -1 && !(sessNow && (sessNow.normal || []).indexOf(bidNow) !== -1);
  const popts = { unit: unit, step: step, fine: fine, deload: deload, light: light, hurt: hurtLight, actual: saved, goal: G, date: state.date, layoff: layoffDays(), ramp: deload || light ? null : ramp.plan, pace: pace, fewer: pace ? 1 : 0 };
  let plan = (isAssist(ex) ? planAssist : planSession)(ex, hist, popts);
  // Health Connect: on a low-recovery day, or legs after a long run or ride yesterday, don't go up: keep last time's weights.
  const why = plan.tag === 'up' && !deload && !light && !pace && !ramp.plan && state.date === todayIso() ? holdReason(ex) : '';
  if (why) { plan = (isAssist(ex) ? planAssist : planSession)(ex, hist, Object.assign({}, popts, { pace: true, fewer: 0 })); if (plan.tag === 'hold') { plan.label = 'Hold today'; plan.text = why; } }
  if (pace && plan.tag === 'hold') { plan.label = 'Pace it'; plan.text = 'You ran low on energy late in your last ' + (lastH && dayName(state.sessions[lastH.key]) || 'workout') + ': same as last time, 1 set fewer.'; }
  const planned = Math.max(1, plannedSets(ex, deload) - (deload ? 0 : ramp.plan && !light ? ramp.plan.fewer : pace ? 1 : 0));
  const doneN = saved.filter(isDoneSet).length, skipN = saved.filter(isSkipSet).length;
  return { ex: ex, unit: unit, step: step, fine: fine, plated: plated, barW: barW, hist: hist, saved: saved, plan: plan, light: light, hurtLight: hurtLight, deload: deload, ramp: ramp.plan, pace: pace, n: plan.sets.length, planned: planned, doneN: doneN, skipN: skipN, complete: doneN + skipN >= planned };
}
function effW(c, i) { const a = c.saved[i]; if (a && a.w != null) return a.w; const s = c.plan.sets[i]; return s ? s.w : null; }
function activeRow(c) {
  const a = ui.active[c.ex.id];
  if (a != null && a < c.n) return a;
  for (let i = 0; i < c.n; i++) if (!isResolved(c.saved[i])) return i;
  return 0;
}
function plateChips(w, unit, barW, removable) {
  const p = platesPerSide(w, unit, barW);
  if (w == null) return '';
  if (!p) return '<span class="muted small">Below the ' + fmtKg(barW) + ' ' + unit + ' bar</span>';
  if (!p.plates.length) return '<span class="muted small">' + (barW ? 'Empty ' + fmtKg(barW) + ' ' + unit + ' bar' : 'No plates') + '</span>';
  const cls = x => 'plate ' + (unit === 'lb' ? 'plb' : 'p' + String(x).replace('.', '_'));
  const chips = p.plates.map(x => removable
    ? '<button type="button" class="' + cls(x) + ' big" data-rmplate="' + x + '" aria-label="Take off a pair of ' + x + 's">' + x + '<span aria-hidden="true">×</span></button>'
    : '<span class="' + cls(x) + '">' + x + '</span>').join('');
  return chips + (p.exact ? '' : '<span class="muted small">' + fmtKg(p.rem * 2) + ' ' + unit + ' won’t load evenly</span>');
}
const BAR_CHOICES = { lb: [[45, 'Standard 45'], [35, '35'], [25, '25'], [15, '15']], kg: [[20, 'Standard 20'], [15, '15'], [10, '10'], [7, '7']] };
function barLine(c) {
  const ex = c.ex, id = esc(ex.id), isBar = ex.load === 'barbell', smith = ex.load === 'machine' && /smith/i.test(ex.name || '');
  const what = isBar || smith ? 'Bar' : 'Sled';
  const cur = c.barW ? fmtKg(c.barW) + ' ' + c.unit : (isBar ? 'none' : 'plates only');
  let html = '<div class="pad-bar"><span>' + what + ': <b>' + cur + '</b></span><button type="button" class="linkbtn" data-barpick="' + id + '" aria-expanded="' + !!ui.barOpen[ex.id] + '"><u>' + (ui.barOpen[ex.id] ? 'Close' : 'Change') + '</u></button></div>';
  if (ui.barOpen[ex.id]) {
    const choices = isBar ? BAR_CHOICES[c.unit] : smith ? [[0, 'Plates only']].concat(c.unit === 'lb' ? [[15, '15'], [20, '20'], [25, '25']] : [[7, '7'], [10, '10'], [12, '12']]) : [[0, 'Plates only']];
    html += '<div class="bar-pick">' + choices.map(ch => '<button type="button" class="chipbtn' + (ch[0] === c.barW ? ' on' : '') + '" data-barset="' + ch[0] + '">' + ch[1] + (ch[0] ? ' ' + c.unit : '') + '</button>').join('')
      + '<label class="bar-other">Other<input class="in" data-barother="' + id + '" inputmode="decimal" placeholder="' + c.unit + '" aria-label="' + what + ' weight in ' + c.unit + '"></label></div>'
      + '<div class="muted small">' + (smith ? 'Smith machine bars are often counterbalanced. Check the label, or count plates only.' : isBar ? 'Most racks and benches use the standard bar. Smith machines, EZ bars and fixed barbells weigh less; check the label.' : 'Most people count plates only. If you count the sled, enter its weight.') + '</div>';
  }
  return html;
}
function padInner(c, active) {
  const w = effW(c, active);
  const open = !!ui.padOpen[c.ex.id];
  const tog = '<button type="button" class="linkbtn pad-toggle" data-padopen="' + esc(c.ex.id) + '" aria-expanded="' + open + '"><u>' + (open ? 'Hide plate calculator' : 'Plate calculator') + '</u></button>';
  if (!open) return barLine(c) + '<div class="pad-mini">' + tog + '</div>';
  return barLine(c) + '<div class="pad-mini">' + tog + '</div>' + '<div class="pad-head">Loading <b>' + (rowLabel(c.ex, active, c.n) + (c.ex.kind === 'main' && active > 0 ? ' ' + active : '')) + '</b>: <span class="num">' + (w != null ? fmtKg(w) + ' ' + c.unit : 'pick plates') + '</span>'
    + (w != null ? '<span class="muted small"> · per side</span>' : '') + '</div>'
    + '<div class="pad-on">' + (w != null ? plateChips(w, c.unit, c.barW, true) : '<span class="muted small">Start from the ' + (c.barW ? fmtKg(c.barW) + ' ' + c.unit + ' bar' : 'empty sled') + '.</span>') + '</div>'
    + '<div class="pad-add">' + PLATE_SET[c.unit].map(pv => '<button type="button" class="plate-btn ' + (c.unit === 'lb' ? 'plb' : 'p' + String(pv).replace('.', '_')) + '" data-addplate="' + pv + '" aria-label="Add a pair of ' + pv + 's">+' + pv + '</button>').join('') + '</div>';
}
function rowHtml(c, i, active) {
  const ex = c.ex, id = esc(ex.id), a = c.saved[i] || {}, sg = c.plan.sets[i];
  const done = isDoneSet(a), sk = isSkipSet(a);
  const label = rowLabel(ex, i, c.n);
  const ut = unitText(ex, c.unit);
  const wPh = sg.w != null ? fmtKg(sg.w) : (ex.load === 'cardio' ? 'km' : c.unit);
  const rPh = sg.r != null ? String(sg.r) : '';
  const ready = !done && !sk && (a.r != null || a.w != null);
  return '<div class="set-row' + (done ? ' done' : '') + (sk ? ' skipset' : '') + (ready ? ' ready' : '') + (c.plated && i === active ? ' active' : '') + '" data-row="' + i + '">'
    + '<div class="lab">' + label + '<small>' + (sk ? 'Skipped' : sg.lo + '–' + sg.hi + repSuffix(ex)) + '</small></div>'
    + (noWeight(ex) ? '<div class="wctl nw"><input type="hidden" data-f="w" data-i="' + i + '" value=""></div>' : '<div class="wctl">' + (c.plated ? '' : '<button type="button" class="step" data-act="dec" aria-label="' + label + ' lighter">−</button>')
    + '<input class="field w' + (sg.w != null ? '' : ' nosug') + '" id="w-' + id + '-' + i + '" data-f="w" data-i="' + i + '" type="text" inputmode="decimal" autocomplete="off" value="' + (a.w != null ? fmtKg(a.w) : '') + '" placeholder="' + wPh + '" aria-label="' + label + (ex.load === 'cardio' ? ' distance in km' : ' weight in ' + ut) + '">'
    + (c.plated ? '' : '<button type="button" class="step" data-act="inc" aria-label="' + label + ' heavier">+</button>') + '<span class="unit">' + ut + '</span></div>')
    + '<input class="field r" id="r-' + id + '-' + i + '" data-f="r" data-i="' + i + '" type="text" inputmode="numeric" autocomplete="off" value="' + (a.r != null ? a.r : '') + '" placeholder="' + rPh + '" aria-label="' + label + ' ' + repWord(ex).toLowerCase() + '">'
    + '<button type="button" class="done-btn" data-done="' + i + '" aria-pressed="' + (done || sk) + '" aria-label="' + (done ? 'Undo ' : sk ? 'Undo skipped ' : 'Log ') + label.toLowerCase() + '">' + (sk ? '–' : '✓') + '</button>'
    + (c.plated ? '<div class="plates" data-plates>' + (i === active && effW(c, i) != null ? '<span class="muted small">Per side</span>' + plateChips(effW(c, i), c.unit, c.barW, false) : '') + '</div>' : '')
    + '</div>';
}
// Warm-up sets for main lifts, shown until the first working set is logged. Tap one to tick it off (not saved).
function warmupHtml(c) {
  const ex = c.ex;
  if (ex.kind !== 'main' || c.doneN || c.deload) return '';
  const a0 = c.saved[0] || {}, top = a0.w != null ? a0.w : (c.plan.sets[0] && c.plan.sets[0].w);
  const wu = warmupSets(ex, top, c.unit, c.fine);
  if (!wu.length) return '';
  const key = sessKey() + ':' + ex.id; ui.warm = ui.warm || {}; const done = ui.warm[key] || {};
  return '<div class="warmup" role="group" aria-label="Warm-up sets"><span class="wu-h">Warm-up</span>'
    + wu.map((x, i) => '<button type="button" class="wu' + (done[i] ? ' on' : '') + '" data-wu="' + i + '" data-wukey="' + esc(key) + '" aria-pressed="' + !!done[i] + '" aria-label="Warm-up ' + (i + 1) + ': ' + esc(fmtKg(x.w)) + ' ' + esc(c.unit) + ' for ' + x.r + ' reps">' + esc(fmtKg(x.w)) + ' × ' + x.r + '</button>').join('')
    + '</div>';
}
// Everything that isn't needed set to set: later/skip, superset, equipment, units, bar and plates, history.
function moreHtml(ex, c, o) {
  const lightBtn = c.deload || ex.load === 'cardio' || c.complete || !(lightDay() || c.light || c.hurtLight) ? '' : '<button type="button" class="opt" data-light="1">' + (c.light ? 'Normal weights for this one' : 'Make this one light') + '</button>';
  const others = focusIds().filter(x => baseIdOf(x) !== o.bid && exState(x) === 'todo' && !pairedBase(baseIdOf(x)) && !noSs(R.ex[x]));
  const pairInPlan = !!ssPartnerIn(dayPlan(state.day), (dayPlan(state.day) || { ex: [] }).ex.find(x => x.id === o.bid));
  const row = (label, body, cls) => '<div class="opt-row"><span class="opt-l">' + label + '</span><div class="opt-b' + (cls ? ' ' + cls : '') + '">' + body + '</div></div>';
  const link = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  let h = '<div class="ex-more">';
  if (!c.complete && lightBtn) h += row('Today', lightBtn, 'split');
  if (o.spD) h += row('Superset', '<span class="muted small">With ' + esc(o.spD.name) + '</span>' + (pairInPlan ? '<span class="muted small"> (in your plan; change it in Plan)</span>' : '<button type="button" class="opt" data-unpair="1">Unpair</button>' + (todayPairs().some(p => p.indexOf(o.bid) !== -1) && (dayPlan(state.day).ex || []).some(x => x.id === baseIdOf(o.spD.id)) && (dayPlan(state.day).ex || []).some(x => x.id === o.bid) ? '<button type="button" class="opt" data-pairsave="1">Keep in plan</button>' : '')));
  else if (!c.complete && !noSs(ex) && others.length) h += row('Superset with', others.map(x => '<button type="button" class="opt" data-pair="' + esc(baseIdOf(x)) + '">' + link + '<span>' + esc(R.ex[x].name) + '</span></button>').join(''), 'list');
  if (ex.equip && ex.equip.length > 1) h += row('Using', '<span class="seg">' + ex.equip.map(l => '<button type="button" data-equip="' + l + '" aria-pressed="' + (l === ex.load) + '"' + (c.doneN && l !== ex.load ? ' disabled title="Sets are already logged with this equipment today"' : '') + '>' + esc(EQUIP_LABEL[l] || l) + '</button>').join('') + '</span>');
  if (ex.load !== 'cardio' && !noWeight(ex)) h += row('Units', '<span class="seg" role="group" aria-label="Unit for ' + esc(ex.name) + '">' + ['kg', 'lb'].map(u => '<button type="button" data-unit="' + u + '" aria-pressed="' + (u === c.unit) + '">' + u + '</button>').join('') + '</span>');
  if (c.plated) h += '<div class="opt-row"><span class="opt-l">Bar and plates</span><div class="pad" data-pad>' + padInner(c, activeRow(c)) + '</div></div>';
  if (c.hist.length) h += row('History', '<button type="button" class="opt" data-hist="' + esc(ex.id) + '">Past workouts and best</button>');
  return h + '</div>';
}
function cardHtml(ex, deload) {
  const c = cardCtx(ex, deload);
  const id = esc(ex.id);
  const expanded = ui.expanded[ex.id] != null ? ui.expanded[ex.id] : (ui.focus ? !c.complete : false);
  const active = activeRow(c);
  const sfx = repSuffix(ex);
  const rs = restFor(ex);
  const target = ex.load === 'hiit' ? ex.lo + '–' + ex.hi + ' rounds · ' + (ex.on || 30) + ' s on, ' + (ex.off || 60) + ' s off' : c.planned + ' × ' + ex.lo + '–' + ex.hi + sfx + (ex.each && ex.load !== 'barbell' && ex.load !== 'machine' && !isAssist(ex) ? ' each side' : '') + (ex.equip && ex.equip.length > 1 ? ' · ' + (EQUIP_LABEL[ex.load] || ex.load) : '') + (rs ? ' · rest ' + fmtClock(rs) : '');
  const bid = baseIdOf(ex.id);
  const skipped = skipIds().indexOf(bid) !== -1 && !c.complete;
  const later = !skipped && laterIds().indexOf(bid) !== -1 && !c.complete;
  const status = c.complete ? (c.doneN ? (newBestFor(ex) ? '<span class="ex-status ok pr">★ New best</span>' : '<span class="ex-status ok">✓ Done</span>') : '<span class="ex-status skip">Skipped</span>') : skipped ? '<span class="ex-status skip">Skipped</span>' : c.doneN ? '<span class="ex-status">' + c.doneN + '/' + c.planned + '</span>' : later ? '<span class="ex-status later">Later</span>' : '';
  const spB = pairedBase(bid), spD = spB ? R.ex[pickedId(spB)] || R.ex[spB] : null;
  const added = addedIds().indexOf(bid) !== -1;
  let html = '<article class="card ex' + (ex.kind === 'main' ? ' main' : '') + (spD ? ' ss' : '') + (c.complete ? ' complete' : '') + (skipped ? ' skipped' : '') + (expanded ? '' : ' folded') + '" data-card="' + id + '">'
    + '<div class="ex-head" data-toggle="' + id + '" role="button" tabindex="0" aria-expanded="' + expanded + '"><div>' + (spD ? '<span class="ss-tag">Superset with ' + esc(spD.name || 'partner') + '</span>' : '') + (added ? '<span class="ss-tag add-tag">Added today</span>' : '') + '<h3>' + esc(ex.name || 'Untitled exercise') + '</h3><span class="target">' + target + '</span></div>' + status + '</div>';
  if (!expanded) {
    const sum = c.saved.filter(isDoneSet).map(s => fmtSet(ex, s)).join(' · ');
    const p0 = !sum && !c.complete && c.plan && c.plan.sets && c.plan.sets[0];
    const planTxt = p0 && p0.r != null ? '<span class="plan-peek"><span class="chip ' + c.plan.tag + '">' + esc(c.plan.label) + '</span> ' + esc((p0.w != null ? fmtSet(ex, p0) : p0.r + repSuffix(ex)) + (p0.w != null && needsWeight(ex) && ex.load !== 'cardio' ? ' ' + c.unit : '')) + (c.plan.sets.length > 1 ? ' first' : '') + '</span>' : '';
    const sumTxt = (sum ? esc(sum) + (needsWeight(ex) && ex.load !== 'cardio' ? ' ' + c.unit : '') : planTxt) + (c.skipN ? (sum ? ' · ' : '') + c.skipN + ' set' + (c.skipN > 1 ? 's' : '') + ' skipped' : '');
    return html + '<div class="ex-sum num">' + (skipped ? (sumTxt ? sumTxt + ' · ' : '') + 'Skipped today. Tap to bring it back.' : sumTxt) + '</div></article>';
  }
  const more = !!ui.more[ex.id];
  const last = c.hist[c.hist.length - 1], ref = c.plan.ref || last;
  const lastTxt = ref ? (last && ref.key === last.key ? 'Last' : 'Based on') + ' ' + fmtDate(ref.date) + ': ' + ref.sets.map(s => fmtSet(ex, s)).join(' · ') + (needsWeight(ex) && ex.load !== 'cardio' ? ' ' + c.unit : '') : '';
  let rows = '';
  for (let i = 0; i < c.n; i++) rows += rowHtml(c, i, active);
  // Only notes that change what you type stay on the card; the rest lives under Options.
  const footNote = ex.load === 'kb' ? (ex.each ? 'One kettlebell, reps per side' : 'Weight of the kettlebell') : ex.note ? esc(ex.note) : ex.load === 'db' ? (oneDb(ex) ? 'One dumbbell' + (ex.each ? ', reps per side' : '') : 'Weight per dumbbell' + (ex.each ? ', reps per side' : '')) : (ex.load === 'bw' || ex.load === 'time') ? 'Weight = added load (0 = bodyweight)' : isAssist(ex) ? 'Weight = assistance (less is harder)' : '';
  html += '<div class="sug"><span class="chip ' + c.plan.tag + '">' + esc(c.plan.label) + '</span><span>' + esc(c.plan.text) + '</span></div>'
    + howToRow(ex, c, lastTxt)
    + warmupHtml(c)
    + zoneLineHtml(ex)
    + (ex.load === 'hiit' && !c.complete ? '<div class="iv-start"><button type="button" class="btn" data-ivstart="' + id + '"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>Start intervals</button><span class="muted small">Or log your rounds below</span></div>' : '')
    + '<div class="sets"><div class="set-head"><span>' + (ex.load === 'cardio' ? '' : 'Set') + '</span><span>' + (ex.load === 'cardio' ? 'Distance' : noWeight(ex) ? '' : 'Weight' + (needsWeight(ex) ? ' (' + c.unit + ')' : '')) + '</span><span>' + repWord(ex) + '</span><span></span></div>' + rows + '</div>'
    + (footNote ? '<div class="foot-note">' + footNote + '</div>' : '')
    + hrLineHtml(ex, c)
    + '<div class="ex-foot ex-foot2">'
    + (c.complete ? '<span></span>' : skipped ? '<button type="button" class="btn ghost later-btn now" data-unskip="1">Bring back</button>' : later ? '<span class="foot-btns"><button type="button" class="btn ghost later-btn now" data-now="1">Do now</button><button type="button" class="btn ghost later-btn" data-skip="1">Skip</button></span>'
      : '<span class="foot-btns"><button type="button" class="btn ghost later-btn" data-later="1">Do later</button><button type="button" class="btn ghost later-btn" data-skip="1">Skip</button></span>')
    + '<button type="button" class="btn ghost more-btn" data-more="' + id + '" aria-expanded="' + more + '"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>' + (more ? 'Close' : 'Options') + '</button>'
    + '</div>'
    + (more ? moreHtml(ex, c, { skipped: skipped, later: later, bid: bid, spD: spD }) : '')
    + '</article>';
  return html;
}
// Update suggestions, ticks, plates and the plate pad in place, so typing never loses focus.
function refreshCard(exId) {
  const card = document.querySelector('[data-card="' + CSS.escape(exId) + '"]'); if (!card) return null;
  const ex = R.ex[exId]; const c = cardCtx(ex, isDeload(state.date, G));
  const active = activeRow(c);
  card.querySelectorAll('.set-row').forEach(row => {
    const i = +row.dataset.row; const sg = c.plan.sets[i]; if (!sg) return;
    const wIn = row.querySelector('[data-f="w"]'), rIn = row.querySelector('[data-f="r"]');
    wIn.placeholder = sg.w != null ? fmtKg(sg.w) : (ex.load === 'cardio' ? 'km' : c.unit);
    wIn.classList.toggle('nosug', sg.w == null);
    rIn.placeholder = sg.r != null ? String(sg.r) : '';
    const done = isDoneSet(c.saved[i]), sk = isSkipSet(c.saved[i]);
    row.classList.toggle('done', done); row.classList.toggle('skipset', sk);
    row.classList.toggle('ready', !done && !sk && !!(wIn.value || rIn.value));
    const lab = row.querySelector('.lab small'); if (lab) lab.textContent = sk ? 'Skipped' : sg.lo + '–' + sg.hi + repSuffix(ex);
    row.classList.toggle('active', c.plated && i === active);
    const db2 = row.querySelector('[data-done]'); db2.setAttribute('aria-pressed', String(done || sk)); db2.textContent = sk ? '–' : '✓'; db2.setAttribute('aria-label', (done ? 'Undo ' : sk ? 'Undo skipped ' : 'Log ') + rowLabel(ex, i, c.n).toLowerCase());
    const pl = row.querySelector('[data-plates]');
    if (pl) pl.innerHTML = i === active && effW(c, i) != null ? '<span class="muted small">Per side</span>' + plateChips(effW(c, i), c.unit, c.barW, false) : '';
  });
  const pad = card.querySelector('[data-pad]'); if (pad) pad.innerHTML = padInner(c, active);
  card.querySelectorAll('[data-equip]').forEach(b => { const lock = !!c.doneN && b.dataset.equip !== ex.load; b.disabled = lock; if (lock) b.title = 'Sets are already logged with this equipment today'; else b.removeAttribute('title'); });
  const sug = card.querySelector('.sug');
  if (sug) { const ch = sug.querySelector('.chip'); ch.className = 'chip ' + c.plan.tag; ch.textContent = c.plan.label; sug.lastElementChild.textContent = c.plan.text; }
  const st = card.querySelector('.ex-status');
  const stHtml = c.complete ? (c.doneN ? '✓ Done' : 'Skipped') : c.doneN ? c.doneN + '/' + c.planned : '';
  if (st) { st.textContent = stHtml; st.classList.toggle('ok', c.complete && !!c.doneN); st.classList.toggle('skip', c.complete && !c.doneN); }
  else if (stHtml) card.querySelector('.ex-head').insertAdjacentHTML('beforeend', '<span class="ex-status' + (c.complete ? ' ok' : '') + '">' + stHtml + '</span>');
  renderDayProgress();
  return c;
}
function renderDayChips() {
  const days = $('#day-buttons');
  const nd = R.days.length, cols = nd <= 5 ? nd : Math.ceil(nd / 2);
  days.style.gridTemplateColumns = 'repeat(' + Math.max(1, cols) + ', 1fr)';
  // Times each day was trained this week (training weeks run Sunday to Saturday).
  const ws = cycleStart(state.date, G.start), we = cycleEnd(state.date, G.start), times = {};
  Object.keys(state.sessions).forEach(k => { const s = state.sessions[k]; if (s && s.day && s.date >= ws && s.date <= we && hasLogged(s)) times[s.day] = (times[s.day] || 0) + 1; });
  const nextUp = pickDay(state.sessions, state.date, R.days, G.start);
  days.innerHTML = R.days.map((d, i) => { const t = times[d.key] || 0; const n = (d.ex || []).length; return '<button type="button" data-day="' + esc(d.key) + '" aria-pressed="' + (d.key === state.day) + '"' + (t ? ' class="did"' : '') + '><b>' + esc(d.name || 'Day ' + (i + 1)) + '</b><small class="d-meta">' + esc((d.focus ? d.focus + ' · ' : '') + n + ' exercise' + (n === 1 ? '' : 's')) + '</small><span>' + (t ? '✓ ' + (t === 1 ? 'Done' : t === 2 ? 'Twice' : t + '×') + ' this week' : d.key === nextUp ? 'Up next' : 'Not yet') + '</span></button>'; }).join('');
  return times;
}
// Workouts a week to aim for: one per day in the routine.
function weeklyGoal() { return Math.max(1, R.days.length); }
// ---- Energy through the workout: start, middle, end; and what ran out first ----
const ENERGY = [['fresh', 'Fresh'], ['ok', 'OK'], ['tired', 'Tired'], ['empty', 'Empty']];
const ELVL = { fresh: 0, ok: 1, tired: 2, empty: 3 };
const RANOUT = [['arms', 'Arms & shoulders', ['arms', 'shoulders', 'chest']], ['legs', 'Legs', ['quads', 'hams', 'calves']], ['back', 'Back & grip', ['back']], ['core', 'Core', ['core']], ['breath', 'Breath', []], ['none', 'Nothing in particular', []]];
function dayName(sess) { const d = sess && R.days.find(x => x.key === sess.day); return d ? d.name : ''; }
// Faded: at least two steps lower by the end than at the start (e.g. Fresh → Tired), or Empty by the end.
function fadeOf(sess) {
  const e = sess && sess.energy; if (!e || e.s == null) return false;
  const late = e.e != null ? e.e : e.m; if (late == null) return false;
  // Ending tired is normal after a good workout. Only running empty after a fresh or OK start means pacing.
  return ELVL[late] === 3 && ELVL[e.s] <= 1;
}
// Which exercises of that workout to pace next time: the last third in the order you did them, plus anything
// in the second half that works what ran out first. Base ids.
function fadedIn(sess) {
  if (!fadeOf(sess) || !sess.ex) return [];
  const ids = Object.keys(sess.ex).filter(id => loggedSets(sess.ex[id].sets).length && R.ex[id] && R.ex[id].load !== 'cardio' && R.ex[id].load !== 'hiit');
  if (ids.length < 2) return [];
  const n = ids.length, out = ids.slice(n - Math.ceil(n / 3));
  const part = RANOUT.find(r => r[0] === sess.ranOut), groups = part ? part[2] : [];
  if (groups.length) ids.slice(Math.floor(n / 2)).forEach(id => { if (groups.indexOf(muscleOf(R.ex[id])) !== -1 && out.indexOf(id) === -1) out.push(id); });
  const seen = {}; return out.map(baseIdOf).filter(b => (seen[b] ? false : (seen[b] = 1)));
}
function energyHtml(s) {
  const e = s.energy || {}, anyLow = ['s', 'm', 'e'].some(k => ELVL[e[k]] >= 2);
  const row = (k, lbl) => '<div class="en-row"><span class="small">' + lbl + '</span><div class="seg en-seg" role="group" aria-label="Energy at the ' + lbl.toLowerCase() + '">' + ENERGY.map(o => '<button type="button" data-en="' + k + ':' + o[0] + '" aria-pressed="' + (e[k] === o[0]) + '">' + o[1] + '</button>').join('') + '</div></div>';
  const fd = fadedIn(s).map(b => { const id = Object.keys(s.ex).find(x => baseIdOf(x) === b); return R.ex[id] ? R.ex[id].name : null; }).filter(Boolean);
  return '<div class="energy"><span class="small"><b>Energy through the workout</b></span>' + row('s', 'Start') + row('m', 'Middle') + row('e', 'End')
    + (anyLow ? '<div class="ranout"><span class="small">What ran out first?</span><div class="hurt-chips">' + RANOUT.map(r => '<button type="button" data-ranout="' + r[0] + '" aria-pressed="' + (s.ranOut === r[0]) + '">' + r[1] + '</button>').join('') + '</div></div>' : '')
    + (fd.length ? '<p class="muted small rate-next">You faded toward the end. Next time: ' + esc(fd.join(', ')) + ' keep the same weights with 1 set fewer, so the whole workout stays strong.</p>'
      : e.s && e.e && !fadeOf(s) ? '<p class="muted small rate-next">Steady the whole way. Next time follows your rating above.</p>' : '')
    + '</div>';
}
const RATES = [['easy', 'Easy', 'Had plenty left'], ['solid', 'Solid', 'Worked hard, felt right'], ['hard', 'Hard', 'Tough, form held'], ['toomuch', 'Too much', 'Wiped out or form slipped']];
const RATE_NEXT = {
  easy: 'Next time pushes a little harder: an extra rep, or an earlier jump on the main lift.',
  solid: 'Next time follows the normal plan.',
  hard: 'Next time: normal rep targets, but no big jumps.',
  toomuch: 'Next time: same weights and reps, no need to beat them. If it keeps happening, the log will suggest a light day.',
};
function renderRate() {
  const host = $('#log-rate'); if (!host) return;
  const s = state.sessions[sessKey()];
  if (!s || !hasLogged(s)) { host.innerHTML = ''; return; }
  const hurt = s.hurt || [], seen = {};
  const done = Object.keys(s.ex).filter(id => loggedSets(s.ex[id] && s.ex[id].sets).length && R.ex[id])
    .filter(id => { const b = baseIdOf(id); if (seen[b]) return false; seen[b] = 1; return true; });
  host.innerHTML = '<section class="card rate" aria-labelledby="rate-h"><h3 id="rate-h">How was today?</h3>'
    + '<div class="rate-opts" role="group" aria-label="How the workout felt">' + RATES.map(r => '<button type="button" data-rate="' + r[0] + '" aria-pressed="' + (s.rating === r[0]) + '"><b>' + r[1] + '</b><small>' + r[2] + '</small></button>').join('') + '</div>'
    + '<p class="muted small rate-next">' + (s.rating ? RATE_NEXT[s.rating] : 'One tap when you finish. It tunes your next suggestions.') + '</p>'
    + energyHtml(s)
    + (done.length ? '<div class="hurt"><span class="small">Anything hurt?</span><div class="hurt-chips">' + done.map(id => { const b = baseIdOf(id); return '<button type="button" data-hurt="' + esc(b) + '" aria-pressed="' + (hurt.indexOf(b) !== -1) + '">' + esc(R.ex[id].name) + '</button>'; }).join('') + '</div>'
      + (hurt.length ? '<p class="muted small rate-next">Next time ' + (hurt.length > 1 ? 'those start' : 'it starts') + ' about 15% lighter. If it feels fine on the day, tap “Normal weights for this one”.</p>' : '') + '</div>' : '')
    + '</section>';
}
function bindRate() {
  document.addEventListener('click', e => {
    const w = e.target.closest('[data-why]'); if (!w || state.readonly) return;
    if (w.dataset.why === 'skip') ui.whySkip = true; else updateSession(sess => { sess.backWhy = w.dataset.why; });
    renderLog(true);
  });
  $('#log-rate').addEventListener('click', e => {
    if (state.readonly) return;
    const r = e.target.closest('[data-rate]'), h = e.target.closest('[data-hurt]'), en = e.target.closest('[data-en]'), ro = e.target.closest('[data-ranout]');
    if (en) { const [k, v] = en.dataset.en.split(':'); updateSession(sess => { const x = Object.assign({}, sess.energy || {}); if (x[k] === v) delete x[k]; else x[k] = v; sess.energy = x; if (!['s', 'm', 'e'].some(j => ELVL[x[j]] >= 2)) delete sess.ranOut; }); }
    else if (ro) updateSession(sess => { if (sess.ranOut === ro.dataset.ranout) delete sess.ranOut; else sess.ranOut = ro.dataset.ranout; });
    else if (r) updateSession(sess => { if (sess.rating === r.dataset.rate) delete sess.rating; else sess.rating = r.dataset.rate; });
    else if (h) updateSession(sess => { const l = sess.hurt || [], b = h.dataset.hurt; sess.hurt = l.indexOf(b) === -1 ? l.concat([b]) : l.filter(x => x !== b); if (!sess.hurt.length) delete sess.hurt; });
    else return;
    renderRate();
  });
}
function renderDayProgress() {
  const dp = dayPlan(state.day); if (!dp) return;
  const deload = isDeload(state.date, G);
  const sess = state.sessions[sessKey()];
  const setsOf = ex => (sess && sess.ex && sess.ex[ex.id] && sess.ex[ex.id].sets) || [];
  const isDone = ex => { const s = setsOf(ex); return s.filter(isDoneSet).length > 0 && s.filter(isResolved).length >= cardCtx(ex, deload).planned; };
  const allSkipped = ex => { const s = setsOf(ex); return !s.some(isDoneSet) && s.filter(isSkipSet).length >= cardCtx(ex, deload).planned; };
  const all = orderedIds(dp).map(id => R.ex[id]);
  const skipped = all.filter(ex => (skipIds().indexOf(baseIdOf(ex.id)) !== -1 && !isDone(ex)) || allSkipped(ex)).length;
  const n = all.filter(isDone).length;
  renderRate();
  const times = renderDayChips();
  const nDone = Object.keys(times).reduce((a, k) => a + times[k], 0);
  renderToday({ n: n, total: all.length - skipped, nDone: nDone, any: !!(sess && hasLogged(sess)) });
  $('#day-progress').textContent = all.length ? all.length + ' exercises' + (n ? ' · ' + n + ' done' : '') + (skipped ? ' · ' + skipped + ' skipped' : '') : '';
}
function renderLog(force) {
  if (!R.days.length) {
    $('#day-buttons').innerHTML = ''; $('#day-title').textContent = 'No days yet'; $('#day-progress').textContent = ''; $('#log-banners').innerHTML = ''; $('#log-cards').innerHTML = '';
    $('#log-empty').innerHTML = '<div class="card empty">Your routine has no days yet. <button type="button" class="btn" data-go="plan" style="margin-left:6px">Build it on the Plan tab</button></div>';
    return;
  }
  if (!R.days.some(d => d.key === state.day)) state.day = pickDay(state.sessions, state.date, R.days, G.start);
  const sig = JSON.stringify([state.day, state.date, state.sessions, settings(), R.days, ui.expanded]);
  if (!force && sig === logSig) return;
  logSig = sig; logStale = false;
  const activeId = document.activeElement && document.activeElement.id;
  const dp = dayPlan(state.day);
  $('#day-title').textContent = (dp.name || 'Day') + (dp.focus ? ' · ' + dp.focus : '');
  if ($('#log-date').value !== state.date) $('#log-date').value = state.date;
  const wk = weekOf(state.date, G.start); const deload = isDeload(state.date, G); const tw = totalWeeks(G);
  const banners = [];
  if (deload) banners.push('<div class="banner warn"><b>Deload week (week ' + wk + ').</b> Fewer sets, about 10% lighter, stop 3–4 reps short of failure. The suggestions already account for it.</div>');
  else if (wk === 0) banners.push('<div class="banner">This date is before week 1, which starts ' + fmtDate(G.start, true) + '.</div>');
  else if (wk > tw) banners.push('<div class="banner">This date is past your target date (' + fmtDate(G.end) + '). Keep logging; the progression rules still apply.</div>');
  if (dp.note) banners.push('<div class="banner">' + esc(dp.note) + '</div>');
  if (G.direction !== 'maintain' && state.date === todayIso()) {
    const ws = weighIns(state.body), lw = ws[ws.length - 1], ago = lw ? daysBetween(lw.date, state.date) : null;
    // A week without a weigh-in: the weigh-in card below says so (no separate banner).
  }
  // The rename, said once to people who used the app before it (new sign-ups never see it).
  if (!renameSeen()) banners.unshift('<div class="banner light-on" role="status"><div><b>Recomp Log is now Fortilean.</b> Same app, same workouts and data.</div><button type="button" class="btn ghost" data-rename-ok>Got it</button></div>');
  if (!deload && (dp.ex || []).length) { const cbh = comebackBannerHtml(); if (cbh) banners.push(cbh); }
  if (!deload && (dp.ex || []).length) {
    const ld = lightDay(), sess = state.sessions[sessKey()], nNormal = ld ? ((sess && sess.normal) || []).filter(id => (dp.ex || []).some(e => e.id === id)).length : 0;
    banners.push(ld
      ? '<div class="banner light-on" role="status"><div><b>Light day.</b> About 15% lighter, bottom of the range, nothing near failure.' + (nNormal ? ' ' + nNormal + ' exercise' + (nNormal > 1 ? 's' : '') + ' at normal weights.' : ' Any exercise that feels fine can stay at normal weights.') + '</div><button type="button" class="btn ghost" data-lightday="0">Turn off</button></div>'
      : fatigueFlag(state.sessions, state.date) && !hasLogged(sess) && !(state.date === todayIso() && hcOn() && recToday() && recToday().level !== 'good')
        ? '<div class="lightbar tired"><span>Your last few workouts felt like a lot. A light day today would help you recover.</span><button type="button" class="btn" data-lightday="1">Make it a light day</button></div>'
        : (() => { const rc = state.date === todayIso() && typeof recToday === 'function' && hcOn() ? recToday() : null;
            // With a recovery check, the light-day offer lives in its card above (one card, not two).
            if (rc) return '';
            return '<div class="lightbar"><span>Tired, sore, or a joint acting up?</span><button type="button" class="btn ghost" data-lightday="1">Make it a light day</button></div>'; })());
  }
  $('#log-banners').innerHTML = banners.filter(Boolean).join('');
  $('#log-cards').innerHTML = warmRowHtml() + orderedIds(dp).map(id => cardHtml(R.ex[id], deload)).join('');
  $('#log-empty').innerHTML = (dp.ex || []).length ? '' : '<div class="card empty">' + esc(dp.name || 'This day') + ' has no exercises yet. <button type="button" class="btn" data-go="plan" style="margin-left:6px">Add some on the Plan tab</button></div>';
  renderDayProgress();
  applyFocus();
  if (activeId) { const el = document.getElementById(activeId); if (el && $('#log-cards').contains(el)) el.focus(); }
}
function bindLightDay() {
  $('#qw-card').addEventListener('click', e => {
    const b = e.target.closest('[data-lightday]'); if (!b || state.readonly) return;
    updateSession(sess => { sess.lightDay = b.dataset.lightday === '1'; if (!sess.lightDay) delete sess.normal; });
    renderLog(true); retarget();
  });
  $('#log-banners').addEventListener('click', e => {
    if (e.target.closest('[data-rename-ok]')) { renameDone(); renderLog(true); return; }
    if (e.target.closest('[data-go="body"]')) { const q = $('#qw-in'); if (q && state.view === 'log') { q.scrollIntoView({ block: 'center' }); q.focus(); } else go('body'); return; }
    const b = e.target.closest('[data-lightday]'); if (!b || state.readonly) return;
    const on = b.dataset.lightday === '1';
    updateSession(sess => { sess.lightDay = on; if (!on) delete sess.normal; });
    renderLog(true); retarget();
  });
}
function commitCard(exId) {
  if (state.readonly) return;
  const card = document.querySelector('[data-card="' + CSS.escape(exId) + '"]'); if (!card) return;
  const ex = R.ex[exId]; const unit = unitFor(ex);
  const sets = Array.from(card.querySelectorAll('.set-row')).map(row => {
    const w = parseNum(row.querySelector('[data-f="w"]').value);
    const rv = parseInt(row.querySelector('[data-f="r"]').value, 10);
    const r = isNaN(rv) ? null : Math.max(0, rv);
    const out = { w: w, r: r, u: unit, done: row.classList.contains('done') && r != null && r > 0 };
    if (row.classList.contains('skipset') && r === 0) out.skip = true;
    return out;
  });
  const hl = cardCtx(ex, isDeload(state.date, G)).hurtLight, bid = baseIdOf(exId);
  updateSession(sess => {
    if (sets.every(s => s.w == null && s.r == null)) delete sess.ex[exId]; else sess.ex[exId] = Object.assign({}, sess.ex[exId], { sets: sets });
    if (hl && (sess.light || []).indexOf(bid) === -1) sess.light = (sess.light || []).concat([bid]);
  });
}
function updateSession(fn) {
  const key = sessKey();
  const sess = state.sessions[key] ? clone(state.sessions[key]) : { date: state.date, day: state.day, ex: {} };
  const wasRated = !!sess.rating;
  sess.date = state.date; sess.day = state.day; sess.ex = sess.ex || {};
  fn(sess);
  // When the workout started and finished (for Health Connect): start at Start or the first set, end at the last change before rating.
  const now = new Date().toISOString();
  if (hasLogged(sess)) { if (!sess.startAt) sess.startAt = now; if (!wasRated) sess.endAt = now; }
  sess.week = weekOf(state.date, G.start); sess.deload = isDeload(state.date, G); sess.updatedAt = new Date().toISOString(); sess.v = 5;
  state.sessions = Object.assign({}, state.sessions); state.sessions[key] = sess;
  logSig = JSON.stringify([state.day, state.date, state.sessions, settings(), R.days, ui.expanded]);
  save(sessPath(key), sess);
  if (sess.rating && !wasRated && typeof hcSaveWorkout === 'function') hcSaveWorkout(key, sess);
}
function laterIds() { const s = state.sessions[sessKey()]; return (s && s.later) || []; }
function skipIds() { const s = state.sessions[sessKey()]; return (s && s.skip) || []; }
const RENAME_KEY = 'recomp-renamed-fortilean';
function renameSeen() { try { return localStorage.getItem(RENAME_KEY) === '1'; } catch (e) { return true; } }
function renameDone() { try { localStorage.setItem(RENAME_KEY, '1'); } catch (e) {} }
function lightDay() { const s = state.sessions[sessKey()]; return !!(s && s.lightDay); }
// Days since any training before today (a real layoff, not just a day that comes round less often).
function layoffDays() {
  const key = sessKey(); let lastD = null;
  Object.keys(state.sessions).forEach(k => { const s = state.sessions[k]; if (k === key || !s || !s.date || s.date >= state.date || !hasLogged(s)) return; if (!lastD || s.date > lastD) lastD = s.date; });
  return lastD ? daysBetween(lastD, state.date) : 0;
}
// ---- Coming back after a break (10+ days without training) ----
// The most recent break of 10+ days that still has an easing-in period running (today can be its first day).
const WHY = [['busy', 'Holiday or busy'], ['sick', 'Was sick'], ['injury', 'Injury']];
function comebackInfo() {
  if (cbMemo.sig === cbSig()) return cbMemo.v;
  const key = sessKey(), dates = {};
  Object.keys(state.sessions).forEach(k => { const s = state.sessions[k]; if (!s || !s.date || k === key || s.date > state.date || !hasLogged(s)) return; dates[s.date] = 1; });
  const ds = Object.keys(dates).sort(); if (ds[ds.length - 1] !== state.date) ds.push(state.date);
  let v = null;
  for (let i = ds.length - 1; i > 0; i--) {
    if (daysBetween(ds[i], state.date) > 35) break;
    const gap = daysBetween(ds[i - 1], ds[i]);
    if (gap < 10) continue;
    const days = gap < 21 ? 14 : gap < 42 ? 21 : 28;
    if (daysBetween(ds[i], state.date) >= days) break;
    const first = Object.keys(state.sessions).map(k => state.sessions[k]).find(x => x && x.date === ds[i] && x.backWhy);
    v = { from: ds[i], gap: gap, days: days, why: first ? first.backWhy : null };
    break;
  }
  cbMemo.sig = cbSig(); cbMemo.v = v; return v;
}
const cbMemo = { sig: '', v: null };
function cbSig() { let n = 0, w = ''; Object.keys(state.sessions).forEach(k => { const s = state.sessions[k]; if (s && hasLogged(s)) n++; if (s && s.backWhy) w += s.date + s.backWhy; }); return state.date + '|' + sessKey() + '|' + n + '|' + w; }
// Stages: [share of the weight, sets fewer]. Was sick or injured: the first stage twice.
function rampStages(cb) {
  const st = cb.gap < 21 ? [[0.9, 0], [0.95, 0]] : cb.gap < 42 ? [[0.8, 1], [0.9, 0], [0.95, 0]] : [[0.8, 1], [0.85, 1], [0.9, 0], [0.95, 0]];
  return cb.why === 'sick' || cb.why === 'injury' ? [st[0]].concat(st) : st;
}
// For one exercise: which stage it's on (each time you do it counts one), and which past workouts were ramp workouts.
function rampFor(ex, hist) {
  const cb = comebackInfo(); if (!cb || ex.load === 'cardio' || ex.load === 'hiit') return { plan: null, marks: null };
  const since = hist.filter(h => h.date >= cb.from && h.key !== sessKey());
  if (!hist.some(h => h.date < cb.from)) return { plan: null, marks: null };   // nothing from before the break to ease back to
  const st = rampStages(cb), k = since.length, marks = {};
  since.slice(0, st.length).forEach(h => { marks[h.key] = 1; });
  if (k >= st.length) return { plan: null, marks: marks };
  const f = st[k][0], fewer = st[k][1], pct = Math.round((1 - f) * 100);
  const text = 'Back after ' + cb.gap + ' days off: workout ' + (k + 1) + ' of ' + st.length + ' easing in, about ' + pct + '% lighter' + (fewer ? ' and 1 set fewer' : '') + '. Back to normal after ' + (st.length - k === 1 ? 'this one' : st.length - k - 1 + ' more') + '.';
  return { plan: { f: f, fewer: fewer, stage: k, of: st.length, text: text }, marks: marks };
}
function comebackBannerHtml() {
  const cb = comebackInfo(); if (!cb || state.readonly) return '';
  const st = rampStages(cb), dp = dayPlan(state.day);
  // Where today's exercises are on the ramp (shown only while at least one still eases in).
  const stages = dp ? orderedIds(dp).map(id => R.ex[id] && cardCtx(R.ex[id], isDeload(state.date, G)).ramp).filter(Boolean) : [];
  if (!stages.length && cb.why !== null) return '';
  const k = stages.length ? Math.min.apply(null, stages.map(p => p.stage)) : st.length;
  const pct = k < st.length ? Math.round((1 - st[k][0]) * 100) : 0;
  const ask = !cb.why && cb.from === state.date && !ui.whySkip;
  const now = k < st.length ? 'Today about ' + pct + '% lighter' + (st[k][1] ? ', 1 set fewer' : '') + ', reps at the bottom of the range.' : 'You’re back to your normal plan.';
  const why = cb.why === 'sick' ? ' Was sick: one extra easy workout to start.' : cb.why === 'injury' ? ' Injury: one extra easy workout, and use Options → Light on anything that still bothers it. Stop if it hurts.' : '';
  return '<div class="banner back-on" role="status"><div><b>Welcome back.</b> ' + cb.gap + ' days since your last workout, so the next ' + st.length + ' workouts for each day ease you back in (lighter, then normal). ' + now + why + '</div>'
    + (ask ? '<div class="why"><span class="small">Why the break? Optional</span><div class="hurt-chips">' + WHY.map(w => '<button type="button" data-why="' + w[0] + '">' + w[1] + '</button>').join('') + '<button type="button" class="linklike" data-why="skip">Skip</button></div></div>' : '')
    + '</div>';
}
const EQUIP_LABEL = { barbell: 'Barbell', db: 'Dumbbell', machine: 'Machine', cable: 'Cable' };
// The exercise shown in a slot today: the equipment picked for this session, else the planned one.
function pickedId(baseId) {
  const s = state.sessions[sessKey()]; const p = s && s.pick && s.pick[baseId];
  const vid = p ? variantId(baseId, p) : null;
  return vid && R.ex[vid] ? vid : baseId;
}
// Today's order: the plan's order, then anything put off for later, then anything skipped.
function addedIds() { const s = state.sessions[sessKey()]; return ((s && s.add) || []).filter(id => R.ex[id]); }
// Supersets made on the day: [[a, b], …] (base ids), on top of the ones saved in the plan.
function todayPairs() { const s = state.sessions[sessKey()]; return (s && s.pairs) || []; }
function pairedBase(bid) {
  const p = todayPairs().find(x => x.indexOf(bid) !== -1); if (p) return p[0] === bid ? p[1] : p[0];
  const d = dayPlan(state.day), me = d && (d.ex || []).find(x => x.id === bid), q = ssPartnerIn(d, me);
  return q ? q.id : null;
}
function orderedIds(dp, opts) {
  const ids = (dp.ex || []).map(e => e.id).filter(id => R.ex[id]).concat(addedIds().filter(id => !(dp.ex || []).some(e => e.id === id)));
  const skip = skipIds().filter(id => ids.indexOf(id) !== -1);
  const later = laterIds().filter(id => ids.indexOf(id) !== -1 && skip.indexOf(id) === -1);
  const order = ids.filter(id => later.indexOf(id) === -1 && skip.indexOf(id) === -1).concat(later).concat(opts && opts.noSkipped ? [] : skip);
  return order.map(pickedId);
}
function setBar(ex, v) {
  updateSettings(st => { st.bar = st.bar || {}; st.bar[stepKey(ex, unitFor(ex))] = v; });
  ui.barOpen[ex.id] = false; renderLog(true);
}
function setActive(exId, i) { ui.active[exId] = i; refreshCard(exId); }
function scrollToNext(exId) {
  if (ui.focus) {
    // Resting: stay on the finished exercise until the rest ends (or is skipped), then move on.
    advanceFocus(exId, true); return;
  }
  const cards = Array.from(document.querySelectorAll('#log-cards [data-card]'));
  const idx = cards.findIndex(c => c.dataset.card === exId);
  const next = cards.slice(idx + 1).find(c => !c.classList.contains('complete') && !c.classList.contains('skipped'));
  if (next) next.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
  else { const rt = $('#log-rate .rate'); if (rt) rt.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' }); }
}
function flash(row, msg) {
  let n = row.querySelector('.row-msg');
  if (!n) { n = document.createElement('div'); n.className = 'row-msg'; row.appendChild(n); }
  n.textContent = msg; clearTimeout(n._t); n._t = setTimeout(() => n.remove(), 2500);
}
function bindLog() {
  const cards = $('#log-cards');
  cards.addEventListener('click', e => {
    const b = e.target.closest('[data-wu]'); if (!b) return;
    e.stopPropagation();
    ui.warm = ui.warm || {}; const k = b.dataset.wukey; const m = ui.warm[k] = ui.warm[k] || {};
    m[b.dataset.wu] = !m[b.dataset.wu]; b.classList.toggle('on', !!m[b.dataset.wu]); b.setAttribute('aria-pressed', String(!!m[b.dataset.wu]));
  }, true);
  cards.addEventListener('input', e => {
    const t = e.target; if (!(t.dataset && t.dataset.f)) return;
    const card = t.closest('[data-card]'); commitCard(card.dataset.card); refreshCard(card.dataset.card);
  });
  cards.addEventListener('focusin', e => {
    const t = e.target; if (!(t.dataset && t.dataset.f)) return;
    if (t.value) setTimeout(() => { try { t.select(); } catch (x) {} }, 0);
    const card = t.closest('[data-card]'); const ex = R.ex[card.dataset.card];
    if (ex && plateLoaded(ex) && ui.active[ex.id] !== +t.dataset.i) setActive(ex.id, +t.dataset.i);
  });
  cards.addEventListener('keydown', e => {
    const h = e.target.closest('[data-toggle]');
    if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); h.click(); }
  });
  cards.addEventListener('click', e => {
    const card = e.target.closest('[data-card]'); if (!card) return;
    const ex = R.ex[card.dataset.card]; if (!ex) return;
    let tog = e.target.closest('[data-toggle]');
    // A closed card opens from a tap anywhere on it, not just its name.
    if (!tog && !e.target.closest('button, input, a, label') && !card.querySelector('.sets')) tog = card.querySelector('[data-toggle]');
    if (tog) {
      // Flip what the card shows now (the list starts closed; the workout screen starts open).
      const cur = tog.getAttribute('aria-expanded') === 'true';
      ui.expanded[ex.id] = !cur; renderLog(true); return;
    }
    const ub = e.target.closest('button[data-unit]');
    if (ub) { updateSettings(st => { st.units = st.units || {}; st.units[ex.id] = ub.dataset.unit; }); renderLog(true); return; }
    const doneBtn = e.target.closest('[data-done]');
    if (doneBtn) {
      const row = doneBtn.closest('.set-row'); const wIn = row.querySelector('[data-f="w"]'), rIn = row.querySelector('[data-f="r"]');
      if (row.classList.contains('done') || row.classList.contains('skipset')) {
        const wasSkip = row.classList.contains('skipset');
        row.classList.remove('done', 'skipset');
        if (wasSkip) rIn.value = '';
        commitCard(ex.id); refreshCard(ex.id);
        ui.pendingFocus = null;
        if (timer.end && !wasSkip) hideTimer();
        if (ui.focus) applyFocus();
        return;
      }
      // 0 reps + tick = skip this set: no rest, nothing logged, the exercise can still finish.
      if (rIn.value.trim() !== '' && parseInt(rIn.value, 10) === 0) {
        row.classList.add('skipset');
        if (document.activeElement && card.contains(document.activeElement)) document.activeElement.blur();
        commitCard(ex.id);
        const c0 = refreshCard(ex.id);
        if (c0 && c0.complete) { ui.expanded[ex.id] = false; renderLog(true); scrollToNext(ex.id); return; }
        delete ui.active[ex.id]; refreshCard(ex.id);
        return;
      }
      if (!wIn.value && !wIn.classList.contains('nosug')) wIn.value = wIn.placeholder;
      if (!rIn.value && rIn.placeholder) rIn.value = rIn.placeholder;
      if (needsWeight(ex) && !wIn.value) { flash(row, 'Enter the weight you used first.'); wIn.focus(); return; }
      if (!rIn.value || !(parseInt(rIn.value, 10) > 0)) { flash(row, 'Enter your ' + repWord(ex).toLowerCase() + ', or 0 to skip this set.'); rIn.focus(); return; }
      row.classList.add('done', 'just-done'); setTimeout(() => row.classList.remove('just-done'), 750);
      if (document.activeElement && card.contains(document.activeElement)) document.activeElement.blur();
      commitCard(ex.id);
      if (ex.load === 'cardio' || ex.load === 'hiit') {
        const now = Date.now(), r = parseInt(rIn.value, 10) || 0;
        const w = ui.ivWin && ex.load === 'hiit' ? ui.ivWin : { start: now - (ex.load === 'hiit' ? r * ((ex.on || 30) + (ex.off || 60)) : r * 60) * 1000, end: now };
        ui.ivWin = null; cardioLogged(ex, w.start, w.end);
      }
      const c = refreshCard(ex.id);
      // Superset: go straight to the partner while it's behind; rest once both have done this round.
      const sp = ssPartnerId(ex.id);
      if (sp || pairedBase(baseIdOf(ex.id))) { const ss0 = state.sessions[sessKey()]; if (!(ss0 && ss0.ssDone)) updateSession(sess => { sess.ssDone = true; }); }
      if (sp && setsDone(sp) < setsDone(ex.id)) {
        if (timer.end) hideTimer();
        ui.expanded[ex.id] = !(c && c.complete) && !ui.focus ? ui.expanded[ex.id] : false;
        if (ui.focus) focusOn(sp); else { ui.expanded[sp] = true; renderLog(true); const el = document.querySelector('#log-cards [data-card="' + CSS.escape(sp) + '"]'); if (el) el.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' }); }
        return;
      }
      startRest(ex);
      if (sp) {
        // Round done (A then B): rest, with the first of the pair already showing for its next set (A1 → B1 → rest → A2).
        const ids = focusIds(), a = ids.indexOf(ex.id) < ids.indexOf(sp) ? ex.id : sp, b = a === ex.id ? sp : ex.id;
        const back = exState(a) !== 'todo' ? b : exState(b) !== 'todo' ? a : (setsDone(b) < setsDone(a) ? b : a);
        if (back !== ex.id) {
          const nu = nextUp(back); timer.next = (R.ex[back].name || 'Next') + (typeof nu === 'string' && nu ? ' · ' + nu.replace(/^Set /, 'set ') : ''); persistTimer(); tick();
          if (ui.focus) focusOn(back);
          else { ui.expanded[ex.id] = false; ui.expanded[back] = true; delete ui.active[ex.id]; renderLog(true); const el = document.querySelector('#log-cards [data-card="' + CSS.escape(back) + '"]'); if (el) el.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' }); }
          return;
        }
      }
      if (c && c.complete) { ui.expanded[ex.id] = false; renderLog(true); scrollToNext(ex.id); return; }
      delete ui.active[ex.id]; refreshCard(ex.id);
      return;
    }
    const bid = baseIdOf(ex.id);
    const mo = e.target.closest('[data-more]');
    if (mo) { ui.more[ex.id] = !ui.more[ex.id]; renderLog(true); return; }
    const pr = e.target.closest('[data-pair]');
    if (pr) {
      const other = pr.dataset.pair;
      updateSession(sess => { sess.pairs = (sess.pairs || []).filter(p => p.indexOf(bid) === -1 && p.indexOf(other) === -1).concat([[bid, other]]); });
      ui.more[ex.id] = true; renderLog(true); retarget(); return;
    }
    if (e.target.closest('[data-unpair]')) {
      updateSession(sess => { sess.pairs = (sess.pairs || []).filter(p => p.indexOf(bid) === -1); });
      ui.more[ex.id] = true; renderLog(true); retarget(); return;
    }
    if (e.target.closest('[data-pairsave]')) {
      const other = pairedBase(bid); const di = R.days.findIndex(d => d.key === state.day);
      if (other && di !== -1) mutateRoutine(r => { const xs = r.days[di].ex; const a = xs.find(x => x.id === bid), b = xs.find(x => x.id === other); if (!a || !b) return; [a, b].forEach(x => { if (x.ss) { const g = x.ss; xs.forEach(y => { if (y.ss === g) delete y.ss; }); } }); const g = newId('s'); a.ss = g; b.ss = g; }, false);
      updateSession(sess => { sess.pairs = (sess.pairs || []).filter(p => p.indexOf(bid) === -1); });
      ui.more[ex.id] = true; setTimeout(() => { renderLog(true); }, 650); return;
    }
    const lt = e.target.closest('[data-later]'), sk = e.target.closest('[data-skip]');
    if (lt || sk) {
      const key = lt ? 'later' : 'skip';
      updateSession(sess => { sess[key] = (sess[key] || []).filter(id => id !== bid).concat([bid]); });
      if (key === 'skip') updateSession(sess => { sess.later = (sess.later || []).filter(id => id !== bid); });
      ui.expanded[ex.id] = false;
      if (ui.focus) { retarget(); advanceFocus(ex.id, false); return; }
      renderLog(true); retarget();
      const first = Array.from(document.querySelectorAll('#log-cards [data-card]')).find(cd => !cd.classList.contains('complete') && !cd.classList.contains('skipped') && laterIds().indexOf(baseIdOf(cd.dataset.card)) === -1);
      if (first) first.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
      return;
    }
    const nw = e.target.closest('[data-now]'), us = e.target.closest('[data-unskip]');
    if (nw || us) {
      updateSession(sess => { sess.later = (sess.later || []).filter(id => id !== bid); sess.skip = (sess.skip || []).filter(id => id !== bid); });
      ui.expanded[ex.id] = true;
      if (ui.focus) { retarget(); focusOn(ex.id); return; }
      renderLog(true); retarget();
      const back = document.querySelector('[data-card="' + CSS.escape(ex.id) + '"]');
      if (back) back.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
      return;
    }
    const lg = e.target.closest('[data-light]');
    if (lg) {
      const isLight = cardCtx(ex, isDeload(state.date, G)).light;
      updateSession(sess => {
        const add = k => { if ((sess[k] || []).indexOf(bid) === -1) sess[k] = (sess[k] || []).concat([bid]); };
        const del = k => { sess[k] = (sess[k] || []).filter(id => id !== bid); };
        if (isLight) { add('normal'); del('light'); } else { del('normal'); if (!sess.lightDay) add('light'); }
      });
      ui.expanded[ex.id] = true; renderLog(true); retarget();
      return;
    }
    const eq = e.target.closest('[data-equip]');
    if (eq) {
      const base = R.ex[bid]; const load = eq.dataset.equip; if (!base || load === ex.load) return;
      updateSession(sess => { sess.pick = sess.pick || {}; if (load === base.load) delete sess.pick[bid]; else sess.pick[bid] = load; });
      const nid = load === base.load ? bid : variantId(bid, load);
      ui.expanded[nid] = true; renderLog(true); retarget();
      return;
    }
    const bp = e.target.closest('[data-barpick]');
    if (bp) { ui.barOpen[ex.id] = !ui.barOpen[ex.id]; refreshCard(ex.id); return; }
    const po = e.target.closest('[data-padopen]');
    if (po) { ui.padOpen[ex.id] = !ui.padOpen[ex.id]; refreshCard(ex.id); return; }
    const bs = e.target.closest('[data-barset]');
    if (bs) { setBar(ex, Number(bs.dataset.barset)); return; }
    const step = e.target.closest('button[data-act]');
    if (step) {
      const row = step.closest('.set-row'); const inp = row.querySelector('[data-f="w"]');
      const st = fineStep(ex);
      const cur = parseNum(inp.value) != null ? parseNum(inp.value) : (!inp.classList.contains('nosug') ? parseNum(inp.placeholder) : 0) || 0;
      inp.value = fmtKg(Math.max(0, +(cur + (step.dataset.act === 'inc' ? st : -st)).toFixed(2)));
      commitCard(ex.id); refreshCard(ex.id); return;
    }
    const add = e.target.closest('[data-addplate]'), rm = e.target.closest('[data-rmplate]');
    if (add || rm) {
      const c = cardCtx(ex, isDeload(state.date, G));
      const i = activeRow(c);
      const inp = card.querySelector('[data-f="w"][data-i="' + i + '"]'); if (!inp) return;
      const cur = effW(c, i) != null ? effW(c, i) : c.barW;
      const delta = 2 * Number((add || rm).dataset[add ? 'addplate' : 'rmplate']) * (add ? 1 : -1);
      inp.value = fmtKg(Math.max(c.barW, +(cur + delta).toFixed(2)));
      commitCard(ex.id); refreshCard(ex.id);
    }
  });
  cards.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.barother) { const v = parseNum(t.value); if (v != null && v >= 0 && v < 200) setBar(R.ex[t.dataset.barother], v); return; }
  });
  cards.addEventListener('focusout', e => { if (logStale && !(e.relatedTarget && cards.contains(e.relatedTarget))) setTimeout(() => { if (!editingLog()) renderLog(false); }, 0); });
}

// Why not to add weight today, from Health Connect (empty when there's no reason).
const LEG_CARDIO = { running: 1, hiking: 1, biking: 1, cycling: 1, bikingStationary: 1, elliptical: 1, stairClimbing: 1, rowing: 1 };
function holdReason(ex) {
  if (typeof hcOn !== 'function' || !hcOn()) return '';
  const r = recToday();
  if (r && r.level !== 'good') return 'Recovery is low today' + (r.flags && r.flags.sleep ? ' (short night)' : r.flags && r.flags.rhr ? ' (resting heart rate is up)' : r.flags && r.flags.hrv ? ' (HRV is down)' : '') + ', so keep last time’s weights instead of going up.';
  const g = muscleOf(ex);
  if (g === 'quads' || g === 'hams' || g === 'calves') {
    const since = Date.now() - 30 * 3600000, D = hcData().out || {};
    const w = Object.keys(D).map(k => D[k]).find(o => LEG_CARDIO[o.type] && o.mins >= 40 && Date.parse(o.end || o.start) >= since);
    if (w) return 'You did a ' + w.mins + '-min ' + ((OUT_NAMES[w.type] || 'workout').toLowerCase()) + ' in the last day, so keep leg weights where they were today.';
  }
  return '';
}
