// ---------- setup (first visit for family and friends) ----------
function renderSetup() {
  const root = $('#setup-root');
  if (root.dataset.ready) return;
  root.dataset.ready = '1';
  const end = addDays(weekStart(todayIso()), 83);
  root.innerHTML = '<div class="card"><div class="section-h"><h2>Set up your log</h2></div>'
    + (STANDALONE ? '<p style="margin:0 0 8px">Pick a goal and a starting routine. The log then suggests the weight and reps for every set, based on what you did last time.</p>' + '<p class="small muted" style="margin:0 0 14px">' + (signedIn() ? 'Your log is saved to your account.' : 'Everything stays on this phone.') + ' Have a backup file? <label class="linkbtn filebtn">Restore a backup<input type="file" accept=".json,application/json" data-app="restore"></label></p>' : '<p style="margin:0 0 14px">This page is shared, but what you log here is private to you. The person who shared it can’t see your entries.</p>')
    + '<form id="setup-form" class="stack" novalidate>'
    + '<label class="form2" style="display:block"><span class="lbl">Your name (optional, shown at the top)</span><input class="in" id="su-name" type="text" autocomplete="nickname" maxlength="30" style="height:40px"></label>'
    + '<fieldset class="fieldset"><legend>Your goal</legend><div class="tpls">'
    + BUILD_GOALS.map((g, i) => '<label class="tpl"><input type="radio" name="bgoal" value="' + g[0] + '"' + (i === 0 ? ' checked' : '') + '><div><b>' + esc(g[1]) + '</b><span>' + esc(GOAL_HINT[g[0]]) + '</span></div></label>').join('')
    + '</div></fieldset>'
    + '<fieldset class="fieldset"><legend>Body weight unit</legend><div class="radios"><label><input type="radio" name="bu" value="kg" checked>kg</label><label><input type="radio" name="bu" value="lb">lb</label></div></fieldset>'
    + '<div class="form2">'
    + '<label for="su-w"><span id="su-wl">Current weight (kg)</span><input id="su-w" type="text" inputmode="decimal" placeholder="70"></label>'
    + '<label for="su-tw" id="su-twl"><span>Target weight</span><input id="su-tw" type="text" inputmode="decimal" placeholder="optional"></label>'
    + '<label for="su-date">Target date<input id="su-date" type="date" value="' + end + '"></label>'
    + '<label for="su-bf">Target body fat % (optional)<input id="su-bf" type="text" inputmode="decimal" placeholder="optional"></label>'
    + '</div>'
    + '<fieldset class="fieldset"><legend>Your plan (you can change everything later on the Plan tab)</legend><div class="tpls">'
    + '<label class="tpl"><input type="radio" name="tpl" value="build" checked><div><b>Build a plan for me</b><span>Pick your days, equipment, time and cardio below.</span></div></label>'
    + Object.keys(TEMPLATES).map(k => '<label class="tpl"><input type="radio" name="tpl" value="' + k + '"><div><b>' + esc(TEMPLATES[k].label) + '</b><span>' + esc(TEMPLATES[k].blurb) + '</span></div></label>').join('')
    + '</div></fieldset>'
    + '<div id="su-build">' + builderHtml('su', BUILD_DEFAULT, false) + '</div>'
    + '<div><button class="btn" type="submit">Create my log</button></div>'
    + '<div class="status-line" id="su-status" aria-live="polite"></div>'
    + '</form></div>';
  syncBuilder('su');
}
function syncSetupDir() {
  const dir = GOAL_DIR[($('input[name="bgoal"]:checked') || {}).value] || 'lose';
  $('#su-twl').style.display = dir === 'maintain' ? 'none' : '';
}
function onSetupSubmit(e) {
  e.preventDefault();
  const st = $('#su-status');
  const bgoal = $('input[name="bgoal"]:checked').value, dir = GOAL_DIR[bgoal] || 'lose', bu = $('input[name="bu"]:checked').value, tpl = $('input[name="tpl"]:checked').value;
  const w = parseNum($('#su-w').value), tw = parseNum($('#su-tw').value), bf = parseNum($('#su-bf').value), date = $('#su-date').value;
  const wkg = toKg(w, bu), twkg = toKg(tw, bu);
  if (w == null || wkg < 30 || wkg > 250) { st.textContent = 'Enter your current weight in ' + bu + '.'; return; }
  if (dir !== 'maintain' && tw != null && (twkg < 30 || twkg > 250)) { st.textContent = 'That target weight looks off. Enter it in ' + bu + '.'; return; }
  if (dir === 'lose' && tw != null && twkg >= wkg) { st.textContent = 'For fat loss, the target weight should be below your current weight.'; return; }
  if (dir === 'gain' && tw != null && twkg <= wkg) { st.textContent = 'For building muscle, the target weight should be above your current weight.'; return; }
  const start = weekStart(todayIso());
  if (!date || date <= start) { st.textContent = 'Pick a target date in the future.'; return; }
  const p = {
    name: ($('#su-name').value || '').trim().slice(0, 30), bodyUnit: bu, deloadEvery: 6,
    goal: { direction: dir, startWeight: +wkg.toFixed(4), targetWeight: dir === 'maintain' || tw == null ? null : +twkg.toFixed(4), startDate: start, targetDate: date, targetBf: bf || null },
    routine: tpl === 'build' ? (function () { const o = builderVals('su', bgoal); return { template: 'build', build: o, days: buildPlan(o) }; })() : { template: tpl, days: clone(TEMPLATES[tpl].days) },
    settings: { inc: {}, units: {} }, createdAt: new Date().toISOString(),
  };
  state.profile = p; applyRole();
  if (state.mode === 'remote') save(base(), p, 0); else save('local/profile', p, 0);
  const today = todayIso();
  const entry = { date: today, weight: +wkg.toFixed(4), updatedAt: new Date().toISOString() };
  state.body = Object.assign({}, state.body); state.body[today] = entry;
  if (state.mode === 'remote') save(bodyPath(today), entry, 50); else save('local/body', entry, 50);
  state.dayManual = false;
  render();
  go(tpl === 'blank' ? 'plan' : 'log');
}
