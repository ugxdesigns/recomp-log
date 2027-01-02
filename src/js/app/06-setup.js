// ---------- setup (first visit for family and friends) ----------
const su = { step: 1 };
const EXP = [['new', 'New to lifting', 'Form tips open the first time you do each exercise'], ['some', 'Some experience', 'A “How to” button on each exercise, closed'], ['pro', 'Experienced', 'No form tips']];
function renderSetup() {
  const root = $('#setup-root');
  if (root.dataset.ready) return;
  root.dataset.ready = '1'; su.step = 1;
  root.innerHTML = '<div class="card"><div class="su-top"><h2 id="su-h">Your goal</h2><span class="su-dots" aria-hidden="true"><i class="on"></i><i></i><i></i></span><span class="sr-only" id="su-stepsr">Step 1 of 3</span></div>'
    + '<form id="setup-form" class="stack" novalidate>'
    // Step 1: goal and experience
    + '<div class="su-step" data-su="1">'
    + (STANDALONE ? '<p class="small muted" style="margin:0">' + (signedIn() ? 'Your log is saved to your account.' : 'Everything stays on this phone.') + ' Have a backup file? <label class="linkbtn filebtn">Restore a backup<input type="file" accept=".json,application/json" data-app="restore"></label></p>' : '<p class="small muted" style="margin:0">This page is shared, but what you log here is private to you.</p>')
    + '<fieldset class="fieldset"><legend>What’s your goal?</legend><div class="tpls">'
    + BUILD_GOALS.map((g, i) => '<label class="tpl"><input type="radio" name="bgoal" value="' + g[0] + '"' + (i === 0 ? ' checked' : '') + '><div><b>' + esc(g[1]) + '</b><span>' + esc(GOAL_HINT[g[0]]) + '</span></div></label>').join('')
    + '</div></fieldset>'
    + '<fieldset class="fieldset"><legend>How much lifting have you done?</legend><div class="tpls">'
    + EXP.map((e, i) => '<label class="tpl"><input type="radio" name="exp" value="' + e[0] + '"' + (i === 1 ? ' checked' : '') + '><div><b>' + e[1] + '</b><span>' + e[2] + '</span></div></label>').join('')
    + '</div></fieldset></div>'
    // Step 2: plan
    + '<div class="su-step" data-su="2" hidden>'
    + '<div id="su-build">' + builderHtml('su', BUILD_DEFAULT, false) + '</div>'
    + '<details class="su-ready"><summary>Or pick a ready-made plan</summary><div class="tpls" style="margin-top:8px">'
    + '<label class="tpl"><input type="radio" name="tpl" value="build" checked><div><b>Build a plan for me</b><span>From your answers above</span></div></label>'
    + Object.keys(TEMPLATES).map(k => '<label class="tpl"><input type="radio" name="tpl" value="' + k + '"><div><b>' + esc(TEMPLATES[k].label) + '</b><span>' + esc(TEMPLATES[k].blurb) + '</span></div></label>').join('')
    + '</div></details></div>'
    // Step 3: about you (all optional but the unit)
    + '<div class="su-step" data-su="3" hidden>'
    + '<label class="form2" style="display:block"><span class="lbl">Your name (optional, shown at the top)</span><input class="in" id="su-name" type="text" autocomplete="nickname" maxlength="30" style="height:44px"></label>'
    + '<fieldset class="fieldset"><legend>Units</legend><p class="muted small" style="margin:-4px 0 8px">For your body weight and the weights you lift. You can change either later.</p><div class="chips">' + ['kg', 'lb'].map((u, i) => '<label class="rchip"><input type="radio" name="bu" value="' + u + '"' + (i === 0 ? ' checked' : '') + '><span>' + u + '</span></label>').join('') + '</div></fieldset>'
    + '<label class="form2" style="display:block" for="su-w"><span class="lbl" id="su-wl">Current weight (optional)</span><input class="in" id="su-w" type="text" inputmode="decimal" placeholder="e.g. 70" style="height:44px"></label>'
    + '<p class="small muted" style="margin:0">Your goal weight, body-fat goal and dates can be set any time in Profile. We’ll start with 12 weeks.</p></div>'
    + '<div class="su-nav"><button class="btn sec" type="button" data-su-back hidden>Back</button><button class="btn" type="submit" id="su-next">Next</button></div>'
    + '<div class="status-line" id="su-status" aria-live="polite"></div>'
    + '</form></div>';
  syncBuilder('su');
}
function suGo(n) {
  su.step = n;
  document.querySelectorAll('#setup-form .su-step').forEach(el => { el.hidden = +el.dataset.su !== n; });
  $('#su-h').textContent = ['Your goal', 'Your plan', 'About you'][n - 1];
  $('#su-stepsr').textContent = 'Step ' + n + ' of 3';
  document.querySelectorAll('.su-dots i').forEach((d, i) => d.classList.toggle('on', i < n));
  $('[data-su-back]').hidden = n === 1;
  $('#su-next').textContent = n === 3 ? 'Start' : 'Next';
  $('#su-status').textContent = '';
  if (n === 2) syncBuilder('su');
  window.scrollTo(0, 0); $('#su-h').focus && ($('#su-h').tabIndex = -1, $('#su-h').focus());
}
document.addEventListener('click', e => { if (e.target.closest('[data-su-back]')) suGo(Math.max(1, su.step - 1)); });
function syncSetupDir() {}
function onSetupSubmit(e) {
  e.preventDefault();
  if (su.step < 3) { suGo(su.step + 1); return; }
  const st = $('#su-status');
  const bgoal = $('input[name="bgoal"]:checked').value, dir = GOAL_DIR[bgoal] || 'lose', bu = $('input[name="bu"]:checked').value, tpl = ($('input[name="tpl"]:checked') || { value: 'build' }).value;
  const w = parseNum($('#su-w').value), wkg = w != null ? toKg(w, bu) : null;
  if (w != null && (wkg < 30 || wkg > 250)) { st.textContent = 'That weight looks off. Enter it in ' + bu + ', or leave it empty.'; return; }
  const exp = ($('input[name="exp"]:checked') || { value: 'some' }).value;
  setTipsPref(exp === 'new' ? 'new' : exp === 'pro' ? 'off' : 'button');
  const start = weekStart(todayIso()), date = addDays(start, 83);
  const p = {
    name: ($('#su-name').value || '').trim().slice(0, 30), bodyUnit: bu, deloadEvery: 6,
    goal: { direction: dir, startWeight: wkg != null ? +wkg.toFixed(4) : null, targetWeight: null, startDate: start, targetDate: date, targetBf: null }, experience: exp,
    routine: tpl === 'build' ? (function () { const o = builderVals('su', bgoal); return { template: 'build', build: o, days: buildPlan(o) }; })() : { template: tpl, days: clone(TEMPLATES[tpl].days) },
    settings: { inc: {}, units: {}, liftUnit: bu }, createdAt: new Date().toISOString(),
  };
  state.profile = p; applyRole();
  if (state.mode === 'remote') save(base(), p, 0); else save('local/profile', p, 0);
  if (wkg != null) {
    const today = todayIso();
    const entry = { date: today, weight: +wkg.toFixed(4), updatedAt: new Date().toISOString() };
    state.body = Object.assign({}, state.body); state.body[today] = entry;
    if (state.mode === 'remote') save(bodyPath(today), entry, 50); else save('local/body', entry, 50);
  }
  state.dayManual = false;
  render();
  go(tpl === 'blank' ? 'plan' : 'log');
  // Last step: notifications and Health Connect, each with a reason (skippable).
  tourQueue(); renameDone();
  setTimeout(async () => { await showPerms(); if (!$('#perm-screen')) maybeTour(); }, 400);
}
