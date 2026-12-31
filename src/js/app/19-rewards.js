// ---------- 1.4.0 · Celebrations, badges and coming back ----------

// ---- Celebration burst: a short shower of coloured pieces (skipped with "Remove animations") ----
function celebrate(originEl) {
  if (reduceMotion() || !document.body.animate) return;
  const box = document.createElement('div'); box.className = 'burst'; box.setAttribute('aria-hidden', 'true');
  const r = originEl && originEl.getBoundingClientRect ? originEl.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 3, width: 0, height: 0 };
  const ox = r.left + r.width / 2, oy = r.top + r.height / 2;
  const colors = ['#2a63d4', '#55c48e', '#e2a640', '#f07b64', '#7ea4ff', '#ffffff'];
  for (let i = 0; i < 36; i++) {
    const p = document.createElement('i');
    p.style.left = ox + 'px'; p.style.top = oy + 'px'; p.style.background = colors[i % colors.length];
    box.appendChild(p);
    const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 160, rot = (Math.random() * 720 - 360) + 'deg';
    p.animate([
      { transform: 'translate(-50%,-50%) rotate(0)', opacity: 1 },
      { transform: 'translate(' + (Math.cos(a) * d - 4) + 'px,' + (Math.sin(a) * d - 60) + 'px) rotate(' + rot + ')', opacity: 1, offset: .55 },
      { transform: 'translate(' + (Math.cos(a) * d * 1.15 - 4) + 'px,' + (Math.sin(a) * d + 140) + 'px) rotate(' + rot + ')', opacity: 0 },
    ], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 1800);
  try { if (navigator.vibrate) navigator.vibrate([20, 40, 20]); } catch (e) {}
}

