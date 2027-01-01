// ---------- New bests ----------
// Today's result for an exercise beats every earlier (non-deload, non-light) workout of it. Needs at least one earlier workout.
function newBestFor(ex) {
  const sess = state.sessions[sessKey()]; if (!ex || !sess || !sess.ex || !sess.ex[ex.id] || sess.deload) return null;
  const m = sessionMetric(ex, sess.ex[ex.id].sets); if (!m) return null;
  const prev = historyFor(ex.id, state.sessions, state.date, sessKey()).filter(h => !h.deload && !h.light).map(h => sessionMetric(ex, h.sets)).filter(Boolean);
  if (!prev.length) return null;
  const was = Math.max.apply(null, prev.map(x => x.value));
  return m.value > was + 0.05 ? { m: m, was: was } : null;
}
function sessionBests() {
  const sess = state.sessions[sessKey()]; if (!sess || !sess.ex) return [];
  return Object.keys(sess.ex).map(id => R.ex[id]).filter(Boolean).filter(ex => cardCtx(ex, isDeload(state.date, G)).complete && newBestFor(ex));
}
function bestLine(ex) {
  const b = newBestFor(ex); if (!b) return '';
  const unit = unitFor(ex);
  const v = x => b.m.unit === 'kg' ? fmtKg(Math.round(fromKg(x, unit) * 10) / 10) + ' ' + unit : fmtKg(Math.round(x * 10) / 10) + ' ' + b.m.unit;
  return '<div class="pr-banner" role="status"><span class="pr-star" aria-hidden="true">★</span><span><b>New best on ' + esc(ex.name) + '</b><small>' + esc(shortMetric(b.m.label)) + ' ' + esc(v(b.m.value)) + ' (was ' + esc(v(b.was)) + ')</small></span></div>';
}

// ---------- Exercise history sheet ----------
function metricText(ex, m, unit) {
  if (!m) return '';
  if (m.unit === 'kg') return fmtKg(Math.round(fromKg(m.value, unit) * 10) / 10) + ' ' + unit;
  return fmtKg(Math.round(m.value * 10) / 10) + ' ' + m.unit;
}
function shortMetric(l) { return /1-rep max/.test(l) ? 'est. 1-rep max' : l.toLowerCase(); }
function openHistory(exId) {
  const ex = R.ex[exId] || exLookup()[exId]; if (!ex) return;
  const unit = unitFor(ex);
  const hist = historyFor(ex.id, state.sessions, null, null);
  const rows = hist.map(h => ({ h: h, m: sessionMetric(ex, h.sets) }));
  let best = null; rows.forEach(r => { if (r.m && (!best || r.m.value > best.m.value)) best = r; });
  const label = best ? best.m.label : '';
  const recent = rows.slice(-6).reverse();
  const unitTxt = needsWeight(ex) && ex.load !== 'cardio' ? ' ' : '';
  $('#hist-h').textContent = ex.name || 'Exercise';
  $('#hist-body').innerHTML = !rows.length ? '<p class="muted">No workouts logged for this exercise yet.</p>'
    : '<div class="hist-stats">'
      + '<div><b class="num">' + rows.length + '</b><small>workout' + (rows.length === 1 ? '' : 's') + '</small></div>'
      + (best ? '<div><b class="num">' + esc(metricText(ex, best.m, unit)) + '</b><small>best ' + esc(shortMetric(best.m.label)) + ' · ' + esc(fmtDate(best.h.date)) + '</small></div>' : '')
      + '</div>'
      + (label ? '<p class="muted small" style="margin:0">The number on the right of each workout is its ' + esc(label.toLowerCase()) + '.</p>' : '')
      + '<ol class="hist-list">' + recent.map(r => {
        const sets = inUnit(ex, r.h.sets, unit, 0);
        const isBest = best && r === best;
        return '<li' + (isBest ? ' class="best"' : '') + '><div class="hl-top"><b>' + esc(fmtDate(r.h.date, true) + (r.h.date.slice(0, 4) !== todayIso().slice(0, 4) ? ' ' + r.h.date.slice(0, 4) : '')) + '</b>' + (isBest ? '<span class="pr-tag">Best</span>' : '') + (r.h.deload ? '<span class="muted small">deload</span>' : '') + '<span class="muted small num">' + esc(metricText(ex, r.m, unit)) + '</span></div>'
          + '<div class="num small">' + sets.map(x => esc(fmtSet(ex, x))).join(' · ') + (needsWeight(ex) && ex.load !== 'cardio' && ex.load !== 'carry' && ex.load !== 'time' ? ' ' + unit : '') + '</div></li>';
      }).join('') + '</ol>'
      + (rows.length > 6 ? '<p class="muted small" style="margin:0">Showing the last 6. The full chart is under Progress.</p>' : '');
  const sh = $('#hist-sheet'); sh.hidden = false; document.body.classList.add('sheet-open');
  requestAnimationFrame(() => sh.classList.add('on'));
}
function closeHistory() {
  const sh = $('#hist-sheet'); if (sh.hidden) return;
  sh.classList.remove('on'); document.body.classList.remove('sheet-open');
  setTimeout(() => { sh.hidden = true; }, reduceMotion() ? 0 : 180);
}
function bindHistory() {
  $('#hist-sheet').addEventListener('click', ev => { if (ev.target.closest('[data-sheet-close]')) closeHistory(); });
  document.addEventListener('click', ev => { const b = ev.target.closest('[data-hist]'); if (b) { ev.stopPropagation(); openHistory(b.dataset.hist); } }, true);
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') closeHistory(); });
}
