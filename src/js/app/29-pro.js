// ---------- 1.9.0 · Pro: launch switch, entitlement (RevenueCat), locks, paywall ----------
// Until the launch switch is on (pro.json on the website), every Pro feature is open to everyone, as before.
// After launch: pro(feature) is true with Pro, or during a 3-month grace for people who already used sync or HR zones.
const REVENUECAT_KEY = '';   // filled in at build time from app.config.json → revenuecatKey
const PRO_URL = 'https://ugxdesigns.github.io/recomp-log/pro.json';
const PRO_CFG = 'recomp-pro-config', PRO_INFO = 'recomp-pro-info', PRO_PREVIEW = 'recomp-pro-preview', PRO_SEEN = 'recomp-pro-paywall';
const GRACE_DAYS = 90;
const proState = { offerings: null, busy: false, msg: '', sel: 'ANNUAL', open: false, feature: '' };
// What each lock says when tapped (title, one line).
const PRO_FEATURES = {
  dash: ['Recomp Dashboard', 'Body fat, weight and strength trends in one view.'],
  e1rm: ['1-rep-max trends', 'See each lift’s estimated max climb, week by week.'],
  muscles: ['Sets per muscle over time', 'Your weekly sets for every muscle over 6 weeks, with a target range.'],
  zones: ['Heart-rate zones', 'Time in each zone for cardio and intervals, from your watch.'],
  planEdit: ['Edit your plan', 'Swap exercises, reorder, and add or remove days.'],
  themes: ['Colour themes', '24 more colours for the app, in light and dark.'],
  sync: ['Sync across devices', 'Your log backed up to your account and on every phone you sign in to.'],
};

function proCfg() { return lsGet(PRO_CFG) || {}; }
function proPreview() { try { return localStorage.getItem(PRO_PREVIEW) === '1'; } catch (e) { return false; } }
// Launched: the switch on the website is on (or the tester preview is on).
function proLaunched() { return proPreview() || proCfg().enabled === true; }
function proInfo() { return lsGet(PRO_INFO) || { active: false }; }
function isPro() { return !!proInfo().active; }
function founderOn() { const f = proCfg().founderUntil; return !!(f && todayIso() <= f); }
// Grace: recorded once, when the app first sees the switch on. Kept in settings so it follows the account.
function proGrace() { return (settings() && settings().proGrace) || null; }
function inGrace(feature) {
  const g = proGrace(); if (!g || !g.start || !g[feature]) return false;
  return daysBetween(g.start, todayIso()) < GRACE_DAYS;
}
function graceEnds() { const g = proGrace(); return g && g.start ? addDays(g.start, GRACE_DAYS) : null; }
function pro(feature) { return !proLaunched() || isPro() || inGrace(feature); }
function proLockIcon() { return '<svg class="lk" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'; }

// A locked section: the real content, blurred, with one line and a See Pro button on top.
function proLocked(feature, inner) {
  if (pro(feature)) return inner;
  const f = PRO_FEATURES[feature] || ['Pro', ''];
  return '<div class="pro-lock"><div class="pro-prev" aria-hidden="true" inert>' + inner + '</div><div class="pro-over"><span class="pro-badge">' + proLockIcon() + 'PRO</span><b>' + esc(f[0]) + '</b><small>' + esc(f[1]) + '</small><button type="button" class="btn" data-pro-see="' + feature + '">See Pro</button></div></div>';
}

