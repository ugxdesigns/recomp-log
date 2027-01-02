// ---------- body ----------
function renderBody() {
  const root = $('#body-root');
  renderHealth();
  const u = bodyU(), wu = waistU();
  $('#b-weight-l').textContent = 'Weight (' + u + ')';
  $('#b-waist-l').textContent = 'Waist at navel (' + wu + ')';
  $('#b-weight').placeholder = u === 'lb' ? '172.5' : '78.4';
  const ws = weighIns(state.body);
  const all = Object.keys(state.body).map(k => state.body[k]).filter(e => e && e.date).sort(byDate);
  const latest = ws[ws.length - 1];
  const cur = latest ? rollingAvg(ws, latest.date, 7) : null;
  const today = todayIso(), n7 = ws.filter(e => e.date > addDays(today, -7) && e.date <= today).length;
  const ago = latest ? daysBetween(latest.date, today) : null, stale = ago != null && ago >= 7;
  const bfE = all.filter(e => e.bf > 0); const bf = bfE[bfE.length - 1];
  const waistE = all.filter(e => e.waist > 0); const waist = waistE[waistE.length - 1];
  const wShow = cm => fmt1(wu === 'in' ? cm / 2.54 : cm).replace(/\.0$/, '');
  const tile = (k, v, unit, d) => '<div class="tile"><div class="k">' + k + '</div><div class="v num">' + v + (unit ? '<small>' + unit + '</small>' : '') + '</div><div class="d">' + d + '</div></div>';
  const startW = G.startWeight;
  const planNow = latest && startW ? planWeight(latest.date, G) : null;
  let goalTile;
  if (G.direction === 'maintain' || G.goalWeight == null) goalTile = tile('Maintain', startW ? fmt1(showW(startW)) : '—', startW ? u : '', 'Stay within about ±1 ' + u + ' of this');
  else {
    const left = cur == null ? null : (G.direction === 'gain' ? G.goalWeight - cur : cur - G.goalWeight);
    goalTile = tile((G.direction === 'gain' ? 'To gain to ' : 'Left to ') + fmt1(showW(G.goalWeight)).replace(/\.0$/, '') + ' ' + u, left == null ? '—' : fmt1(showW(Math.max(0, left))), left == null ? '' : u, 'Goal date ' + fmtDate(G.end));
  }
  const tiles = '<div class="tiles">'
    + tile(stale ? '7-day average to ' + fmtDate(latest.date) : '7-day average', cur == null ? '—' : fmt1(showW(cur)), cur == null ? '' : u, cur == null ? 'Log a weigh-in to start' : stale ? 'Last weigh-in ' + ago + ' days ago' : n7 + ' weigh-in' + (n7 === 1 ? '' : 's') + ' in the last 7 days')
    + tile('Change since ' + fmtDate(G.baseline), cur == null || !startW ? '—' : signed(showW(cur - startW)), cur == null || !startW ? '' : u, planNow != null && G.direction !== 'maintain' ? 'Plan for ' + fmtDate(latest.date) + ': ' + fmt1(showW(planNow)) + ' ' + u : 'Start: ' + (startW ? fmt1(showW(startW)) + ' ' + u : '—'))
    + goalTile
    + tile('Body fat', bf ? fmt1(bf.bf) : '—', bf ? '%' : '', (bf ? fmtDate(bf.date) + ' · ' : '') + (G.goalBf ? 'goal ' + (G.direction === 'lose' ? 'under ' : '') + G.goalBf + '%' : 'no target set') + (waist ? ' · waist ' + wShow(waist.waist) + ' ' + wu : ''))
    + '</div>';
  const adv = bodyAdvice(paceCheck(ws), G, mainLiftDowns());
  const check = '<div class="card"><div class="section-h"><h2>2-week check</h2><span class="muted small">Last 7 days vs the 7 before</span></div><div class="check"><span class="chip ' + adv.tag + '">' + esc(adv.label) + '</span><span>' + esc(adv.text) + '</span></div></div>';
  const rowsHtml = all.slice().reverse().map(e => '<tr><td class="num nw">' + fmtDate(e.date) + '</td><td class="num">' + (e.weight ? fmt1(showW(e.weight)) : '—') + '</td><td class="num">' + (e.weight ? fmt1(showW(rollingAvg(ws, e.date, 7))) : '—') + '</td><td class="num">' + (e.bf ? fmtKg(e.bf) + '%' : '—') + '</td><td class="num">' + (e.waist ? wShow(e.waist) : '—') + '</td><td><button type="button" class="btn ghost" data-del="' + esc(e.date) + '">Delete</button></td></tr>').join('');
  // Every weigh-in: folded away (it grows by the week). The summary says how many and the latest.
  const table = all.length ? '<details class="card acc" id="b-entries" data-acc="entries"' + (ui.entriesOpen ? ' open' : '') + '><summary><span><b>All weigh-ins</b><small>' + all.length + ' entr' + (all.length === 1 ? 'y' : 'ies') + ' · latest ' + fmtDate(all[all.length - 1].date) + ' · edit or delete</small></span></summary><div class="tablebox" style="margin-top:10px"><table><thead><tr><th>Date</th><th>' + u + '</th><th>7-day avg</th><th>Body fat</th><th>Waist ' + wu + '</th><th></th></tr></thead><tbody>' + rowsHtml + '</tbody></table></div></details>' : '';
  const hasPlan = startW && (G.direction === 'maintain' || G.goalWeight != null);
  // Body, top to bottom: your goal · where you are · on pace? · the trend · the full picture (Pro) · steps · every weigh-in.
  root.innerHTML = goalCardHtml() + tiles + check
    + '<div class="card"><div class="section-h"><h2>Weight vs plan</h2></div><div class="legend"><span><i class="key-dot bg-s1"></i>Weigh-in</span><span><i class="key-line bg-s1"></i>7-day average</span>' + (hasPlan ? '<span><i class="key-line bg-s2"></i>' + (G.direction === 'maintain' ? 'Maintenance weight' : 'Plan pace') + '</span>' : '') + '</div><div class="chart" id="b-chart"></div></div>'
    + proLocked('dash', dashHtml())
    + stepsCardHtml()
    + table;
  const xMin = ws.length && ws[0].date < G.baseline ? ws[0].date : G.baseline;
  const xMax = latest && latest.date > G.end ? latest.date : G.end;
  const series = [];
  if (hasPlan) series.push({ name: G.direction === 'maintain' ? 'Maintenance weight' : 'Plan pace', cls: 's2', line: true, dots: false, fmt: v => fmt1(v) + ' ' + u, points: [{ x: G.start, y: showW(startW) }, { x: G.end, y: showW(G.direction === 'maintain' ? startW : G.goalWeight) }], interp: d => (d >= G.start && d <= G.end ? showW(planWeight(d, G)) : null) });
  series.push({ name: '7-day average', cls: 's1', line: true, dots: false, endLabel: true, fmt: v => fmt1(v) + ' ' + u, points: ws.map(e => ({ x: e.date, y: showW(rollingAvg(ws, e.date, 7)) })) });
  series.push({ name: 'Weigh-in', cls: 's1', line: false, dots: true, fmt: v => fmt1(v) + ' ' + u, points: ws.map(e => ({ x: e.date, y: showW(e.weight) })) });
  lineChart($('#b-chart'), {
    height: 240, xMin: xMin, xMax: xMax, aria: 'Body weight against the plan',
    refs: G.goalWeight != null && G.direction !== 'maintain' ? [{ y: showW(G.goalWeight), label: 'Goal ' + fmt1(showW(G.goalWeight)).replace(/\.0$/, '') + ' ' + u }] : [],
    series: series,
  });
}
function onBodySubmit(e) {
  e.preventDefault();
  const status = $('#b-status');
  if (state.readonly) { status.textContent = 'You have view-only access, so this can’t be saved.'; return; }
  const u = bodyU();
  const date = $('#b-date').value;
  const w = parseNum($('#b-weight').value), bf = parseNum($('#b-bf').value), waist = parseNum($('#b-waist').value);
  if (!date) { status.textContent = 'Pick a date for this weigh-in.'; return; }
  if (w == null && bf == null && waist == null) { status.textContent = 'Enter your weight, body fat or waist first.'; return; }
  const wkg = toKg(w, u);
  if (w != null && (wkg < 30 || wkg > 250)) { status.textContent = 'That weight looks off. Enter it in ' + u + '.'; return; }
  if (bf != null && (bf < 3 || bf > 60)) { status.textContent = 'Body fat should be a percentage, like 18.5.'; return; }
  const prev = state.body[date] ? clone(state.body[date]) : { date: date };
  if (w != null) prev.weight = +wkg.toFixed(3);
  if (bf != null) prev.bf = bf;
  const wcm = waist == null ? null : (waistU() === 'in' ? waist * 2.54 : waist);
  if (wcm != null && (wcm < 40 || wcm > 200)) { status.textContent = 'That waist measurement looks off. Enter it in ' + waistU() + '.'; return; }
  if (waist != null) prev.waist = +(waistU() === 'in' ? waist * 2.54 : waist).toFixed(1);
  storeBody(date, prev);
  status.textContent = 'Saved ' + fmtDate(date, true) + (w != null ? ': ' + fmtKg(w) + ' ' + u : '') + '.';
  $('#b-weight').value = ''; $('#b-bf').value = ''; $('#b-waist').value = '';
  renderHeader(); renderBody();
}
let armed = null, armTimer = null;
function arm(btn, key, label) {
  if (armed === key) { armed = null; clearTimeout(armTimer); return true; }
  document.querySelectorAll('.armed').forEach(b => { b.classList.remove('armed'); if (b.dataset.label) b.textContent = b.dataset.label; });
  armed = key; btn.dataset.label = btn.textContent; btn.classList.add('armed'); btn.textContent = label || 'Confirm';
  clearTimeout(armTimer); armTimer = setTimeout(() => { armed = null; btn.classList.remove('armed'); btn.textContent = btn.dataset.label; }, 4000);
  return false;
}
function onBodyClick(e) {
  const b = e.target.closest('button[data-del]'); if (!b) return;
  const d = b.dataset.del;
  if (!arm(b, 'body:' + d)) return;
  state.body = Object.assign({}, state.body); delete state.body[d];
  save(state.mode === 'remote' ? bodyPath(d) : 'local/body', null, 0);
  renderHeader(); renderBody();
}

