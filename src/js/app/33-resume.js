// ---------- 2.0 · Coming back to the app: open cards start closed ----------
// After the app has been closed or in the background for a while, every card, list and sheet that was left open is
// folded again, so the app always opens tidy. A workout in progress keeps its place (only the extras around it close).
const RESUME_AFTER = 30 * 1000;
let hiddenAt = 0;
function collapseAll() {
  ['appOpen', 'badgesOpen', 'entriesOpen', 'goalOpen', 'helpOpen', 'howOpen', 'pexOpen', 'remOpen', 'zonesOpen'].forEach(k => { ui[k] = false; });
  ui.rowOpen = ''; ui.openDays = {}; ui.editEx = null; ui.barOpen = {}; ui.padOpen = {}; ui.more = {}; ui.cues = {};
  state.progressEx = null; state.progressGroup = 'all';
  if (!ui.focus) ui.expanded = {};
  // Sheets slide away; the paywall and the tour are left alone (they close themselves).
  if (typeof closeChoice === 'function') closeChoice();
  if (typeof closeDaySheet === 'function') closeDaySheet();
  document.querySelectorAll('details[open]').forEach(d => { if (!d.closest('#tour, #pro-sheet, .ex-edit')) d.open = false; });
  if (state.profile && state.role) render();
}
function bindResume() {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (hiddenAt && Date.now() - hiddenAt >= RESUME_AFTER) collapseAll();
    hiddenAt = 0;
  });
}
