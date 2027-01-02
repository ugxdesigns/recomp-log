// ---------- 2.0 · Settings as grouped lists ----------
// One rule for every control: on/off → a switch; two short values → a small inline toggle;
// three or more choices → the current value and ›, picked from a short sheet (with a line on what each does).
const CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
// key: [title, note, data attribute the existing handlers listen for, current value, options [value, label, what it does, short label for the row]]
const CHOICES = {
  warm: () => ['Warm-up', 'A guided warm-up before your first exercise, fitted to the day.', 'data-warm-set', warmPref(), [
    ['full', 'Full', 'About 6 minutes: easy cardio, then moves for the muscles you’ll train', 'Full · 6 min'],
    ['short', 'Short', 'About 3 minutes, for when you’re short on time', 'Short · 3 min'],
    ['off', 'Off', 'Go straight to your first exercise', 'Off']]],
  tips: () => ['Form tips', 'Short “how to” cues and a picture for each exercise.', 'data-tips-set', tipsPref(), [
    ['new', 'Open on new', 'Shown open for exercises you haven’t logged yet', 'Open on new'],
    ['button', 'Button only', 'Tap “How to” on an exercise when you want them', 'Button only'],
    ['off', 'Off', 'No tips and no How to button', 'Off']]],
  theme: () => ['Light or dark', '', 'data-theme-set', themePref(), [
    ['auto', 'Auto', 'Follows your phone', 'Auto'],
    ['light', 'Light', '', 'Light'],
    ['dark', 'Dark', '', 'Dark']]],
};
// A row that opens the picker.
function choiceRow(key, sub) {
  const c = CHOICES[key](), o = c[4].find(x => x[0] === c[3]) || c[4][0];
  return '<button type="button" class="srow" data-choice="' + key + '" aria-haspopup="dialog"><span class="sr-t"><b>' + esc(c[0]) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span><span class="sr-v">' + esc(o[3]) + '</span>' + CHEV + '</button>';
}
// A row with a small inline toggle (two short values).
function toggleRow(title, sub, label, attr, opts, cur) {
  return '<div class="srow"><span class="sr-t"><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span><div class="seg sm" role="group" aria-label="' + esc(label) + '">'
    + opts.map(o => '<button type="button" ' + attr + '="' + o + '" aria-pressed="' + (cur === o) + '">' + o + '</button>').join('') + '</div></div>';
}
// A Pro feature that's locked: one row with a PRO tag. Tapping it shows what Pro is.
function proRow(feature, title, sub) {
  return '<button type="button" class="srow" data-pro-see="' + feature + '"><span class="sr-t"><b>' + esc(title) + '</b><small>' + esc(sub) + '</small></span><span class="pro-badge">' + proLockIcon() + 'PRO</span>' + CHEV + '</button>';
}
function slist(items) { const x = items.filter(Boolean); return x.length ? '<div class="card slist">' + x.join('') + '</div>' : ''; }

function openChoice(key) {
  const c = CHOICES[key](), sh = $('#choice-sheet'); if (!sh) return;
  $('#choice-h').textContent = c[0];
  const note = $('#choice-note'); note.textContent = c[1]; note.hidden = !c[1];
  $('#choice-list').innerHTML = c[4].map(o => '<button type="button" role="radio" ' + c[2] + '="' + o[0] + '" aria-checked="' + (c[3] === o[0]) + '"><b>' + esc(o[1]) + '</b>' + (o[2] ? '<small>' + esc(o[2]) + '</small>' : '') + '<span class="tick" aria-hidden="true">✓</span></button>').join('');
  $('#choice-list').classList.remove('pals'); $('#choice-list').setAttribute('role', 'radiogroup'); $('#choice-list').setAttribute('aria-label', c[0]);
  sh.dataset.key = key; sh.hidden = false; document.body.classList.add('sheet-open');
  requestAnimationFrame(() => sh.classList.add('on'));
  const cur = sh.querySelector('[aria-checked="true"]') || sh.querySelector('[role="radio"]'); if (cur) cur.focus();
}
function closeChoice() {
  const sh = $('#choice-sheet'); if (!sh || sh.hidden) return;
  const key = sh.dataset.key;
  if (key === 'colour') coloursClosed();
  sh.classList.remove('on'); document.body.classList.remove('sheet-open');
  setTimeout(() => { sh.hidden = true; }, reduceMotion() ? 0 : 180);
  const row = document.querySelector(key === 'colour' ? '[data-colours]' : '[data-choice="' + key + '"]'); if (row) row.focus();
}
function bindSettings() {
  document.addEventListener('click', e => { const r = e.target.closest('[data-choice]'); if (r) openChoice(r.dataset.choice); });
  const sh = $('#choice-sheet'); if (!sh) return;
  sh.addEventListener('click', e => {
    if (e.target.closest('[data-sheet-close]')) { closeChoice(); return; }
    // The pick is saved by the same handlers as before (warm-up, tips, theme); close once they've run.
    const o = sh.dataset.key !== 'colour' && e.target.closest('[role="radio"]');
    if (o) { sh.querySelectorAll('[role="radio"]').forEach(b => b.setAttribute('aria-checked', String(b === o))); setTimeout(closeChoice, 160); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sh.hidden) closeChoice(); });
}
