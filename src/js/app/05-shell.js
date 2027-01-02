// ---------- shell ----------
const VIEWS = ['log', 'progress', 'plan', 'profile'];
const HASHES = VIEWS.concat(['body', 'achievements']);
const TITLES = { log: 'Today', progress: 'Progress', body: 'Body', plan: 'Plan', profile: 'Profile' };
function bindShell() {
  document.querySelectorAll('.bnav button').forEach(b => b.addEventListener('click', () => { if (b.dataset.view === state.view) { window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); return; } if (ui.focus) { ui.focus = false; } location.hash = '#' + b.dataset.view; setView(b.dataset.view); window.scrollTo(0, 0); }));
  bindToday();
  window.addEventListener('hashchange', () => setView(hashView()));
  $('#sync-pill').addEventListener('click', retryAll);
  $('#notice').addEventListener('click', e => { const b = e.target.closest('#migrate'); if (b) migrateLocal(b); });
  $('#day-buttons').addEventListener('click', e => {
    const b = e.target.closest('button[data-day]'); if (!b) return;
    state.day = b.dataset.day; state.dayManual = true; ui.focus = false; renderLog(true); closeDaySheet();
  });
  $('#log-date').addEventListener('change', e => {
    if (!e.target.value) return;
    state.date = e.target.value; state.dayManual = false; state.dateManual = e.target.value !== todayIso();
    state.day = pickDay(state.sessions, state.date, R.days, G.start);
    renderLog(true);
  });
  bindLog();
  $('#log-empty').addEventListener('click', e => { if (e.target.closest('[data-go="plan"]')) go('plan'); });
  $('#body-form').addEventListener('submit', onBodySubmit);
  $('#progress-root').addEventListener('change', e => { if (e.target.id === 'p-ex') { state.progressEx = e.target.value; renderProgress(); } });
  $('#progress-root').addEventListener('click', e => {
    if (e.target.closest('[data-go="log"]')) { go('log'); return; }
    const g = e.target.closest('[data-pgrp]');
    if (g) {
      const fromTile = g.classList.contains('mrow');
      state.progressGroup = fromTile && state.progressGroup === g.dataset.pgrp ? 'all' : g.dataset.pgrp; state.progressEx = null; if (fromTile) ui.pexOpen = true; renderProgress();
      if (fromTile) { const t = $('#p-exercises'); if (t) t.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' }); }
      return;
    }
    const x = e.target.closest('[data-pex]');
    if (x) {
      state.progressEx = state.progressEx === x.dataset.pex ? null : x.dataset.pex; renderProgress();
      const r = document.querySelector('[data-pex="' + CSS.escape(x.dataset.pex) + '"]'); if (r) r.scrollIntoView({ behavior: 'auto', block: 'nearest' });
    }
  });
  document.addEventListener('toggle', e => { const d = e.target; if (d.matches && d.matches('details[data-acc="pex"]')) { ui.pexOpen = d.open; if (!d.open && state.progressGroup !== 'all') { state.progressGroup = 'all'; state.progressEx = null; } } if (d.matches && d.matches('details[data-acc="entries"]')) ui.entriesOpen = d.open; }, true);
  $('#body-root').addEventListener('click', onBodyClick);
  $('#setup-root').addEventListener('submit', onSetupSubmit);
  $('#setup-root').addEventListener('change', e => { if (e.target.name === 'dir') syncSetupDir(); if (e.target.name === 'bu') $('#su-wl').textContent = 'Current weight (' + e.target.value + ')'; });
  bindPlanEditor();
  bindLibrary();
  bindHistory();
  bindTimer(); bindLightDay(); bindRate(); bindApp(); bindAuth(); bindZones(); bindIntervals(); bindPlanBuilder(); bindWarmup(); bindColours(); bindCues(); bindTransfer(); bindLayout(); bindHowTo();
  const topEl = $('#top');
  window.addEventListener('scroll', () => {
    const y = window.scrollY, on = topEl.classList.contains('scrolled');
    if (!on && y > 140) topEl.classList.add('scrolled');
    else if (on && y < 24) topEl.classList.remove('scrolled');
  }, { passive: true });
  // Phones keep pages open for days: when the date changes, follow it (unless a date was picked on purpose).
  const rollDay = () => {
    const t = todayIso(); if (t === state.today) return;
    const wasToday = !state.dateManual && state.date === state.today;
    state.today = t; $('#b-date').value = t;
    if (wasToday) { state.date = t; state.dayManual = false; if (state.role) state.day = pickDay(state.sessions, state.date, R.days, G.start); }
    renderHeader(); if (state.view === 'log' && !editingLog()) renderLog(true); else if (state.view === 'progress') renderProgressPane();
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { rollDay(); if (timer.end) tick(); } });
  setInterval(rollDay, 60000);
  let rt = null;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (state.view === 'progress') renderProgressPane(); }, 150); });
}
function hashView() { const h = (location.hash || '').replace('#', ''); return HASHES.indexOf(h) !== -1 ? h : 'log'; }
function go(v) { location.hash = '#' + v; setView(v); }
function showSection(id) { ['loading', 'welcome', 'setup', 'log', 'progress', 'plan', 'profile'].forEach(n => $('#view-' + n).classList.toggle('on', n === id)); }
function setView(v) {
  $('#top').classList.toggle('off', state.mode === 'welcome');
  const nonav = state.mode === 'welcome' || !allLoaded() || !state.role || needsSetup();
  document.body.classList.toggle('nonav', nonav);
  if (state.mode === 'welcome') { state.view = 'welcome'; showSection('welcome'); renderWelcome(); return; }
  if (!allLoaded() || !state.role) { state.view = 'loading'; showSection('loading'); $('#top').classList.add('bare'); return; }
  if (needsSetup()) { state.view = 'setup'; showSection('setup'); $('#top').classList.add('bare'); $('#brand').innerHTML = '<span class="b1">Forti</span><span>lean</span>'; $('#week-pill').hidden = true; renderSetup(); return; }
  $('#top').classList.remove('bare');
  // Body and Achievements live inside Progress now.
  if (v === 'body' || v === 'achievements') { ui.ptab = v === 'body' ? 'body' : 'ach'; v = 'progress'; }
  if (v !== 'log' && ui.focus) ui.focus = false;
  const changed = state.view !== v;
  state.view = v;
  showSection(v);
  // Cards fade up one after another when you open a tab (not on every refresh).
  if (changed) { const rootEl = $('#' + v + '-root'); if (rootEl) { rootEl.classList.remove('stagger'); void rootEl.offsetWidth; rootEl.classList.add('stagger'); clearTimeout(rootEl._st); rootEl._st = setTimeout(() => rootEl.classList.remove('stagger'), 800); } }
  setTitle(v);
  VIEWS.forEach(n => $('#tab-' + n).setAttribute('aria-selected', String(n === v)));
  if (v === 'log') renderLog(true); else if (v === 'progress') renderProgressPane(); else if (v === 'profile') renderProfile(); else renderPlan();
  applyFocus();
}
function setTitle(v) {
  const nm = state.profile && state.profile.name;
  $('#brand').textContent = v === 'log' ? (nm ? 'Hi, ' + nm : 'Today') : TITLES[v] || 'Fortilean';
  $('#week-pill').hidden = true;
}
function render() {
  migrateFinishers();
  applyRole(); refreshBodyKg();
  renderHeader(); renderNotice();
  $('#tab-plan').hidden = !state.role; $('#tab-profile').hidden = !state.role;
  if (state.role && !state.dayManual) state.day = pickDay(state.sessions, state.date, R.days, G.start);
  setView(state.view === 'loading' || state.view === 'setup' || state.view === 'welcome' ? hashView() : state.view);
}

