// ---------- 1.9.0 · Pro views: Recomp Dashboard (Body), 1-rep-max trends (Lifts), sets per muscle over time ----------
function dspark(vals, w, h, cls) {
  const v = vals.filter(x => x != null); if (v.length < 2) return '';
  const lo = Math.min(...v), hi = Math.max(...v), rg = hi - lo || 1, n = vals.length;
  const pts = vals.map((x, i) => x == null ? null : [(i / (n - 1)) * (w - 4) + 2, h - 2 - ((x - lo) / rg) * (h - 4)]).filter(Boolean);
  return '<svg class="dspark ' + (cls || '') + '" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + '"/></svg>';
}
function pct(a, b) { return a > 0 && b != null ? (b - a) / a * 100 : null; }
function sgn(x, d) { return x == null ? '—' : (x > 0 ? '+' : x < 0 ? '−' : '±') + Math.abs(x).toFixed(d == null ? 1 : d); }

// Strength score: the average change in estimated 1-rep max across your main lifts since `from`.
function strengthSeries(from, weeks) {
  const lifts = allLifts().filter(l => l.ex.kind === 'main' && l.s.length && l.s[0].m.unit === 'kg');
  const at = (l, d) => { let v = null; l.s.forEach(p => { if (p.date <= d) v = p.m.value; }); return v; };
  const pts = [];
  for (let i = 0; i <= weeks; i++) {
    const d = addDays(from, i * 7), ch = [];
    lifts.forEach(l => { const a = at(l, from) || (l.s.find(p => p.date >= from) || {}).m && l.s.find(p => p.date >= from).m.value, b = at(l, d); if (a && b) ch.push((b - a) / a * 100); });
    pts.push(ch.length ? ch.reduce((x, y) => x + y, 0) / ch.length : null);
  }
  return { pts: pts, n: lifts.length };
}
function dashHtml() {
  const W = ui.dashWin || 8, today = todayIso(), from = addDays(today, -7 * W), u = bodyU();
  const ws = weighIns(state.body), all = Object.keys(state.body).map(k => state.body[k]).filter(e => e && e.date).sort(byDate);
  const wAt = d => rollingAvg(ws, d, 7), w0 = wAt(addDays(from, 6)) || (ws.find(e => e.date >= from) || {}).weight, w1 = wAt(today);
  const bfs = all.filter(e => e.bf > 0), bf0e = bfs.find(e => e.date >= addDays(from, -14)), bf1e = bfs[bfs.length - 1];
  const bf0 = bf0e && bf0e.date <= addDays(today, -7) ? bf0e.bf : null, bf1 = bf1e ? bf1e.bf : null;
  const lean0 = w0 && bf0 ? w0 * (1 - bf0 / 100) : null, lean1 = w1 && bf1 ? w1 * (1 - bf1 / 100) : null;
  const st = strengthSeries(from, W), s1 = st.pts[st.pts.length - 1];
  const D = typeof hcData === 'function' ? hcData().steps || {} : {}, sAvg = (a, b) => { const v = []; for (let d = a; d <= b; d = addDays(d, 1)) if (D[d]) v.push(D[d]); return v.length ? Math.round(v.reduce((x, y) => x + y, 0) / v.length) : null; };
  const st0 = sAvg(from, addDays(from, 6)), st1 = sAvg(addDays(today, -6), today);
  const wk = []; for (let i = 0; i <= W; i++) wk.push(wAt(addDays(from, i * 7)));
  const show = kg => fromKg(kg, u);
  const dw = w0 && w1 ? show(w1) - show(w0) : null, dbf = bf0 != null && bf1 != null ? bf1 - bf0 : null, dl = lean0 && lean1 ? show(lean1) - show(lean0) : null;
  // One line: is the recomp working?
  let verdict;
  const fatDown = (dbf != null && dbf < -0.3) || (dbf == null && dw != null && G.direction === 'lose' && dw < -0.3);
  if (s1 == null && dw == null) verdict = 'Log a few weeks of weigh-ins and lifts to see your trend.';
  else if (fatDown && (s1 == null || s1 >= -2)) verdict = 'On track: ' + [dbf != null ? 'body fat ' + sgn(dbf) + '%' : dw != null ? 'weight ' + sgn(dw) + ' ' + u : '', s1 != null ? 'strength ' + sgn(s1, 0) + '%' : ''].filter(Boolean).join(', ') + ' in ' + W + ' weeks.';
  else if (s1 != null && s1 < -5) verdict = 'Strength is slipping (' + sgn(s1, 0) + '%). Keep protein high and the weights heavy; a slower cut may help.';
  else if (s1 != null && s1 > 2 && !fatDown) verdict = 'Getting stronger (' + sgn(s1, 0) + '%). ' + (G.direction === 'lose' ? 'Fat loss has stalled: a little less food or more steps.' : 'Nice steady progress.');
  else verdict = 'Holding steady. Give it a couple more weeks, or nudge food or steps.';
  const tile = (k, v, d, sp) => '<div class="dtile"><span class="t-label">' + k + '</span><b class="num">' + v + '</b><span class="t-sub">' + d + '</span>' + (sp || '') + '</div>';
  return '<div class="card dash"><div class="section-h"><h2>Recomp dashboard</h2><div class="seg sm" role="group" aria-label="Weeks">' + [4, 8, 12].map(n => '<button type="button" data-dash="' + n + '" aria-pressed="' + (W === n) + '">' + n + ' wk</button>').join('') + '</div></div>'
    + '<p class="dash-verdict">' + esc(verdict) + '</p><div class="dtiles">'
    + tile('Weight', w1 ? fmt1(show(w1)) + '<small> ' + u + '</small>' : '—', dw != null ? sgn(dw) + ' ' + u : 'Not enough weigh-ins', dspark(wk, 80, 22))
    + tile('Body fat', bf1 != null ? fmt1(bf1) + '<small>%</small>' : '—', dbf != null ? sgn(dbf) + ' points' : 'Add a body-fat reading')
    + tile('Lean mass', lean1 ? fmt1(show(lean1)) + '<small> ' + u + '</small>' : '—', dl != null ? sgn(dl) + ' ' + u : 'Needs body fat')
    + tile('Strength', s1 != null ? sgn(s1, 0) + '<small>%</small>' : '—', st.n ? 'Est. 1-rep max, ' + st.n + ' main lift' + (st.n > 1 ? 's' : '') : 'Log your main lifts', dspark(st.pts, 80, 22, 'st'))
    + (st1 != null ? tile('Steps', st1.toLocaleString(), st0 ? sgn(pct(st0, st1), 0) + '% a day' : 'a day this week') : '')
    + '</div></div>';
}

