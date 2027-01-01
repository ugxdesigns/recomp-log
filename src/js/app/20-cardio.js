// ---------- 1.5.0 · Cardio: heart-rate zones, heart rate from Health Connect, and the interval timer ----------

// ---- Zones: from Health Connect heart rate when it's connected, else by effort ----
function hrSet() { return settings().hr || {}; }
function myMaxHr() { const h = hrSet(); return maxHrFor(h.age, h.max); }
const HR_KEY = 'recomp-health-hr';
function hrOn() { try { return localStorage.getItem(HR_KEY) === '1'; } catch (e) { return false; } }
function hrFlag(v) { try { localStorage.setItem(HR_KEY, v ? '1' : '0'); } catch (e) {} }
function bpmText(lo, hi, max) { const a = zoneRange(lo, max), b = zoneRange(hi, max); return a && b ? a[0] + '–' + b[1] + ' bpm' : ''; }
// The line under a cardio or interval card: which zone to aim for, in heart rate if we can, always in effort.
function zoneLineHtml(ex) {
  const max = myMaxHr();
  if (ex.load === 'hiit') {
    const b = bpmText(4, 5, max);
    return '<div class="zone-line"><span class="zchip z4">Work · Zone 4–5</span><span>Hard: too out of breath to talk' + (b ? ' (' + b + ')' : '') + '. Easy parts: catch your breath.</span></div>';
  }
  if (ex.load !== 'cardio' || !ex.zone) return '';
  const Z = ZONES[ex.zone - 1]; if (!Z) return '';
  const b = bpmText(ex.zone, ex.zone, max);
  return '<div class="zone-line"><span class="zchip z' + ex.zone + '">' + Z[1] + ' · ' + Z[2] + '</span><span>' + esc(Z[3]) + (b ? ' Aim for ' + b + '.' : '') + '</span></div>';
}
function minsTxt(s) { const m = Math.round(s / 60); return m < 1 && s > 0 ? 'under a minute' : m + ' min'; }
// After the workout: heart rate read from Health Connect (a watch or band), or a way to check again.
function hrLineHtml(ex, c) {
  if (ex.load !== 'cardio' && ex.load !== 'hiit') return '';
  const sess = state.sessions[sessKey()], rec = sess && sess.ex && sess.ex[ex.id] && sess.ex[ex.id].hr;
  if (!c.doneN) return '';
  if (rec && rec.avg) {
    const z = rec.zones || [], tgt = ex.load === 'hiit' ? (z[4] || 0) + (z[5] || 0) : ex.zone ? z[ex.zone] || 0 : null;
    const zt = tgt == null || !myMaxHr() ? '' : ' · ' + minsTxt(tgt) + ' in ' + (ex.load === 'hiit' ? 'Zones 4–5' : 'Zone ' + ex.zone);
    return '<div class="hr-line"><span aria-hidden="true">♥</span> Avg ' + rec.avg + ' bpm · max ' + rec.max + zt + (myMaxHr() ? '' : ' · <button type="button" class="linklike" data-go="profile">Add your age</button> for zone times') + '</div>';
  }
  if (!(NA && NA.health) || !hrOn()) return '';
  if (rec && rec.none) return '<div class="hr-line muted">No heart rate in Health Connect for this yet. Watches can take a few minutes to sync. <button type="button" class="linklike" data-hrfetch="' + esc(ex.id) + '">Check again</button></div>';
  return '<div class="hr-line muted"><button type="button" class="linklike" data-hrfetch="' + esc(ex.id) + '">Get heart rate from Health Connect</button></div>';
}
// Read heart rate for one cardio or interval exercise. The time window is saved when it's logged.
async function fetchHr(exId) {
  const sess = state.sessions[sessKey()], e = sess && sess.ex && sess.ex[exId], win = e && e.hrWin;
  if (!win || !(NA && NA.health) || !hrOn()) return;
  if (!(await NA.healthHrCheck())) { hrFlag(false); renderZonesCard(); renderLog(true); return; }
  const xs = await NA.healthHr(win.start - 60000, win.end + 60000);
  const sum = hrSummary(xs, win.start, win.end, myMaxHr());
  updateSession(s => { if (!s.ex[exId]) return; s.ex[exId] = Object.assign({}, s.ex[exId], { hr: sum ? Object.assign(sum, { at: Date.now() }) : { none: true, at: Date.now() } }); });
  renderLog(true);
}
// Called when a cardio or interval exercise is logged: remember its time window, then look for heart rate.
function cardioLogged(ex, start, end) {
  updateSession(s => { if (s.ex[ex.id]) s.ex[ex.id] = Object.assign({}, s.ex[ex.id], { hrWin: { start: start, end: end } }); });
  // Watches sync to Health Connect with a delay: look now, and once more a minute later.
  if (NA && NA.health && hrOn()) { fetchHr(ex.id); setTimeout(() => { const s = state.sessions[sessKey()], r = s && s.ex && s.ex[ex.id] && s.ex[ex.id].hr; if (!r || r.none) fetchHr(ex.id); }, 60000); }
}