// ---- Start-up: read the switch, set up purchases, record grace once ----
async function proInit() {
  try {
    const r = await fetch(PRO_URL + '?d=' + todayIso(), { cache: 'no-store' });
    if (r.ok) { const j = await r.json(); if (j && typeof j === 'object') { try { localStorage.setItem(PRO_CFG, JSON.stringify(j)); } catch (e) {} } }
  } catch (e) {}
  if (proLaunched() && !proPreview()) proRecordGrace();
  if (NA && NA.pro && REVENUECAT_KEY) {
    const uid = signedIn() && state.user ? state.user.uid : null;
    if (await NA.proConfigure(REVENUECAT_KEY, uid)) {
      proSetInfo(await NA.proInfo());
      NA.proOnChange(proSetInfo);
    }
  }
  renderProUi();
}
function proSetInfo(info) {
  if (!info) return; try { localStorage.setItem(PRO_INFO, JSON.stringify(info)); } catch (e) {}
  // Bought Pro while trying on a colour: keep that colour.
  if (info.active && typeof colours !== 'undefined' && colours.trying) { setAccent(colours.trying); colours.trying = null; const l = $('#choice-list'); if (l && $('#choice-sheet').dataset.key === 'colour') l.innerHTML = colourSheetHtml(); }
  renderProUi();
}
// Whoever already used sync or heart-rate zones before launch keeps them for 3 months.
function proRecordGrace() {
  if (!state.profile || state.readonly || proGrace()) return;
  const usedZones = typeof hrOn === 'function' && (hrOn() || !!(settings().hr && (settings().hr.age || settings().hr.max)));
  updateSettings(st => { st.proGrace = { start: todayIso(), sync: signedIn(), zones: usedZones }; });
}
function renderProUi() {
  document.documentElement.classList.toggle('lock-planEdit', !pro('planEdit'));
  // Colours other than Blue are Pro: once Pro launches, a free user's saved colour goes back to Blue
  // (a colour only being tried on in the colour sheet isn't saved, so it's left alone).
  if (!pro('themes') && accentPref() !== 'blue') setAccent('blue');
  if (state.view === 'profile') renderProfile();
  else if (state.view === 'progress') renderProgressPane();
  else if (state.view === 'plan' && typeof renderPlan === 'function') renderPlan();
}

// ---- Profile: one row under You ----
function proRowHtml() {
  if (!proLaunched()) return '';
  const i = proInfo(), g = proGrace();
  if (i.active) {
    const life = /lifetime/i.test(i.product) || !i.expires;
    const plan = life ? 'Lifetime' : /year|annual/i.test(i.product) ? 'Yearly' : /month/i.test(i.product) ? 'Monthly' : 'Pro';
    const sub = life ? 'Yours for good. Thank you!' : (i.period === 'TRIAL' ? 'Free trial · ' : '') + (i.willRenew ? 'Renews ' : 'Ends ') + fmtDate(String(i.expires).slice(0, 10));
    return '<div class="card pro-row on"><div><span class="pro-badge">PRO</span><b>Recomp Log Pro · ' + plan + '</b><small>' + esc(sub) + '</small></div>' + (life ? '' : '<button type="button" class="btn sec" data-pro-manage>Manage</button>') + '</div>';
  }
  const gEnd = graceEnds(), gOn = g && gEnd && todayIso() < gEnd && (g.sync || g.zones);
  // One card, worded around the person's own goal and log: the question Pro answers for them.
  const dir = (state.profile.goal && state.profile.goal.direction) || 'lose';
  const q = { lose: 'Losing fat, not muscle?', gain: 'Building muscle, not just weight?', maintain: 'Getting stronger at the same weight?' }[dir] || 'Losing fat, not muscle?';
  const n = Object.keys(state.sessions).filter(k => hasLogged(state.sessions[k])).length, w = weighIns(state.body).length;
  const yours = n >= 3 && w >= 3 ? 'Your ' + n + ' workouts and ' + w + ' weigh-ins' : 'Your workouts and weigh-ins';
  return '<div class="card pro-row pitch"><div><span class="pro-badge">PRO</span><b>' + esc(q) + '</b><small>' + (gOn ? 'You keep ' + [g.sync && 'sync', g.zones && 'heart-rate zones'].filter(Boolean).join(' and ') + ' free until ' + fmtDate(gEnd) + '. ' : '') + esc(yours) + ' in one clear answer, plus strength and volume trends, sync and more.</small></div><button type="button" class="btn" data-pro-see="">See Pro</button></div>';
}

