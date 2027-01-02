// ---------- 1.5.0 · Plan builder: a plan from goal, days, equipment, time and cardio ----------
const BUILD_DEFAULT = { goal: 'recomp', days: 4, where: 'gym', mins: 60, cardio: 'z2', bench: true };
const GOAL_DIR = {}; BUILD_GOALS.forEach(g => { GOAL_DIR[g[0]] = g[2]; });
const GOAL_HINT = { recomp: 'Lose fat while keeping (or adding) muscle', muscle: 'Higher reps, more volume', strength: 'Heavier, lower reps', endurance: 'Lighter, more reps, shorter rests, more cardio', health: 'A bit of everything, easy to keep up' };
function radios(name, opts, cur, cls) {
  return '<div class="' + (cls || 'chips') + '" role="radiogroup">' + opts.map(o => '<label class="rchip"><input type="radio" name="' + name + '" value="' + o[0] + '"' + (String(o[0]) === String(cur) ? ' checked' : '') + '><span>' + esc(o[1]) + '</span></label>').join('') + '</div>';
}
// p: a prefix so the sign-up form and the Plan sheet don't clash. withGoal: ask the goal here too.
function builderHtml(p, v, withGoal) {
  v = Object.assign({}, BUILD_DEFAULT, v || {});
  return '<div class="builder" data-builder="' + p + '">'
    + (withGoal ? '<fieldset class="fieldset"><legend>What’s the plan for?</legend><div class="tpls">' + BUILD_GOALS.map(g => '<label class="tpl"><input type="radio" name="' + p + '-goal" value="' + g[0] + '"' + (g[0] === v.goal ? ' checked' : '') + '><div><b>' + esc(g[1]) + '</b><span>' + esc(GOAL_HINT[g[0]]) + '</span></div></label>').join('') + '</div></fieldset>' : '')
    + '<fieldset class="fieldset"><legend>Days a week</legend>' + radios(p + '-days', [2, 3, 4, 5, 6].map(n => [n, String(n)]), v.days) + '</fieldset>'
    + '<fieldset class="fieldset"><legend>Where you train</legend>' + radios(p + '-where', BUILD_WHERE, v.where, 'chips two') + '</fieldset>'
    + '<fieldset class="fieldset" data-bench-q' + (v.where === 'gym' ? ' hidden' : '') + '><legend>A bench, box or sturdy step?</legend>' + radios(p + '-bench', [['yes', 'Yes'], ['no', 'No']], v.bench === false ? 'no' : 'yes') + '<p class="muted small" style="margin:6px 0 0">For incline presses, step-ups and split squats. Without one, you get moves done on the floor.</p></fieldset>'
    + '<fieldset class="fieldset"><legend>Time per workout</legend>' + radios(p + '-mins', [[30, '30 min'], [45, '45 min'], [60, '60 min'], [75, '75 min']], v.mins) + '</fieldset>'
    + '<fieldset class="fieldset"><legend>Cardio</legend>' + radios(p + '-cardio', BUILD_CARDIO, v.cardio) + '<p class="muted small" style="margin:6px 0 0">Zone 2: easy walks or rides you can talk through. HIIT: short hard rounds with a timer.</p></fieldset>'
    + '<div class="bp-sum" id="' + p + '-sum" aria-live="polite"></div>'
    + '</div>';
}
function builderVals(p, goal) {
  const val = n => { const el = document.querySelector('input[name="' + p + '-' + n + '"]:checked'); return el ? el.value : null; };
  return { goal: goal || val('goal') || BUILD_DEFAULT.goal, days: +(val('days') || 4), where: val('where') || 'gym', mins: +(val('mins') || 60), cardio: val('cardio') || 'none', bench: val('bench') !== 'no' };
}
function builderPreview(o) {
  const days = buildPlan(o);
  return '<p class="small" style="margin:0 0 8px"><b>' + esc(buildSummary(o)) + '</b></p><ol class="bp-days">' + days.map(d => '<li><b>' + esc(d.name) + '</b><span class="muted small">' + esc(d.ex.map(e => e.name).join(' · ')) + '</span></li>').join('') + '</ol>';
}
function syncBuilder(p) {
  const el = document.getElementById(p + '-sum'); if (!el) return;
  const goal = p === 'su' ? (($('input[name="bgoal"]:checked') || {}).value) : null;
  const o = builderVals(p, goal), bq = document.querySelector('[data-builder="' + p + '"] [data-bench-q]'); if (bq) bq.hidden = o.where === 'gym';
  el.innerHTML = builderPreview(o);
}

