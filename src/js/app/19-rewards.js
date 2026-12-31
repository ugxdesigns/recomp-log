// ---------- Celebrations, achievements (1.5.0: 44 in five groups) and coming back ----------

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
// Everything the achievements need, worked out once per check.
function achStats() {
  const ws = allWorkouts(), look = exLookup(), bw = bodyKgNow();
  const S = { workouts: ws.length, sets: 0, cardioMin: 0, tried: {}, kb: false, hiit: false, z2: false, sq: 0, bench: 0, dl: 0, pu: 0, months: {}, weeks: {} };
  ws.forEach(s => {
    const mo = s.date.slice(0, 7); S.months[mo] = (S.months[mo] || 0) + 1;
    const wk = weekStart(s.date), groups = S.weeks[wk] = S.weeks[wk] || {};
    Object.keys(s.ex || {}).forEach(id => {
      const ex = look[id], sets = loggedSets(s.ex[id].sets); if (!ex || !sets.length) return;
      S.sets += sets.length; S.tried[baseIdOf(id)] = 1; groups[muscleOf(ex)] = 1;
      const nm = String(ex.name || '').toLowerCase();
      if (ex.load === 'kb') S.kb = true;
      if (ex.load === 'hiit') { S.hiit = true; sets.forEach(x => { S.cardioMin += x.r * ((ex.on || 30) + (ex.off || 60)) / 60; }); }
      if (ex.load === 'cardio') { sets.forEach(x => { S.cardioMin += x.r; }); if (ex.zone === 2) S.z2 = true; }
      if (ex.load === 'bw' && /pull-?up|chin-?up/.test(nm) && !/assist/.test(nm)) sets.forEach(x => { if (!(x.w < 0)) S.pu = Math.max(S.pu, x.r); });
      if (ex.load === 'barbell' && bw > 0) {
        const top = Math.max.apply(null, sets.map(x => toKg(x.w || 0, x.u)));
        if (/squat/.test(nm)) S.sq = Math.max(S.sq, top / bw);
        if (/bench press/.test(nm)) S.bench = Math.max(S.bench, top / bw);
        if (/deadlift/.test(nm) && !/romanian|stiff|single/.test(nm)) S.dl = Math.max(S.dl, top / bw);
      }
    });
  });
  S.bestMonth = Math.max.apply(null, [0].concat(Object.keys(S.months).map(k => S.months[k])));
  const need = ['chest', 'back', 'shoulders', 'arms', 'quads', 'hams', 'core'];
  S.allGroups = Object.keys(S.weeks).some(k => need.every(g => S.weeks[k][g]));
  S.tried = Object.keys(S.tried).length;
  S.streak = bestStreak(); S.bests = totalBests(); S.tonnes = liftedKg() / 1000; S.ss = supersetsDone(); S.back = comebacks();
  const wi = weighIns(state.body); S.weighs = wi.length;
  const wkW = {}; wi.forEach(e => { const k = weekStart(e.date); wkW[k] = (wkW[k] || 0) + 1; });
  S.weighWeek = Math.max.apply(null, [0].concat(Object.keys(wkW).map(k => wkW[k])));
  const l = wi[wi.length - 1];
  S.goal = !!(l && G.goalWeight != null && G.startWeight != null && (G.direction === 'gain' ? l.weight >= G.goalWeight : l.weight <= G.goalWeight));
  const bfs = Object.keys(state.body).map(k => state.body[k]).filter(e => e && e.bf > 0).sort(byDate), lb = bfs[bfs.length - 1];
  S.bfGoal = !!(lb && G.goalBf && lb.bf <= G.goalBf);
  return S;
}
const ACH_CATS = [['consistency', 'Consistency'], ['strength', 'Strength'], ['volume', 'Volume'], ['explorer', 'Explorer'], ['body', 'Body']];
const one = b => [b ? 1 : 0, 1];
// [id, category, level (0 single, 1 bronze, 2 silver, 3 gold), icon, name, how to earn, progress from stats → [have, need]]
const BADGES = [
  ['first', 'consistency', 0, '🏁', 'First workout', 'Log your first workout', S => [S.workouts, 1]],
  ['w10', 'consistency', 1, '💪', '10 workouts', 'Log 10 workouts', S => [S.workouts, 10]],
  ['w25', 'consistency', 1, '🔩', '25 workouts', 'Log 25 workouts', S => [S.workouts, 25]],
  ['w50', 'consistency', 2, '🏋️', '50 workouts', 'Log 50 workouts', S => [S.workouts, 50]],
  ['w100', 'consistency', 3, '🏆', '100 workouts', 'Log 100 workouts', S => [S.workouts, 100]],
  ['w250', 'consistency', 3, '👑', '250 workouts', 'Log 250 workouts', S => [S.workouts, 250]],
  ['week', 'consistency', 0, '✅', 'Full week', 'Hit your weekly workout goal', S => one(S.streak >= 1)],
  ['s4', 'consistency', 1, '🔥', '4-week streak', 'Hit your weekly goal 4 weeks in a row', S => [S.streak, 4]],
  ['s8', 'consistency', 2, '🔥', '8-week streak', 'Hit your weekly goal 8 weeks in a row', S => [S.streak, 8]],
  ['s12', 'consistency', 3, '🌋', '12-week streak', 'Hit your weekly goal 12 weeks in a row', S => [S.streak, 12]],
  ['s26', 'consistency', 3, '☄️', 'Half-year streak', 'Hit your weekly goal 26 weeks in a row', S => [S.streak, 26]],
  ['month', 'consistency', 2, '📅', 'Big month', 'Log 12 workouts in one calendar month', S => [S.bestMonth, 12]],
  ['back', 'consistency', 0, '↩️', 'Comeback', 'Train again after 10+ days off', S => one(S.back)],
  ['b1', 'strength', 0, '⭐', 'New best', 'Beat a record on any exercise', S => [S.bests, 1]],
  ['b25', 'strength', 1, '🌟', '25 new bests', 'Set 25 new bests', S => [S.bests, 25]],
  ['b100', 'strength', 2, '💫', '100 new bests', 'Set 100 new bests', S => [S.bests, 100]],
  ['b250', 'strength', 3, '🌠', '250 new bests', 'Set 250 new bests', S => [S.bests, 250]],
  ['pu1', 'strength', 1, '🧗', 'First pull-up', 'Do a pull-up or chin-up without help', S => one(S.pu >= 1)],
  ['pu10', 'strength', 3, '🦍', '10 pull-ups', 'Do 10 pull-ups or chin-ups in one set', S => [S.pu, 10]],
  ['sqbw', 'strength', 2, '🦵', 'Squat your body weight', 'Barbell squat your body weight', S => [Math.floor(S.sq * 100), 100]],
  ['benchbw', 'strength', 3, '🛡️', 'Bench your body weight', 'Barbell bench press your body weight', S => [Math.floor(S.bench * 100), 100]],
  ['dl15', 'strength', 3, '⛓️', 'Deadlift 1.5× body weight', 'Barbell deadlift one and a half times your body weight', S => [Math.floor(S.dl * 100), 150]],
  ['t10', 'volume', 1, '🧱', '10 tonnes', 'Lift 10,000 kg in total', S => [Math.floor(S.tonnes), 10]],
  ['t100', 'volume', 2, '🏗️', '100 tonnes', 'Lift 100,000 kg in total', S => [Math.floor(S.tonnes), 100]],
  ['t250', 'volume', 3, '🏔️', '250 tonnes', 'Lift 250,000 kg in total', S => [Math.floor(S.tonnes), 250]],
  ['t500', 'volume', 3, '🌍', '500 tonnes', 'Lift 500,000 kg in total', S => [Math.floor(S.tonnes), 500]],
  ['sets500', 'volume', 1, '📋', '500 sets', 'Log 500 sets', S => [S.sets, 500]],
  ['sets1000', 'volume', 2, '📚', '1,000 sets', 'Log 1,000 sets', S => [S.sets, 1000]],
  ['cmin300', 'volume', 1, '🚴', '5 hours of cardio', 'Log 300 minutes of cardio or intervals', S => [Math.floor(S.cardioMin), 300]],
  ['cmin1000', 'volume', 3, '🏃', 'Cardio machine', 'Log 1,000 minutes of cardio or intervals', S => [Math.floor(S.cardioMin), 1000]],
  ['ss', 'explorer', 0, '🔗', 'Superset', 'Finish a workout with a superset', S => one(S.ss)],
  ['ss10', 'explorer', 2, '⛓️', 'Superset regular', 'Do supersets in 10 workouts', S => [S.ss, 10]],
  ['try10', 'explorer', 1, '🧭', 'Mix it up', 'Log 10 different exercises', S => [S.tried, 10]],
  ['try25', 'explorer', 2, '🗺️', 'Explorer', 'Log 25 different exercises', S => [S.tried, 25]],
  ['kb1', 'explorer', 0, '🔔', 'Kettlebell', 'Log a kettlebell exercise', S => one(S.kb)],
  ['hiit1', 'explorer', 0, '⚡', 'Intervals', 'Finish a HIIT workout', S => one(S.hiit)],
  ['z2', 'explorer', 0, '🫁', 'Zone 2', 'Log a Zone 2 cardio session', S => one(S.z2)],
  ['allgroups', 'explorer', 2, '🎯', 'Whole body', 'Train chest, back, shoulders, arms, quads, hamstrings and core in one week', S => one(S.allGroups)],
  ['weigh10', 'body', 1, '⚖️', 'Weigh-in habit', 'Log 10 weigh-ins', S => [S.weighs, 10]],
  ['weigh50', 'body', 2, '📈', 'Weigh-in pro', 'Log 50 weigh-ins', S => [S.weighs, 50]],
  ['weigh100', 'body', 3, '🗓️', '100 weigh-ins', 'Log 100 weigh-ins', S => [S.weighs, 100]],
  ['wkweek', 'body', 1, '📆', 'Steady week', 'Weigh in 4 mornings in one week', S => [S.weighWeek, 4]],
  ['goal', 'body', 3, '🏅', 'Goal weight', 'Reach your goal weight', S => one(S.goal)],
  ['bfgoal', 'body', 3, '🎖️', 'Body-fat goal', 'Reach your body-fat goal', S => one(S.bfGoal)],
];
const LEVEL = ['', 'Bronze', 'Silver', 'Gold'];
function badgeState() {
  let S = null; try { S = achStats(); } catch (e) {}
  return BADGES.map(b => { let pr = [0, 1]; try { if (S) pr = b[6](S); } catch (e) {} return { id: b[0], cat: b[1], lvl: b[2], icon: b[3], name: b[4], how: b[5], have: Math.min(pr[0], pr[1]), need: pr[1], earned: pr[0] >= pr[1] }; });
}
const SEEN_KEY = 'recomp-badges-seen', SEEN_V = 'recomp-badges-v';
function seenBadges() { try { return JSON.parse(localStorage.getItem(SEEN_KEY) || 'null'); } catch (e) { return null; } }
function setSeen(ids) { try { localStorage.setItem(SEEN_KEY, JSON.stringify(ids)); } catch (e) {} }
function fmtNeed(b) { return b.id === 'sqbw' || b.id === 'benchbw' || b.id === 'dl15' ? Math.round(b.have) + '% of ' + b.need + '%' : b.have.toLocaleString() + '/' + b.need.toLocaleString(); }
function badgesCardHtml() {
  const bs = badgeState(), n = bs.filter(b => b.earned).length;
  return '<details class="card acc" data-acc="badges"' + (ui.badgesOpen ? ' open' : '') + '><summary><span><b>Achievements</b><small>' + n + ' of ' + bs.length + ' unlocked</small></span></summary>'
    + ACH_CATS.map(c => { const xs = bs.filter(b => b.cat === c[0]); return '<h4 class="ach-h"><span>' + c[1] + '</span><small>' + xs.filter(b => b.earned).length + '/' + xs.length + '</small></h4>'
      + '<div class="badges">' + xs.map(b => '<div class="badge lv' + b.lvl + (b.earned ? ' on' : '') + '" title="' + esc(b.how) + '"><span class="bd-ic" aria-hidden="true">' + b.icon + '</span><b>' + esc(b.name) + '</b><small>' + (b.earned ? (b.lvl ? LEVEL[b.lvl] + ' · ' : '') + 'Unlocked' : esc(b.how) + (b.need > 1 ? ' · ' + fmtNeed(b) : '')) + '</small>'
        + (!b.earned && b.need > 1 ? '<span class="bd-bar"><i style="width:' + Math.round(b.have / b.need * 100) + '%"></i></span>' : '') + '</div>').join('') + '</div>'; }).join('')
    + '</details>';
}
// Show an achievement the first time it's earned. The first run only records what's already earned (no flood of old ones),
// and achievements added in an update are recorded the same way the first time the new version runs.
function checkBadges() {
  if (!state.profile || state.mode === 'welcome' || needsSetup()) return;
  const earned = badgeState().filter(b => b.earned);
  let seen = seenBadges(), v = 0; try { v = +localStorage.getItem(SEEN_V) || 0; } catch (e) {}
  if (!seen || v < 2) {
    const known = seen ? BADGES.filter(b => OLD_BADGES.indexOf(b[0]) === -1).map(b => b[0]) : [];
    setSeen((seen || []).concat(earned.map(b => b.id).filter(id => !seen || known.indexOf(id) !== -1))); try { localStorage.setItem(SEEN_V, '2'); } catch (e) {}
    if (!seen) return;
    seen = seenBadges();
  }
  const fresh = earned.filter(b => seen.indexOf(b.id) === -1);
  if (!fresh.length) return;
  setSeen(seen.concat(fresh.map(b => b.id)));
  showBadge(fresh);
}
// The 19 from 1.4.0: anything new beyond these is recorded silently on the first run of 1.5.0.
const OLD_BADGES = ['first', 'w10', 'w25', 'w50', 'w100', 'week', 's4', 's8', 's12', 'b1', 'b25', 'b100', 't10', 't100', 'weigh10', 'weigh50', 'ss', 'back', 'goal'];
function showBadge(list) {
  const el = document.createElement('div');
  el.className = 'badge-pop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Achievement unlocked');
  const b = list[list.length - 1];  // the newest tier first (for example 25 workouts over 10)
  el.innerHTML = '<div class="bp-card"><div class="bp-ic lv' + b.lvl + '" aria-hidden="true">' + b.icon + '</div><p class="bp-eyebrow">Achievement unlocked' + (b.lvl ? ' · ' + LEVEL[b.lvl] : '') + (list.length > 1 ? ' · +' + (list.length - 1) + ' more' : '') + '</p><h3>' + esc(b.name) + '</h3><p class="muted">' + esc(b.how) + '</p>'
    + '<div class="bp-btns"><button type="button" class="btn" data-bp="ok">Nice</button><button type="button" class="btn ghost" data-bp="all">See all</button></div></div>';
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