// ---- Paywall ----
const PRO_LIST = [
  ['Recomp Dashboard', 'Body fat, weight and strength trends in one view'],
  ['Volume and 1-rep-max trends', 'Sets per muscle over time and each lift’s estimated max'],
  ['Sync across devices', 'Backed up to your account, on every phone'],
  ['Heart-rate zone analysis', 'Time in each zone from your watch'],
  ['Edit your plan', 'Swap, reorder, add or remove days'],
  ['Colour themes', '24 more colours, in light and dark'],
];
// Prices to show if the store can't be reached (the buttons are disabled then).
const PRO_FALLBACK = [{ type: 'ANNUAL', priceString: '$19.99', perMonth: '$1.67', trialDays: 7 }, { type: 'MONTHLY', priceString: '$2.99' }, { type: 'LIFETIME', priceString: '$49.99' }];
function proPlans() { const o = proState.offerings; return o && o.length ? o : PRO_FALLBACK; }
function paywallHtml() {
  const live = !!(proState.offerings && proState.offerings.length), plans = proPlans();
  const pick = plans.find(p => p.type === proState.sel) || plans[0];
  const f = proState.feature && PRO_FEATURES[proState.feature];
  const opt = p => {
    const t = p.type === 'ANNUAL' ? 'Yearly' : p.type === 'MONTHLY' ? 'Monthly' : 'Lifetime';
    const sub = p.type === 'ANNUAL' ? (p.perMonth ? 'Just ' + p.perMonth + ' a month' : '') + (p.trialDays ? ' · ' + p.trialDays + ' days free' : '') : p.type === 'LIFETIME' ? (founderOn() ? 'Founder price · once, yours for good' : 'Once, yours for good') : 'Cancel any time';
    return '<button type="button" class="pw-plan' + (p === pick ? ' on' : '') + '" data-pw-plan="' + p.type + '" role="radio" aria-checked="' + (p === pick) + '"><span><b>' + t + '</b><small>' + esc(sub) + '</small></span><b class="num">' + esc(p.priceString) + (p.type === 'ANNUAL' ? '<small>/yr</small>' : p.type === 'MONTHLY' ? '<small>/mo</small>' : '') + '</b>' + (p.type === 'ANNUAL' ? '<em>Best value</em>' : '') + '</button>';
  };
  const cta = pick.type === 'ANNUAL' && pick.trialDays ? 'Start ' + pick.trialDays + '-day free trial' : pick.type === 'LIFETIME' ? 'Buy lifetime' : 'Subscribe';
  return '<div class="sheet-back" data-pw-close></div><div class="sheet-panel pw" role="dialog" aria-modal="true" aria-labelledby="pw-h"><div class="sheet-grab" aria-hidden="true"></div>'
    + '<button type="button" class="icon-btn ghost pw-x" data-pw-close aria-label="Close">' + ICON_X + '</button>'
    + '<span class="pro-badge">PRO</span><h2 id="pw-h">See if your recomp is actually working.</h2><p class="muted">Free logs your workouts. Pro shows you the results.</p>'
    + (f ? '<p class="pw-why">' + esc(f[0]) + ' is part of Pro.</p>' : '')
    + '<ul class="pw-list">' + PRO_LIST.map(x => '<li><span class="pw-tick" aria-hidden="true">' + ICON_CHECK + '</span><div><b>' + x[0] + '</b><small>' + x[1] + '</small></div></li>').join('') + '</ul>'
    + '<div class="pw-plans" role="radiogroup" aria-label="Plan">' + plans.map(opt).join('') + '</div>'
    + '<button type="button" class="btn big" data-pw-buy' + (live && !proState.busy ? '' : ' disabled') + '>' + (proState.busy ? 'One moment…' : cta) + '</button>'
    + (proState.msg ? '<p class="small" role="status" style="margin:0;text-align:center">' + esc(proState.msg) + '</p>' : live ? '' : '<p class="small muted" style="margin:0;text-align:center">Purchases aren’t available right now. Check your connection and try again.</p>')
    + '<p class="small" style="margin:0;text-align:center"><button type="button" class="linklike" data-pw-restore>Restore purchases</button></p>'
    + '<p class="small muted pw-fine">' + (pick.type === 'ANNUAL' && pick.trialDays ? 'Free for ' + pick.trialDays + ' days, then ' + esc(pick.priceString) + ' a year unless you cancel at least 24 hours before the trial ends. ' : '') + 'Cancel any time in Google Play. Your workout data always stays yours: export it any time, free.</p></div>';
}
function renderPaywall() { const el = $('#pro-sheet'); if (el) el.innerHTML = paywallHtml(); }
async function openPaywall(feature) {
  if (ui.focus) return;   // never during a workout
  proState.feature = feature || ''; proState.msg = ''; proState.open = true;
  let el = $('#pro-sheet');
  if (!el) { el = document.createElement('div'); el.id = 'pro-sheet'; el.className = 'sheet on'; document.body.appendChild(el); bindPaywallSwipe(el); }
  el.hidden = false; renderPaywall(); document.body.classList.add('sheet-open');
  if (NA && NA.pro && REVENUECAT_KEY && !(proState.offerings && proState.offerings.length)) { proState.offerings = await NA.proOfferings(); if (proState.open) renderPaywall(); }
}
function closePaywall() { proState.open = false; const el = $('#pro-sheet'); if (el) el.remove(); document.body.classList.remove('sheet-open'); }
function paywallOpen() { return !!$('#pro-sheet'); }
function bindPaywallSwipe(el) {
  let t0 = null;
  el.addEventListener('touchstart', e => { const p = el.querySelector('.sheet-panel'); t0 = { y: e.touches[0].clientY, x: e.touches[0].clientX, top: p ? p.scrollTop : 0 }; }, { passive: true });
  el.addEventListener('touchend', e => { if (!t0) return; const t = e.changedTouches[0], dy = t.clientY - t0.y; if (dy > 80 && dy > Math.abs(t.clientX - t0.x) * 1.5 && t0.top <= 0) closePaywall(); t0 = null; });
}
// Unprompted: after the 3rd finished workout, at most once a week, never during a workout.
function maybePaywall() {
  if (!proLaunched() || isPro() || ui.focus || paywallOpen() || $('#perm-screen') || document.querySelector('.badge-pop')) return;
  const done = Object.keys(state.sessions).filter(k => { const x = state.sessions[k]; return x && x.rating && hasLogged(x); }).length;
  if (done < 3) return;
  const s = state.sessions[sessKey()]; if (s && hasLogged(s) && !s.rating) return;
  const last = (() => { try { return localStorage.getItem(PRO_SEEN); } catch (e) { return null; } })();
  if (last && daysBetween(last, todayIso()) < 7) return;
  try { localStorage.setItem(PRO_SEEN, todayIso()); } catch (e) {}
  openPaywall('');
}