// ---------- notice ----------
function localCount() {
  const d = lsGet(LS_MEMBER); if (!d) return 0;
  return Object.keys(d.sessions || {}).filter(k => hasLogged(d.sessions[k])).length + Object.keys(d.body || {}).length;
}
function renderNotice() {
  const el = $('#notice');
  if (STANDALONE) {
    const n = signedIn() && allLoaded() && state.profile && ui.migrated ? localCount() : 0;
    el.innerHTML = (ui.flash ? '<div class="banner" role="status">' + esc(ui.flash) + '</div>' : '')
      + (n ? '<div class="banner warn"><b>' + n + ' entr' + (n === 1 ? 'y is' : 'ies are') + ' on this phone only.</b> <button type="button" class="btn" id="migrate" style="height:32px;margin-left:6px">Add to my account</button></div>' : '');
    return;
  }
  el.innerHTML = ui.flash ? '<div class="banner" role="status">' + esc(ui.flash) + '</div>' : '';
}
async function migrateLocal(btn) {
  const d = lsGet(LS_MEMBER); if (!d) return;
  btn.disabled = true; btn.textContent = 'Moving…';
  const jobs = [];
  if (d.profile && !state.profile) jobs.push([base(), d.profile]);
  Object.keys(d.sessions || {}).forEach(k => { if (!state.sessions[k] && hasLogged(d.sessions[k])) jobs.push([sessPath(k), d.sessions[k]]); });
  Object.keys(d.body || {}).forEach(k => { if (!state.body[k]) jobs.push([bodyPath(k), d.body[k]]); });
  try {
    for (const j of jobs) { await writeDoc(j[0], j[1]); await sleep(150); }
    try { localStorage.removeItem(LS_MEMBER); } catch (e) {}
    $('#notice').innerHTML = '<div class="banner">Moved ' + jobs.length + ' item' + (jobs.length === 1 ? '' : 's') + ' to your synced log.</div>';
  } catch (e) { btn.disabled = false; btn.textContent = 'Try again'; }
}