// ---- Badges: worked out from your log, so they survive reinstalls and sync with your account ----
function allWorkouts() {
  return Object.keys(state.sessions).map(k => state.sessions[k]).filter(s => s && s.date && hasLogged(s)).sort(byDate);
}
function totalBests() { let n = 0; allLifts().forEach(l => { n += l.bests.length; }); return n; }
function bestStreak() {
  const look = exLookup(), goal = weeklyGoal(), cw = weekOf(todayIso(), G.start) || 0;
  let best = 0, run = 0;
  for (let w = 1; w <= cw; w++) { if (weekStats(w, look).sessions >= goal) { run++; best = Math.max(best, run); } else if (w < cw) run = 0; }
  return best;
}
function liftedKg() {
  let v = 0; allWorkouts().forEach(s => Object.keys(s.ex || {}).forEach(id => (s.ex[id].sets || []).filter(isDoneSet).forEach(x => { if (x.w > 0 && R.ex[id] && !isAssist(R.ex[id])) v += toKg(x.w, x.u) * x.r; })));
  return v;
}
function comebacks() {
  const ws = allWorkouts(); let n = 0;
  for (let i = 1; i < ws.length; i++) if (daysBetween(ws[i - 1].date, ws[i].date) >= 10) n++;
  return n;
}
// Counted from workouts where a superset set was actually logged (marked at the time), so pairing exercises later doesn't count old workouts.
function supersetsDone() { return allWorkouts().filter(s => s.ssDone).length; }
// [id, icon, name, how to earn, progress fn → [have, need]]
const BADGES = [
  ['first', '🏁', 'First workout', 'Log your first workout', () => [allWorkouts().length, 1]],
  ['w10', '💪', '10 workouts', 'Log 10 workouts', () => [allWorkouts().length, 10]],
  ['w25', '🔩', '25 workouts', 'Log 25 workouts', () => [allWorkouts().length, 25]],
  ['w50', '🏋️', '50 workouts', 'Log 50 workouts', () => [allWorkouts().length, 50]],
  ['w100', '🏆', '100 workouts', 'Log 100 workouts', () => [allWorkouts().length, 100]],
  ['week', '✅', 'Full week', 'Hit your weekly workout goal', () => [bestStreak() >= 1 ? 1 : 0, 1]],
  ['s4', '🔥', '4-week streak', 'Hit your weekly goal 4 weeks in a row', () => [bestStreak(), 4]],
  ['s8', '🔥', '8-week streak', 'Hit your weekly goal 8 weeks in a row', () => [bestStreak(), 8]],
  ['s12', '🌋', '12-week streak', 'Hit your weekly goal 12 weeks in a row', () => [bestStreak(), 12]],
  ['b1', '⭐', 'New best', 'Beat a record on any exercise', () => [totalBests(), 1]],
  ['b25', '🌟', '25 new bests', 'Set 25 new bests', () => [totalBests(), 25]],
  ['b100', '💫', '100 new bests', 'Set 100 new bests', () => [totalBests(), 100]],
  ['t10', '🧱', '10 tonnes', 'Lift 10,000 kg in total', () => [Math.floor(liftedKg() / 1000), 10]],
  ['t100', '🏗️', '100 tonnes', 'Lift 100,000 kg in total', () => [Math.floor(liftedKg() / 1000), 100]],
  ['weigh10', '⚖️', 'Weigh-in habit', 'Log 10 weigh-ins', () => [weighIns(state.body).length, 10]],
  ['weigh50', '📉', 'Weigh-in pro', 'Log 50 weigh-ins', () => [weighIns(state.body).length, 50]],
  ['ss', '🔗', 'Superset', 'Finish a workout with a superset', () => [supersetsDone() ? 1 : 0, 1]],
  ['back', '↩️', 'Comeback', 'Train again after 10+ days off', () => [comebacks() ? 1 : 0, 1]],
  ['goal', '🎯', 'Goal weight', 'Reach your goal weight', () => { const ws = weighIns(state.body), l = ws[ws.length - 1]; const ok = l && G.goalWeight != null && G.startWeight != null && (G.direction === 'gain' ? l.weight >= G.goalWeight : l.weight <= G.goalWeight); return [ok ? 1 : 0, 1]; }],
];
function badgeState() {
  return BADGES.map(b => { let pr = [0, 1]; try { pr = b[4](); } catch (e) {} return { id: b[0], icon: b[1], name: b[2], how: b[3], have: Math.min(pr[0], pr[1]), need: pr[1], earned: pr[0] >= pr[1] }; });
}
const SEEN_KEY = 'recomp-badges-seen';
function seenBadges() { try { return JSON.parse(localStorage.getItem(SEEN_KEY) || 'null'); } catch (e) { return null; } }
function setSeen(ids) { try { localStorage.setItem(SEEN_KEY, JSON.stringify(ids)); } catch (e) {} }
function badgesCardHtml() {
  const bs = badgeState(), n = bs.filter(b => b.earned).length;
  return '<details class="card acc" data-acc="badges"' + (ui.badgesOpen ? ' open' : '') + '><summary><span><b>Badges</b><small>' + n + ' of ' + bs.length + ' earned</small></span></summary>'
    + '<div class="badges">' + bs.map(b => '<div class="badge' + (b.earned ? ' on' : '') + '" title="' + esc(b.how) + '"><span class="bd-ic" aria-hidden="true">' + b.icon + '</span><b>' + esc(b.name) + '</b><small>' + (b.earned ? 'Earned' : esc(b.how) + (b.need > 1 ? ' · ' + b.have + '/' + b.need : '')) + '</small>'
      + (!b.earned && b.need > 1 ? '<span class="bd-bar"><i style="width:' + Math.round(b.have / b.need * 100) + '%"></i></span>' : '') + '</div>').join('') + '</div></details>';
}
// Show a badge the first time it's earned. The first run only records what's already earned (no flood of old badges).
function checkBadges() {
  if (!state.profile || state.mode === 'welcome' || needsSetup()) return;
  const earned = badgeState().filter(b => b.earned);
  const seen = seenBadges();
  if (!seen) { setSeen(earned.map(b => b.id)); return; }
  const fresh = earned.filter(b => seen.indexOf(b.id) === -1);
  if (!fresh.length) return;
  setSeen(seen.concat(fresh.map(b => b.id)));
  showBadge(fresh);
}
function showBadge(list) {
  const el = document.createElement('div');
  el.className = 'badge-pop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Badge earned');
  const b = list[list.length - 1];  // the newest tier first (for example 25 workouts over 10)
  el.innerHTML = '<div class="bp-card"><div class="bp-ic" aria-hidden="true">' + b.icon + '</div><p class="bp-eyebrow">Badge earned' + (list.length > 1 ? ' · +' + (list.length - 1) + ' more' : '') + '</p><h3>' + esc(b.name) + '</h3><p class="muted">' + esc(b.how) + '</p>'
    + '<div class="bp-btns"><button type="button" class="btn" data-bp="ok">Nice</button><button type="button" class="btn ghost" data-bp="all">See all badges</button></div></div>';
  document.body.appendChild(el);
  requestAnimationFrame(() => { el.classList.add('on'); celebrate(el.querySelector('.bp-ic')); });
  const close = () => { el.classList.remove('on'); setTimeout(() => el.remove(), 250); };
  el.addEventListener('click', e => {
    const a = e.target.closest('[data-bp]'); if (!a && e.target !== el) return;
    close();
    if (a && a.dataset.bp === 'all') { ui.badgesOpen = true; go('profile'); setTimeout(() => { const c = document.querySelector('details[data-acc="badges"]'); if (c) c.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' }); }, 120); }
  });
  ui.badgePop = close;
}

// ---- Coming back: protect the streak, welcome back after a break ----
function nudgeHtml() {
  if (state.date !== todayIso() || ui.focus) return '';
  const ws = allWorkouts(), lastW = ws[ws.length - 1];
  const gap = lastW ? daysBetween(lastW.date, todayIso()) : null;
  const sess = state.sessions[sessKey()];
  if (sess && hasLogged(sess)) return '';
  if (gap != null && gap >= 7) return '<section class="card nudge" aria-label="Welcome back"><span class="ng-ic" aria-hidden="true">👋</span><div><b>Welcome back</b><small>It’s been ' + gap + ' days. Today’s weights are eased back so you can find your groove. Even a short workout counts.</small></div></section>';
  const sk = weekStreak(); if (sk.weeks < 2 || sk.thisMet) return '';
  const cw = weekOf(todayIso(), G.start) || 0; if (cw < 1) return '';
  const end = weekRange(cw, G.start)[1], left = daysBetween(todayIso(), end) + 1;
  const need = Math.max(0, sk.goal - weekStats(cw, exLookup()).sessions);
  if (!need || left > need + 2 || need > left) return '';  // only when it's close and still possible: no nagging
  return '<section class="card nudge warn" aria-label="Keep your streak"><span class="ng-ic" aria-hidden="true">🔥</span><div><b>Keep your ' + (sk.weeks) + '-week streak</b><small>' + need + ' more workout' + (need === 1 ? '' : 's') + ' by ' + fmtDate(end, true).replace(/^\w+ /, '') + '. You’ve got ' + left + ' day' + (left === 1 ? '' : 's') + '.' + '</small></div></section>';
}
function renderNudge() { const el = $('#nudge-card'); if (el) el.innerHTML = nudgeHtml(); }
