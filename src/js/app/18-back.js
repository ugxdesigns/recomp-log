// ---------- System back button ----------
// One step back per press, innermost first. Returns true when it handled the press; false means "leave the app".
function handleBack() {
  // 0. The interval timer, then a badge pop-up
  if ($('#perm-screen')) { closePerms(); return true; }
  if (tourOpen()) { endTour(); return true; }
  if (paywallOpen()) { closePaywall(); return true; }
  if (howToOpen()) { closeHowTo(); return true; }
  if (wuOpen()) { wuDone(true); return true; }
  if (ivOpen()) { ivClose($('#iv [data-iv="close"]')); return true; }
  const ps = $('#plan-sheet'); if (ps && !ps.hidden) { closePlanSheet(); return true; }
  const cs = $('#choice-sheet'); if (cs && !cs.hidden) { closeChoice(); return true; }
  const bp = document.querySelector('.badge-pop'); if (bp && ui.badgePop) { ui.badgePop(); return true; }
  // 1. Anything sliding up over the screen
  const sheet = ['#lib-sheet', '#hist-sheet', '#day-sheet'].find(s => { const el = $(s); return el && !el.hidden; });
  if (sheet === '#lib-sheet') { closeLibrary(); return true; }
  if (sheet === '#hist-sheet') { closeHistory(); return true; }
  if (sheet === '#day-sheet') { closeDaySheet(); return true; }
  // 2. Welcome flow: sign-up / sign-in pages go back to the first welcome page
  if (state.mode === 'welcome') { if (ui.authPage && ui.authPage !== 'start') { ui.authPage = 'start'; ui.authBusy = false; render(); return true; } return false; }
  // 3. An exercise's Options drawer, or the exercise editor in Plan
  const openMore = Object.keys(ui.more || {}).find(k => ui.more[k]);
  if (state.view === 'log' && openMore) { ui.more = {}; renderLog(true); return true; }
  if (state.view === 'plan' && ui.editEx) { ui.editEx = null; renderPlan(); return true; }
  // 4. Workout: wrap-up → back to the exercises; one exercise at a time → the full list
  if (state.view === 'log' && ui.focus) {
    if (ui.wrap) { ui.wrap = false; const id = curFocusId(); if (id) focusOn(id); else renderLog(true); return true; }
    ui.focus = false; ui.pendingFocus = null; renderLog(true); window.scrollTo(0, 0); return true;
  }
  // 5. Other tabs go back to Today
  if (state.view && state.view !== 'log' && VIEWS.indexOf(state.view) !== -1) { go('log'); return true; }
  // 6. Today, scrolled down: back to the top first
  if (window.scrollY > 200) { window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); return true; }
  return false;
}
function bindBack() {
  if (NA && NA.onBack) NA.onBack(handleBack);
  // Desktop browsers (previews and tests): Escape acts like back when nothing else uses it.
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented && !/INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || '')) handleBack(); });
}