function bindPro() {
  // Plan editing: tapping a locked control shows what Pro is instead.
  document.addEventListener('click', e => {
    const lockedPlan = !pro('planEdit') && e.target.closest('[data-ract="day-add"],[data-ract="day-del"],[data-ract="day-up"],[data-ract="day-down"],[data-ract="ex-add"],[data-ract="ex-del"],[data-ract="ex-up"],[data-ract="ex-down"],[data-ract="ex-edit"],[data-ract="ex-swap"]');
    // (Colours aren't blocked here: a Pro colour can be tried on in the colour sheet.)
    if (lockedPlan) { e.preventDefault(); e.stopImmediatePropagation(); openPaywall('planEdit'); }
  }, true);
  document.addEventListener('click', async e => {
    const see = e.target.closest('[data-pro-see]'); if (see) { openPaywall(see.dataset.proSee); return; }
    if (e.target.closest('[data-pro-manage]')) { NA && NA.proManage ? NA.proManage() : window.open('https://play.google.com/store/account/subscriptions', '_blank'); return; }
    if (!e.target.closest('#pro-sheet')) return;
    if (e.target.closest('[data-pw-close]')) { closePaywall(); return; }
    const pl = e.target.closest('[data-pw-plan]'); if (pl) { proState.sel = pl.dataset.pwPlan; proState.msg = ''; renderPaywall(); return; }
    if (e.target.closest('[data-pw-restore]')) {
      proState.busy = true; renderPaywall();
      const info = NA && NA.proRestore ? await NA.proRestore() : null; proState.busy = false;
      if (info) proSetInfo(info);
      proState.msg = info && info.active ? 'Pro is back. Enjoy!' : 'No Pro purchase found for this Google account.'; renderPaywall();
      if (info && info.active) setTimeout(closePaywall, 1200);
      return;
    }
    if (e.target.closest('[data-pw-buy]')) {
      const p = proPlans().find(x => x.type === proState.sel) || proPlans()[0]; if (!p || !p._pkg) return;
      proState.busy = true; proState.msg = ''; renderPaywall();
      const r = await NA.proBuy(p); proState.busy = false;
      if (r.ok && r.info) { proSetInfo(r.info); proState.msg = 'Welcome to Pro!'; renderPaywall(); setTimeout(closePaywall, 1200); }
      else { proState.msg = r.cancelled ? '' : 'The purchase didn’t go through. You haven’t been charged.'; renderPaywall(); }
    }
  });
  // Testers: tap the version line 5 times to preview Pro as a free user (locks and paywall), again to turn it off.
  let taps = 0, tapT = null;
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-version]')) return;
    taps++; clearTimeout(tapT); tapT = setTimeout(() => { taps = 0; }, 1500);
    if (taps >= 5) { taps = 0; const on = !proPreview(); try { localStorage.setItem(PRO_PREVIEW, on ? '1' : '0'); } catch (er) {} flashNotice(on ? 'Pro preview on: you see the app as a free user after launch.' : 'Pro preview off.'); renderProUi(); }
  });
  const t = setInterval(() => { if (state.profile && state.role) { clearInterval(t); proInit(); } }, 800);
}