// Save one day's body entry (weigh-in form, or the quick weigh-in on Today).
function storeBody(date, prev) {
  prev.updatedAt = new Date().toISOString();
  state.body = Object.assign({}, state.body); state.body[date] = prev;
  save(state.mode === 'remote' ? bodyPath(date) : 'local/body', prev, 0);
  // Skipped the weight at sign-up? The first weigh-in becomes the starting weight.
  if (prev && prev.weight > 0 && state.profile && state.profile.goal && state.profile.goal.startWeight == null) { const p = clone(state.profile); p.goal.startWeight = prev.weight; saveProfile(p, 0); }
}

// ---- 1.8.0 · Steps from Health Connect: last 4 weeks, with the 7-day average against the week before ----
function stepsCardHtml() {
  if (typeof hcHas !== 'function' || !hcHas('steps')) return '';
  const D = hcData().steps || {}, today = todayIso(), days = [];
  for (let i = 27; i >= 0; i--) days.push(addDays(today, -i));
  const vals = days.map(d => D[d] || 0); if (!vals.some(v => v > 0)) return '';
  const avg = a => Math.round(a.reduce((x, y) => x + y, 0) / a.length), a7 = avg(vals.slice(-7)), p7 = avg(vals.slice(-14, -7)), goal = stepGoal(), mx = Math.max(goal, ...vals);
  const diff = p7 ? Math.round((a7 - p7) / p7 * 100) : null;
  const t = D[today];
  return '<div class="card"><div class="section-h"><h2>Steps</h2><span class="muted small">Last 4 weeks</span></div>'
    + '<div class="steps-today">' + ringSvg((t || 0) / goal) + '<span><b class="num">' + (t != null ? t.toLocaleString() : '—') + '</b> <span class="muted small">today, of ' + goal.toLocaleString() + '</span></span></div>'
    + '<p style="margin:0 0 8px"><b class="num">' + a7.toLocaleString() + '</b> <span class="muted small">a day this week' + (diff != null ? ' · ' + (diff >= 0 ? '+' : '') + diff + '% vs last week' : '') + '</span></p>'
    + '<div class="steps28" aria-label="Daily steps, last 4 weeks">' + days.map((d, i) => '<i title="' + fmtDate(d) + ': ' + vals[i].toLocaleString() + '" style="height:' + Math.max(3, Math.round(vals[i] / mx * 100)) + '%"' + (vals[i] >= goal ? ' class="hit"' : '') + '></i>').join('') + '<b class="goal-line" style="bottom:' + Math.round(goal / mx * 100) + '%"></b></div>'
    + '<p class="small muted" style="margin:6px 0 0">Walking more is the easiest way to burn extra calories without eating into your recovery.</p></div>';
}
