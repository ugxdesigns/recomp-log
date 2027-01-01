// ---------- How-to overlay: moving figure, grip close-up and the short tips ----------
// Opens from an exercise's How to button as a sheet over the workout; closes by ×, tapping outside, swipe down or back.
const HT = { stop: null, id: null, slide: 1, iv: 0 };
function moveFor(ex) {
  const M = window.HowToMoves; if (!M || !ex) return null;
  const ks = [cueKey(ex.name), cueKey(ex.baseName)].filter(Boolean);
  for (const k of ks) { if (M[k]) return M[k]; const k2 = k.replace(/^db /, 'dumbbell '); if (M[k2]) return M[k2]; }
  return null;
}
function htDark() { const t = document.documentElement.getAttribute('data-theme'); return t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches); }
function htOpts() { const cs = getComputedStyle(document.documentElement); return { accent: cs.getPropertyValue('--accent').trim() || null, bg: cs.getPropertyValue('--surface').trim() || null, dark: htDark() }; }
function htSlide(n) {
  HT.slide = n; $('#ht-s1').hidden = n !== 1; $('#ht-s2').hidden = n !== 2;
  document.querySelectorAll('[data-ht-d]').forEach(d => d.setAttribute('aria-selected', String(+d.dataset.htD === n)));
}
function htRest() {
  const el = $('#ht-rest'); if (!el) return;
  const left = timer.end ? (timer.end - Date.now()) / 1000 : 0;
  el.hidden = !(left > 0); if (left > 0) el.textContent = 'Rest ' + fmtClock(left);
}
function openHowTo(exId) {
  const ex = R.ex[exId]; if (!ex) return;
  const mv = moveFor(ex), tips = cuesFor(ex), F = window.HowToFigure, G = window.HowToGrip;
  HT.id = exId; $('#ht-h').textContent = 'How to · ' + (ex.name || 'this exercise');
  $('#ht-fig').hidden = !mv;
  if (HT.stop) { HT.stop(); HT.stop = null; }
  if (mv && F) {
    const o = htOpts();
    HT.stop = F.play($('#ht-svg'), mv, o, c => { $('#ht-cue').textContent = c; });
    $('#ht-mus').innerHTML = (mv.mus.primary || []).map(m => '<span class="ht-chip"><i style="opacity:.75"></i>' + esc(F.MUSCLE_NAMES[m] || m) + '</span>').join('')
      + (mv.mus.secondary || []).map(m => '<span class="ht-chip"><i style="opacity:.3"></i>' + esc(F.MUSCLE_NAMES[m] || m) + '</span>').join('');
    const hasGrip = !!mv.grip; $('#ht-fig').querySelector('.ht-dots').hidden = !hasGrip;
    if (hasGrip) { const ch = G.draw($('#ht-grip'), mv.grip, o); $('#ht-gch').innerHTML = ch.map(c => '<span class="ht-chip">' + esc(c) + '</span>').join(''); }
    htSlide(1);
  }
  $('#ht-tips').innerHTML = tips ? '<ul class="ht-tips">' + tips.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '';
  const sh = $('#howto-sheet'); sh.hidden = false; document.body.classList.add('sheet-open');
  requestAnimationFrame(() => sh.classList.add('on'));
  htRest(); clearInterval(HT.iv); HT.iv = setInterval(htRest, 500);
  const x = sh.querySelector('.ht-x'); if (x) x.focus();
}
function closeHowTo() {
  const sh = $('#howto-sheet'); if (!sh || sh.hidden) return false;
  if (HT.stop) { HT.stop(); HT.stop = null; } clearInterval(HT.iv);
  sh.classList.remove('on'); document.body.classList.remove('sheet-open');
  setTimeout(() => { sh.hidden = true; }, reduceMotion() ? 0 : 180);
  const b = HT.id && document.querySelector('[data-howto="' + CSS.escape(HT.id) + '"]'); if (b) b.focus();
  return true;
}
function howToOpen() { const sh = $('#howto-sheet'); return !!(sh && !sh.hidden); }
function bindHowTo() {
  const sh = $('#howto-sheet'); if (!sh) return;
  sh.addEventListener('click', e => {
    if (e.target.closest('[data-ht-close]')) { closeHowTo(); return; }
    const d = e.target.closest('[data-ht-d]'); if (d) htSlide(+d.dataset.htD);
  });
  document.addEventListener('keydown', e => { if (!howToOpen()) return; if (e.key === 'Escape') closeHowTo(); else if (e.key === 'ArrowRight' && !$('#ht-fig').hidden && !$('#ht-fig .ht-dots').hidden) htSlide(2); else if (e.key === 'ArrowLeft' && !$('#ht-fig').hidden) htSlide(1); });
  // Swipe: left / right between motion and grip, down to close.
  const panel = sh.querySelector('.sheet-panel'); let t0 = null;
  panel.addEventListener('touchstart', e => { const t = e.touches[0]; t0 = { x: t.clientX, y: t.clientY, top: panel.scrollTop }; }, { passive: true });
  panel.addEventListener('touchend', e => {
    if (!t0) return; const t = e.changedTouches[0], dx = t.clientX - t0.x, dy = t.clientY - t0.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) && !$('#ht-fig').hidden && !$('#ht-fig .ht-dots').hidden) htSlide(dx < 0 ? 2 : 1);
    else if (dy > 80 && Math.abs(dy) > Math.abs(dx) && t0.top <= 0) closeHowTo();
    t0 = null;
  });
}