// ---------- header ----------
function renderHeader() {
  const brand = $('#brand');
  if (!state.role) brand.innerHTML = '<span class="b1">Forti</span><span>lean</span>';
  else { const nm = state.profile && state.profile.name; brand.innerHTML = (nm ? '<span class="b1"></span> ' : '<span class="b1">Training</span> ') + '<span>log</span>'; if (nm) brand.querySelector('.b1').textContent = nm + '’s'; }
  if (!state.role || !state.profile) return;
  const t = todayIso(); const wk = weekOf(t, G.start); const tw = totalWeeks(G);
  $('#week-pill').textContent = wk === 0 ? 'Starts ' + fmtDate(G.start, true) : wk > tw ? 'Past target date' : 'Week ' + wk + ' of ' + tw + (isDeload(t, G) ? ' · deload' : '');
  const u = bodyU();
  const ws = weighIns(state.body); const latest = ws[ws.length - 1];
  const cur = latest ? rollingAvg(ws, latest.date, 7) : null;
  const w = kg => String(Math.round(showW(kg) * 100) / 100);
  let label = '', right = '', pct = 0;
  if (G.startWeight == null && !latest) {
    label = '<button type="button" class="linklike" data-go="body"><b>Add your weight</b></button> to track your goal';
    const done = Math.min(tw, Math.max(0, wk)); right = 'Week ' + done + ' of ' + tw; pct = done / tw;
  } else if (G.direction === 'maintain' || G.goalWeight == null || G.startWeight == null) {
    label = '<b>Maintain' + (G.startWeight ? ' ' + w(G.startWeight) + ' ' + u : '') + '</b>, get stronger by ' + fmtDate(G.end);
    const done = Math.min(tw, Math.max(0, wk)); right = 'Week ' + done + ' of ' + tw; pct = done / tw;
  } else {
    const need = Math.abs(G.goalWeight - G.startWeight);
    const moved = cur == null ? 0 : Math.max(0, G.direction === 'gain' ? cur - G.startWeight : G.startWeight - cur);
    label = 'Goal <b>' + w(G.goalWeight) + ' ' + u + '</b>' + (G.goalBf ? ', ' + (G.direction === 'lose' ? '<' : '') + G.goalBf + '% fat' : '') + ' by ' + fmtDate(G.end);
    right = need && moved >= need ? 'Goal weight reached ✓' : fmt1(showW(moved)) + ' / ' + w(need) + ' ' + u + (G.direction === 'gain' ? ' gained' : ' lost');
    pct = need ? moved / need : 0;
  }
  // Past the target date: say so and point to where to set the next goal.
  if (G.end && t > G.end) { label = '<b>Goal date passed</b> (' + fmtDate(G.end) + ')'; right = 'Set a new goal in Profile'; }
  $('#goal-label').innerHTML = label;
  $('#goal-lost').textContent = right;
  $('#goal-fill').style.width = Math.min(100, pct * 100) + '%';
}