// ---- Profile card: age or max heart rate, and heart rate from Health Connect ----
const hrUi = { status: '', busy: false };
function zonesCardHtml() {
  const h = hrSet(), max = myMaxHr();
  const zones = max ? '<div class="zone-grid">' + ZONES.map(z => { const r = zoneRange(z[0], max); return '<div class="zg z' + z[0] + '"><b>' + z[1] + '</b><span class="num">' + r[0] + '–' + r[1] + '</span><small>' + z[2] + '</small></div>'; }).join('') + '</div>' : '';
  const hc = NA && NA.health
    ? (hrOn() ? '<div class="set-line"><div><b>Heart rate from Health Connect</b><small>On. After cardio and intervals, your average, max and time in zone come from your watch or band.</small></div><button type="button" class="btn ghost" data-hrs="off">Stop</button></div>'
      : '<div class="set-line"><div><b>Heart rate from Health Connect</b><small>Wear a watch or band that saves to Health Connect? See your time in each zone after cardio. Read-only.</small></div><button type="button" class="btn" data-hrs="on"' + (hrUi.busy ? ' disabled' : '') + '>Connect</button></div>')
    : '';
  return '<details class="card acc" data-acc="zones"' + (ui.zonesOpen ? ' open' : '') + '><summary><span><b>Heart-rate zones</b><small>' + (max ? 'Max ' + max + ' bpm' + (h.max ? '' : ', estimated from age') : 'Add your age to see zones in bpm') + (hrOn() ? ' · Health Connect on' : '') + '</small></span></summary><div class="stack" style="margin-top:12px">'
    + '<p class="small muted" style="margin:0">Without a heart-rate monitor, zones go by effort: Zone 2 is when you can still talk in full sentences.</p>'
    + '<div class="form2"><label>Age<input class="in" data-hrs-age inputmode="numeric" value="' + (h.age || '') + '" placeholder="optional"></label>'
    + '<label>Max heart rate, if you know it<input class="in" data-hrs-max inputmode="numeric" value="' + (h.max || '') + '" placeholder="' + (max && !h.max ? max : 'optional') + '"></label></div>'
    + zones + hc
    + (hrUi.status ? '<p class="small muted" role="status" style="margin:0">' + esc(hrUi.status) + '</p>' : '')
    + '</div></details>';
}
function renderZonesCard() { const el = document.querySelector('details[data-acc="zones"]'); if (el) el.outerHTML = zonesCardHtml(); }
function bindZones() {
  document.addEventListener('toggle', e => { const d = e.target; if (d.matches && d.matches('details[data-acc="zones"]')) ui.zonesOpen = d.open; }, true);
  document.addEventListener('change', e => {
    const t = e.target; if (!t.matches || !t.matches('[data-hrs-age],[data-hrs-max]') || state.readonly) return;
    const v = parseInt(t.value, 10), isAge = t.hasAttribute('data-hrs-age');
    updateSettings(st => { st.hr = Object.assign({}, st.hr); const k = isAge ? 'age' : 'max'; const ok = isAge ? v >= 10 && v <= 100 : v >= 120 && v <= 230; if (ok) st.hr[k] = v; else delete st.hr[k]; });
    ui.zonesOpen = true; renderZonesCard(); logSig = '';
  });
  document.addEventListener('click', async e => {
    const f = e.target.closest('[data-hrfetch]'); if (f) { f.disabled = true; f.textContent = 'Checking…'; fetchHr(f.dataset.hrfetch); return; }
    const b = e.target.closest('[data-hrs]'); if (!b) return;
    if (b.dataset.hrs === 'off') { hrFlag(false); hrUi.status = 'Stopped. To remove the access fully, use Manage in Health Connect under Progress → Body.'; ui.zonesOpen = true; renderZonesCard(); return; }
    hrUi.busy = true; hrUi.status = ''; renderZonesCard();
    const av = await NA.healthAvailable();
    if (!(av && av.available)) { hrUi.busy = false; hrUi.status = 'Health Connect isn’t available on this phone. On Android 13 or older, install it from the Play Store.'; renderZonesCard(); return; }
    const ok = await NA.healthHrConnect(); hrUi.busy = false;
    hrFlag(ok); hrUi.status = ok ? 'Connected. Heart rate shows on cardio and intervals once you log them.' : 'No access given. You can allow heart rate for Recomp Log in Health Connect.';
    ui.zonesOpen = true; renderZonesCard(); logSig = '';
  });
}

