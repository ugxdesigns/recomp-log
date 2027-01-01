// ---------- 1.7.0 · Layout: Progress has Lifts · Body · Achievements; a quick weigh-in on Today ----------
function bodyShown() { return state.view === 'progress' && ui.ptab === 'body'; }
function renderProgressPane() {
  const t = ui.ptab || 'lifts';
  ['lifts', 'body', 'ach'].forEach(k => { const on = k === t; $('#pane-' + k).hidden = !on; const b = $('#ptab-' + k); b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
  if (t === 'body') renderBody();
  else if (t === 'ach') { ui.badgesOpen = true; $('#ach-root').innerHTML = badgesCardHtml(); }
  else { renderRecap(); renderProgress(); }
}
function bindLayout() {
  bindWatch();
  const topEl = $('#top'), onScroll = () => topEl.classList.toggle('scrolled', window.scrollY > 4);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const tabs = $('.ptabs');
  tabs.addEventListener('click', e => { const b = e.target.closest('[data-ptab]'); if (!b) return; ui.ptab = b.dataset.ptab; renderProgressPane(); window.scrollTo(0, 0); });
  tabs.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const ks = ['lifts', 'body', 'ach'], i = ks.indexOf(ui.ptab || 'lifts'), n = ks[(i + (e.key === 'ArrowRight' ? 1 : 2)) % 3];
    ui.ptab = n; renderProgressPane(); $('#ptab-' + n).focus(); e.preventDefault();
  });
  // Quick weigh-in on Today
  document.addEventListener('submit', e => {
    if (e.target.id !== 'qw-form') return; e.preventDefault();
    const st = $('#qw-status'), u = bodyU(), w = parseNum($('#qw-in').value), wkg = toKg(w, u), date = todayIso();
    if (state.readonly) { st.textContent = 'You have view-only access, so this can’t be saved.'; return; }
    if (w == null || wkg < 30 || wkg > 250) { st.textContent = 'Enter your weight in ' + u + '.'; return; }
    const prev = state.body[date] ? clone(state.body[date]) : { date: date };
    prev.weight = +wkg.toFixed(3); storeBody(date, prev);
    ui.qwJust = true; renderHeader(); renderLog(true);
  });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-qw="body"]')) { go('body'); return; }
    if (e.target.closest('[data-go="body"]')) { const q = $('#qw-in'); e.stopPropagation(); if (q && state.view === 'log') { q.scrollIntoView({ block: 'center' }); q.focus(); } else go('body'); return; }
    if (e.target.closest('[data-qw="edit"]')) { ui.qwEdit = true; renderQuickWeigh(); const i = $('#qw-in'); if (i) i.focus(); }
  }, true);
}
// Weigh-in card on Today: a one-line form until you've weighed in today, then a short confirmation.
function renderQuickWeigh() {
  const el = $('#qw-card'); if (!el) return;
  if (!state.profile || state.readonly) { el.innerHTML = ''; return; }
  const u = bodyU(), ws = weighIns(state.body), last = ws[ws.length - 1], today = todayIso(), done = last && last.date === today;
  const show = kg => fmtKg(Math.round(fromKg(kg, u) * 10) / 10);
  if (done && !ui.qwEdit) {
    el.innerHTML = '<div class="card qw done"><span class="qw-ic" aria-hidden="true">✓</span><div><b>Weighed in today: ' + show(last.weight) + ' ' + u + '</b><small>' + (ui.qwJust ? 'Saved. ' : '') + 'Trend and body fat under Progress → Body</small></div><button type="button" class="btn sec" data-qw="body">Trend</button></div>';
    return;
  }
  const ago = last ? daysBetween(last.date, today) : null;
  el.innerHTML = '<form class="card qw" id="qw-form" novalidate><div class="qw-txt"><b>Weigh-in</b><small>' + (last ? 'Last ' + show(last.weight) + ' ' + u + (ago === 0 ? ' today' : ago === 1 ? ', yesterday' : ', ' + ago + ' days ago') : 'Mornings, before food') + '</small></div>'
    + '<label class="qw-in"><span class="sr-only">Weight in ' + u + '</span><input id="qw-in" class="in" type="text" inputmode="decimal" placeholder="' + (last ? show(last.weight) : (u === 'lb' ? '170' : '75')) + '"><span class="unit">' + u + '</span></label>'
    + '<button class="btn" type="submit">Save</button><p class="status-line small" id="qw-status" aria-live="polite"></p></form>';
}

// Plans made before 1.7.0 had the Pull and Push finishers as notes. Turn them into real exercises once.
function migrateFinishers() {
  if (!state.profile || state.readonly || !state.profile.routine || !state.profile.routine.days) return;
  const days = state.profile.routine.days;
  if (!days.some(d => d && OLD_FINISHER_NOTES[d.note])) return;
  const p = clone(state.profile), used = {};
  p.routine.days.forEach(d => (d.ex || []).forEach(e => { used[e.id] = 1; }));
  p.routine.days.forEach(d => {
    const k = d && OLD_FINISHER_NOTES[d.note]; if (!k) return;
    delete d.note;
    if ((d.ex || []).some(e => e.load === 'hiit' || e.load === 'cardio')) return;
    const f = clone(FINISHERS[k]); let id = f.id, n = 2; while (used[id]) id = f.id + '-' + n++;
    f.id = id; used[id] = 1; d.ex = (d.ex || []).concat([f]);
  });
  saveProfile(p, 0);
}

// ---- Watch: the rest countdown as a notification a paired watch can show, with +15 s and Skip ----
function watchOn() { try { return localStorage.getItem('recomp-watch') !== '0'; } catch (e) { return true; } }
function watchCardHtml() {
  if (!(NA && NA.native)) return '';
  const on = watchOn();
  return '<div class="card"><div class="set-line"><div><b>Rest timer on your watch</b><small>' + (on ? 'The rest countdown shows on a paired watch, with +15 s and Skip. It can be swiped away on the phone.' : 'The countdown stays on the phone’s lock screen only.') + '</small></div><div class="seg" role="group" aria-label="Rest timer on your watch">'
    + [['1', 'On'], ['0', 'Off']].map(o => '<button type="button" data-watch-set="' + o[0] + '" aria-pressed="' + ((on ? '1' : '0') === o[0]) + '">' + o[1] + '</button>').join('') + '</div></div></div>';
}
function bindWatch() {
  document.addEventListener('click', e => { const b = e.target.closest('[data-watch-set]'); if (!b) return; try { localStorage.setItem('recomp-watch', b.dataset.watchSet); } catch (x) {} renderProfile(); });
  // +15 s or Skip tapped on the notification: do what the same button in the app does.
  if (NA) NA.onRestAction = a => {
    const bar = $('#rest'), btn = bar && bar.querySelector('[data-rest="' + (a === 'plus' ? 'plus' : 'skip') + '"]');
    if (btn && !bar.hidden) btn.click(); else if (a === 'skip' && NA.restStop) NA.restStop();
  };
}