// ---- Change my plan (Plan tab) ----
function openPlanSheet() {
  const rt = (state.profile && state.profile.routine) || {};
  const dir = (state.profile && state.profile.goal && state.profile.goal.direction) || 'lose';
  const v = Object.assign({}, BUILD_DEFAULT, { goal: dir === 'gain' ? 'muscle' : dir === 'maintain' ? 'strength' : 'recomp' }, rt.build || {});
  $('#plan-build').innerHTML = '<p class="muted small sheet-note">Answer a few questions and get a new set of days. Your goal weight and dates stay as they are.</p>'
    + builderHtml('pb', v, true)
    + '<p class="muted small">Your current days are replaced. Exercises in both plans carry on from your history; the rest stays under Progress.</p>'
    + '<div class="ed-actions"><button type="button" class="btn" data-pb="use">Use this plan</button><button type="button" class="btn ghost" data-sheet-close>Keep my plan</button></div>';
  syncBuilder('pb');
  const sh = $('#plan-sheet'); sh.hidden = false; document.body.classList.add('sheet-open');
  requestAnimationFrame(() => sh.classList.add('on'));
}
function closePlanSheet() {
  const sh = $('#plan-sheet'); if (sh.hidden) return;
  sh.classList.remove('on'); document.body.classList.remove('sheet-open');
  setTimeout(() => { sh.hidden = true; }, reduceMotion() ? 0 : 180);
}
function applyBuiltPlan(o) {
  if (state.readonly) return;
  const days = buildPlan(o), keep = {};
  days.forEach(d => d.ex.forEach(e => { keep[e.id] = true; }));
  const p = clone(state.profile), r = Object.assign({ days: [] }, p.routine);
  r.retired = (r.retired || []).filter(x => !keep[x.id]);
  (r.days || []).forEach(d => (d.ex || []).forEach(x => { if (!keep[x.id]) retire(r, x); }));
  r.days = days; r.template = 'build'; r.build = o;
  p.routine = r; saveProfile(p, 0);
  state.day = days[0].key; state.dayManual = false; ui.openDays = {}; ui.editEx = null; logSig = '';
  closePlanSheet(); renderPlan();
  ui.flash = 'New plan ready: ' + days.length + ' days.'; renderNotice();
  setTimeout(() => { ui.flash = ''; renderNotice(); }, 4000);
}
function bindPlanBuilder() {
  document.addEventListener('change', e => {
    const b = e.target.closest && e.target.closest('[data-builder]');
    if (b) syncBuilder(b.dataset.builder);
    if (e.target.name === 'bgoal') { syncSetupDir(); syncBuilder('su'); }
    if (e.target.name === 'tpl') { const bd = $('#su-build'); if (bd) bd.hidden = e.target.value !== 'build'; }
  });
  const sh = $('#plan-sheet');
  sh.addEventListener('click', e => {
    if (e.target.closest('[data-sheet-close]')) { closePlanSheet(); return; }
    const u = e.target.closest('[data-pb="use"]');
    if (u && arm(u, 'pb-use', 'Tap again to replace your days')) applyBuiltPlan(builderVals('pb'));
  });
  $('#plan-root').addEventListener('click', e => { if (e.target.closest('[data-ract="rebuild"]')) openPlanSheet(); });
}