// Estimated 1-rep max per lift, over time.
function e1rmHtml() {
  const lifts = allLifts().filter(l => l.s.length >= 2 && l.s[0].m.unit === 'kg' && l.ex.load !== 'carry' && l.ex.load !== 'time');
  if (!lifts.length) return '';
  const main = lifts.filter(l => l.ex.kind === 'main'), pool = (main.length ? main : lifts).slice(0, 8);
  const sel = pool.find(l => l.ex.id === ui.e1rmEx) || pool[0], du = unitFor(sel.ex);
  const s = sel.s.slice(-24), vals = s.map(p => fromKg(p.m.value, du)), best = Math.max(...vals), first = vals[0], last = vals[vals.length - 1];
  const w = 320, h = 130, lo = Math.min(...vals) * 0.97, hi = best * 1.02, X = i => 8 + i / Math.max(1, vals.length - 1) * (w - 16), Y = v => h - 18 - (v - lo) / (hi - lo || 1) * (h - 30);
  const bi = vals.lastIndexOf(best);
  const svg = '<svg class="e1rm" viewBox="0 0 ' + w + ' ' + h + '" aria-label="Estimated 1-rep max for ' + esc(sel.ex.name) + '"><polyline points="' + vals.map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ') + '"/>'
    + vals.map((v, i) => '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="' + (i === bi ? 5 : 2.5) + '"' + (i === bi ? ' class="best"' : '') + '/>').join('')
    + '<text x="8" y="' + (h - 3) + '">' + fmtDate(s[0].date) + '</text><text x="' + (w - 8) + '" y="' + (h - 3) + '" text-anchor="end">' + fmtDate(s[s.length - 1].date) + '</text></svg>';
  return '<div class="card"><div class="section-h"><h2>Estimated 1-rep max</h2></div><div class="chips e1rm-chips">' + pool.map(l => '<button type="button" class="chip-btn' + (l === sel ? ' on' : '') + '" data-e1rm="' + esc(l.ex.id) + '">' + esc(l.ex.name) + '</button>').join('') + '</div>'
    + '<p style="margin:8px 0 4px"><b class="num">' + fmt1(last) + ' ' + du + '</b> <span class="muted small">now · best ' + fmt1(best) + ' ' + du + ' · ' + sgn(pct(first, last), 0) + '% since ' + fmtDate(s[0].date) + '</span></p>' + svg + '</div>';
}

// Sets per muscle for the last 6 weeks, against 10–20 hard sets a week; flags muscles falling behind.
function muscleTrendHtml(cw, look) {
  if (cw < 2) return '';
  const weeks = []; for (let w = Math.max(1, cw - 5); w <= cw; w++) weeks.push(weekStats(w, look));
  const gs = ['chest', 'back', 'shoulders', 'arms', 'quads', 'hams', 'calves', 'core'].filter(g => weeks.some(x => x.sets[g]));
  if (!gs.length) return '';
  const mx = Math.max(20, ...gs.map(g => Math.max(...weeks.map(x => x.sets[g] || 0))));
  const behind = gs.filter(g => ['chest', 'back', 'shoulders', 'quads', 'hams'].indexOf(g) !== -1 && weeks.length >= 2 && (((weeks[weeks.length - 2].sets[g] || 0) + (weeks[weeks.length - 1].sets[g] || 0)) / 2) < 10);
  return '<h3 class="sub-h">Sets per muscle, last ' + weeks.length + ' weeks</h3><p class="muted small" style="margin:0 0 8px">The band is 10–20 hard sets a week, where most muscle growth happens.</p>'
    + (behind.length ? '<p class="small behind">Falling behind: ' + behind.map(g => esc(groupShort(g))).join(', ') + '</p>' : '')
    + '<div class="mtrend">' + gs.map(g => '<div class="mt-row"><span class="mb-name">' + esc(groupShort(g)) + '</span><span class="mt-bars"><i class="band" style="bottom:' + (10 / mx * 100) + '%;height:' + (10 / mx * 100) + '%"></i>'
      + weeks.map((x, i) => { const v = x.sets[g] || 0; return '<i class="b' + (i === weeks.length - 1 ? ' now' : '') + '" style="height:' + Math.max(2, v / mx * 100) + '%" title="Week ' + (cw - weeks.length + 1 + i) + ': ' + v + ' sets"></i>'; }).join('') + '</span><span class="mb-val num">' + (weeks[weeks.length - 1].sets[g] || 0) + '</span></div>').join('') + '</div>';
}

function bindDash() {
  document.addEventListener('click', e => {
    const d = e.target.closest('[data-dash]'); if (d) { ui.dashWin = +d.dataset.dash; renderBody(); return; }
    const x = e.target.closest('[data-e1rm]'); if (x) { ui.e1rmEx = x.dataset.e1rm; renderProgress(); }
  });
}