// ---- Interval timer (HIIT): get ready, then work and easy, round after round ----
const IV_LEAD = 10;
const iv = { exId: null, on: 30, off: 60, rounds: 8, start: 0, real: 0, paused: 0, t: null, last: '' };
function ivPhases() {
  const out = [{ kind: 'ready', len: IV_LEAD, round: 0 }];
  for (let r = 1; r <= iv.rounds; r++) { out.push({ kind: 'work', len: iv.on, round: r }); if (r < iv.rounds) out.push({ kind: 'easy', len: iv.off, round: r }); }
  return out;
}
function ivTotal() { return ivPhases().reduce((a, p) => a + p.len, 0); }
function ivNow() { return iv.paused || Date.now(); }
function ivAt(ms) {
  const ph = ivPhases(); let t = Math.max(0, (ms - iv.start) / 1000), acc = 0;
  for (let i = 0; i < ph.length; i++) { if (t < acc + ph[i].len) return { i: i, p: ph[i], left: acc + ph[i].len - t, into: t - acc, el: t }; acc += ph[i].len; }
  return { i: ph.length, p: null, left: 0, into: 0, el: acc };
}
function ivSave() { try { if (iv.exId) localStorage.setItem('recomp-iv', JSON.stringify({ exId: iv.exId, on: iv.on, off: iv.off, rounds: iv.rounds, start: iv.start, real: iv.real, paused: iv.paused, key: sessKey() })); else localStorage.removeItem('recomp-iv'); } catch (e) {} }
function ivBeep(work) {
  try {
    if (!timer.sound) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    timer.audio = timer.audio || new AC(); const ctx = timer.audio; const at = ctx.currentTime + 0.02;
    (work ? [0, 0.18] : [0]).forEach(d => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = work ? 1175 : 660; g.gain.setValueAtTime(0.0001, at + d); g.gain.exponentialRampToValueAtTime(0.7, at + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + d + 0.16); o.connect(g); g.connect(ctx.destination); o.start(at + d); o.stop(at + d + 0.18); });
  } catch (e) {}
}
// Lock screen: counts down to the end; an alert at every switch so it works with the screen off.
function ivNative() {
  if (!(NA && NA.native && NA.intervalStart)) return;
  if (iv.paused) { NA.intervalStop(); return; }
  const ph = ivPhases(), list = []; let at = iv.start;
  ph.forEach(p => { at += p.len * 1000; });
  const end = at; at = iv.start;
  ph.forEach((p, i) => { at += p.len * 1000; const nx = ph[i + 1]; if (nx) list.push({ at: at, title: nx.kind === 'work' ? 'Go! Round ' + nx.round + ' of ' + iv.rounds : 'Easy', body: nx.kind === 'work' ? nx.len + ' s hard' : nx.len + ' s to catch your breath' }); else list.push({ at: at, title: 'Intervals done', body: 'Open Recomp Log to log your rounds' }); });
  NA.intervalStart(end, iv.rounds + ' rounds · ' + iv.on + ' s on, ' + iv.off + ' s off', list);
}
function ivRoundsDone() {
  const a = ivAt(ivNow());
  if (!a.p) return iv.rounds;
  const full = a.p.kind === 'work' ? a.p.round - 1 : a.p.kind === 'easy' ? a.p.round : 0;
  return full + (a.p.kind === 'work' && a.into >= iv.on * 0.5 ? 1 : 0);
}
function openIntervals(exId, rounds) {
  const ex = R.ex[exId]; if (!ex) return;
  hideTimer();
  Object.assign(iv, { exId: exId, on: ex.on || 30, off: ex.off || 60, rounds: Math.max(1, rounds || ex.lo || 8), start: Date.now(), real: Date.now(), paused: 0, last: '' });
  try { const AC = window.AudioContext || window.webkitAudioContext; if (AC) { timer.audio = timer.audio || new AC(); if (timer.audio.state === 'suspended') timer.audio.resume(); } } catch (e) {}
  ivSave(); ivShow(); ivNative(); ivTick();
}
function ivShow() {
  const el = $('#iv'); el.hidden = false; document.body.classList.add('iv-open');
  $('#iv-name').textContent = (R.ex[iv.exId] && R.ex[iv.exId].name) || 'Intervals';
  requestAnimationFrame(() => el.classList.add('on'));
  const f = el.querySelector('[data-iv="pause"]'); if (f) f.focus();
}
function ivHide() {
  clearTimeout(iv.t); const el = $('#iv'); el.classList.remove('on', 'work', 'easy', 'ready'); el.hidden = true; document.body.classList.remove('iv-open');
  if (NA && NA.native && NA.intervalStop) NA.intervalStop();
  iv.exId = null; ivSave();
}
function ivTick() {
  clearTimeout(iv.t); if (!iv.exId) return;
  const a = ivAt(ivNow()), el = $('#iv');
  if (!a.p) { ivFinish(); return; }
  const key = a.i + ':' + a.p.kind;
  if (key !== iv.last) {
    if (iv.last) { ivBeep(a.p.kind === 'work'); try { if (navigator.vibrate) navigator.vibrate(a.p.kind === 'work' ? [250, 100, 250] : [400]); } catch (e) {} }
    iv.last = key;
    $('#iv-sr').textContent = a.p.kind === 'work' ? 'Go. Round ' + a.p.round + ' of ' + iv.rounds : a.p.kind === 'easy' ? 'Easy' : 'Get ready';
  }
  el.classList.toggle('work', a.p.kind === 'work'); el.classList.toggle('easy', a.p.kind === 'easy'); el.classList.toggle('ready', a.p.kind === 'ready');
  const max = myMaxHr();
  $('#iv-phase').textContent = a.p.kind === 'work' ? 'Work' : a.p.kind === 'easy' ? 'Easy' : 'Get ready';
  $('#iv-round').textContent = a.p.kind === 'ready' ? iv.rounds + ' rounds · ' + iv.on + ' s on, ' + iv.off + ' s off' : 'Round ' + a.p.round + ' of ' + iv.rounds;
  $('#iv-clock').textContent = fmtClock(a.left);
  $('#iv-hint').textContent = a.p.kind === 'work' ? 'Hard: too out of breath to talk' + (max ? ' · ' + bpmText(4, 5, max) : '') : a.p.kind === 'easy' ? 'Easy pace: catch your breath' + (max ? ' · under ' + zoneRange(2, max)[1] + ' bpm' : '') : 'First round starts in ' + Math.ceil(a.left) + ' s';
  $('#iv-fill').style.width = Math.min(100, a.el / ivTotal() * 100) + '%';
  $('#iv-total').textContent = 'Total left ' + fmtClock(ivTotal() - a.el);
  const pb = el.querySelector('[data-iv="pause"]'); pb.textContent = iv.paused ? 'Resume' : 'Pause'; pb.setAttribute('aria-pressed', String(!!iv.paused));
  if (!iv.paused) iv.t = setTimeout(ivTick, 200);
}
// Finish: log the rounds done on the card, then look for heart rate over the whole session.
function ivFinish() {
  const exId = iv.exId, n = ivRoundsDone(), start = iv.real, end = Date.now();
  ivHide();
  const ex = R.ex[exId]; if (!ex || !n) return;
  ui.expanded[exId] = true; renderLog(true);
  if (ui.focus) focusOn(exId);
  const card = document.querySelector('#log-cards [data-card="' + CSS.escape(exId) + '"]'); if (!card) return;
  const row = Array.from(card.querySelectorAll('.set-row')).find(r => !r.classList.contains('done') && !r.classList.contains('skipset'));
  if (!row) return;
  row.querySelector('[data-f="r"]').value = n;
  ui.ivWin = { start: start, end: end };
  row.querySelector('[data-done]').click();
}
function bindIntervals() {
  $('#iv').addEventListener('click', e => {
    const b = e.target.closest('[data-iv]'); if (!b || !iv.exId) return;
    const a = b.dataset.iv;
    if (a === 'pause') { if (iv.paused) { iv.start += Date.now() - iv.paused; iv.paused = 0; } else iv.paused = Date.now(); ivSave(); ivNative(); ivTick(); }
    else if (a === 'more') { iv.rounds++; ivSave(); ivNative(); ivTick(); }
    else if (a === 'finish') ivFinish();
    else if (a === 'close') ivClose(b);
  });
  document.addEventListener('click', e => {
    const s = e.target.closest('[data-ivstart]'); if (!s) return;
    const card = s.closest('[data-card]'), r = card && card.querySelector('.set-row:not(.done) [data-f="r"]');
    const n = r ? parseInt(r.value || r.placeholder, 10) : null;
    openIntervals(s.dataset.ivstart, n > 0 ? n : null);
  });
}
// Pick up a session that was running when the app closed (once the log has loaded).
function ivRestore() {
  try {
    const t = JSON.parse(localStorage.getItem('recomp-iv') || 'null');
    if (t && t.exId && R.ex[t.exId] && t.key === sessKey()) {
      Object.assign(iv, t, { last: '' });
      if (iv.paused || ivAt(Date.now()).p) { ivShow(); ivTick(); } else ivFinish();
    }
  } catch (e) {}
}
// Close without logging. Asks first once it's under way.
function ivClose(btn) {
  if (ivAt(ivNow()).el > 15 && btn && !arm(btn, 'iv-close', 'Tap again to stop without logging')) return true;
  ivHide(); return true;
}
function ivOpen() { return !!iv.exId && !$('#iv').hidden; }
