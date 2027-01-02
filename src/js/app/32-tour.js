// ---------- 2.0 · First-run tour: a spotlight moves around the app, one short tip at a time ----------
// Shown once after sign-up (after the permissions step). Skip any time; replay from Profile → Help.
const TOUR_KEY = 'recomp-tour-pending';
// [view, progress tab or '', target selector, title, text]
const TOUR = [
  ['log', '', '#today-card', 'Your workout for today', 'Your plan’s days run in order, on any days of the week. Tap Change day to do a different one.'],
  ['log', '', '#log-cards .card[data-card]', 'Weights and reps, worked out for you', 'Each exercise shows what to aim for today. Go up, hold or ease off is based on your last workouts.'],
  ['log', '', '#start-btn', 'Start, then tap ✓ after each set', 'One exercise at a time. The rest timer starts by itself. Rate the workout at the end and next time adjusts.'],
  ['progress', 'lifts', '.ptabs', 'See your progress', 'Lifts: strength and volume by muscle. Body: weigh-ins and your trend. Achievements: badges you earn.'],
  ['progress', 'body', '#pane-body .stack > .card', 'Weigh in here', 'A few mornings a week, before food. The 7-day average matters more than any single day.'],
  ['plan', '', '#plan-root .rebuild', 'Change your plan any time', 'New goal, days, equipment or time? Get a fresh plan in a few taps. Tap a day to see its exercises.'],
  ['profile', '', '#profile-root .slist', 'Make it yours', 'Units, warm-up, form tips, colours and connections. How it works and feedback are at the bottom.'],
  ['log', '', '', 'You’re all set', 'Start your first workout when you’re ready. You can replay this tour from Profile → Help.'],
];
const tour = { i: -1, back: null };
function tourOpen() { return tour.i >= 0; }
function tourQueue() { try { localStorage.setItem(TOUR_KEY, '1'); } catch (e) {} }
function tourPending() { try { return localStorage.getItem(TOUR_KEY) === '1'; } catch (e) { return false; } }
// After sign-up: start once nothing else is covering the screen.
function maybeTour() {
  if (!tourPending() || tourOpen()) return;
  setTimeout(() => { if (!$('#perm-screen') && !paywallOpen() && state.profile) startTour(); }, 500);
}
function startTour() {
  try { localStorage.removeItem(TOUR_KEY); } catch (e) {}
  ui.focus = null; tour.i = 0; tour.back = state.view;
  let el = $('#tour'); if (!el) { el = document.createElement('div'); el.id = 'tour'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'tour-h'); document.body.appendChild(el); }
  document.body.classList.add('touring');
  tourShow();
}
function endTour() {
  tour.i = -1; const el = $('#tour'); if (el) el.remove();
  document.body.classList.remove('touring');
  tipDone('intro'); if (state.view !== 'log') go('log'); else renderLog(true);
}
async function tourShow() {
  const st = TOUR[tour.i], el = $('#tour'); if (!st || !el) return;
  if (state.view !== st[0]) go(st[0]);
  if (st[1] && ui.ptab !== st[1]) { ui.ptab = st[1]; renderProgressPane(); }
  await new Promise(r => setTimeout(r, 60));
  const t = st[2] ? document.querySelector(st[2]) : null;
  if (t) { t.scrollIntoView({ block: 'center', behavior: 'auto' }); await new Promise(r => setTimeout(r, 60)); }
  const last = tour.i === TOUR.length - 1, n = TOUR.length;
  const dots = '<span class="tr-dots" aria-hidden="true">' + TOUR.map((_, k) => '<i' + (k === tour.i ? ' class="on"' : '') + '></i>').join('') + '</span>';
  el.innerHTML = '<div class="tr-spot' + (t ? '' : ' none') + '"></div>'
    + '<div class="tr-tip"><div class="tr-top"><span class="tr-n">' + (tour.i + 1) + ' of ' + n + '</span>' + (last ? '' : '<button type="button" class="linklike" data-tour="skip">Skip tour</button>') + '</div>'
    + '<h3 id="tour-h">' + esc(st[3]) + '</h3><p>' + esc(st[4]) + '</p>'
    + '<div class="tr-foot">' + dots + '<span class="tr-btns">' + (tour.i > 0 && !last ? '<button type="button" class="btn ghost" data-tour="back">Back</button>' : '') + '<button type="button" class="btn" data-tour="next">' + (last ? 'Start exploring' : 'Next') + '</button></span></div></div>';
  tourPlace(t);
  const nb = el.querySelector('[data-tour="next"]'); if (nb) nb.focus();
}
// Spotlight over the target; the tip below it, or above if there's no room.
function tourPlace(t) {
  const el = $('#tour'), spot = el && el.querySelector('.tr-spot'), tip = el && el.querySelector('.tr-tip'); if (!tip) return;
  const vh = window.innerHeight, pad = 6;
  if (!t) { tip.classList.add('mid'); return; }
  const r = t.getBoundingClientRect(), top = Math.max(8, r.top - pad), bottom = Math.min(vh - 8, r.bottom + pad);
  Object.assign(spot.style, { left: (r.left - pad) + 'px', top: top + 'px', width: (r.width + pad * 2) + 'px', height: (bottom - top) + 'px' });
  const th = tip.offsetHeight, below = vh - bottom, above = top;
  if (below >= th + 16 || below >= above) { tip.style.top = Math.min(bottom + 12, vh - th - 12) + 'px'; tip.classList.add('down'); }
  else { tip.style.top = Math.max(12, top - th - 12) + 'px'; tip.classList.add('up'); }
}
function bindTour() {
  document.addEventListener('click', e => {
    if (e.target.closest('[data-tour-start]')) { startTour(); return; }
    const b = e.target.closest('#tour [data-tour]'); if (!b) return;
    const a = b.dataset.tour;
    if (a === 'skip') endTour();
    else if (a === 'back') { tour.i = Math.max(0, tour.i - 1); tourShow(); }
    else if (a === 'next') { if (tour.i >= TOUR.length - 1) endTour(); else { tour.i++; tourShow(); } }
  });
  document.addEventListener('keydown', e => {
    if (!tourOpen()) return;
    if (e.key === 'Escape') endTour();
    else if (e.key === 'ArrowRight') { const b = $('#tour [data-tour="next"]'); if (b) b.click(); }
    else if (e.key === 'ArrowLeft') { const b = $('#tour [data-tour="back"]'); if (b) b.click(); }
  });
  window.addEventListener('resize', () => { if (tourOpen()) tourShow(); });
}
