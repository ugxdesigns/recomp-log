// ---------- Colour themes (1.6.0; 2.0: 25 themes, Blue free, the rest with Pro) ----------
// The accent colour for buttons, the Today card, progress bars and highlights. Kept on this phone, like light or dark.
// [id, name, group, accent, hero1, hero2]. The first six are hand-tuned in app.css; the rest come from scripts/palettes.mjs.
const ACCENTS = [
  ['blue', 'Blue', 'Blues', '#1f56c3', '#2a63d4', '#173f93'], ['indigo', 'Indigo', 'Blues', '#2c4a78', '#3a5f92', '#14284a'],
  ['emerald', 'Emerald', 'Greens', '#0f7a55', '#11845c', '#064e36'], ['orange', 'Orange', 'Warm', '#a94405', '#bd4d0a', '#7a2d03'],
  ['burgundy', 'Burgundy', 'Pinks and purples', '#8c1d3a', '#a3264b', '#5c1027'], ['black', 'Black', 'Neutrals', '#1d1d1f', '#2c2c2f', '#0c0c0d'],
].concat(PALETTES);
const ACCENT_GROUPS = ['Blues', 'Greens', 'Warm', 'Pinks and purples', 'Neutrals'];
function accentOf(id) { return ACCENTS.find(x => x[0] === id) || ACCENTS[0]; }
function accentPref() { try { const a = localStorage.getItem('recomp-accent'); return ACCENTS.some(x => x[0] === a) ? a : 'blue'; } catch (e) { return 'blue'; } }
function accentFree(id) { return id === 'blue' || pro('themes'); }
// Show a colour on screen (without saving it).
function showAccent(a) {
  if (a === 'blue') document.documentElement.removeAttribute('data-accent'); else document.documentElement.setAttribute('data-accent', a);
  syncThemeColor();
}
function setAccent(a) {
  try { if (a === 'blue') localStorage.removeItem('recomp-accent'); else localStorage.setItem('recomp-accent', a); } catch (e) {}
  showAccent(a);
}
// The browser / status bar tint follows the Today card.
function syncThemeColor() {
  const m = document.querySelector('meta[name="theme-color"]'); if (!m) return;
  const v = getComputedStyle(document.documentElement).getPropertyValue('--hero1').trim(); if (v) m.setAttribute('content', v);
}
const swatchBg = x => 'background:linear-gradient(140deg,' + x[4] + ',' + x[5] + ')';

// Profile: one row, the current colour and ›. The colours are picked from a sheet.
function colourRowHtml() {
  const a = accentOf(accentPref()), all = pro('themes');
  return '<button type="button" class="srow" data-colours aria-haspopup="dialog"><span class="sr-t"><b>Colour</b><small>' + ACCENTS.length + ' colours' + (all ? '' : ' · Blue is free') + '</small></span>'
    + '<span class="sr-v"><i class="cdot" style="' + swatchBg(a) + '"></i>' + esc(a[1]) + '</span>' + CHEV + '</button>';
}
// The sheet: colours in five groups. A Pro colour can be tried on: the whole app shows it until the sheet closes.
const colours = { saved: 'blue', trying: null };
function colourSheetHtml() {
  const cur = colours.trying || accentPref();
  const grid = ACCENT_GROUPS.map(g => '<div class="pal-group"><h4>' + esc(g) + '</h4><div class="pal-grid">' + ACCENTS.filter(x => x[2] === g).map(x =>
    '<button type="button" class="pal" data-accent-set="' + x[0] + '" aria-pressed="' + (cur === x[0]) + '" aria-label="' + esc(x[1]) + (accentFree(x[0]) ? '' : ', Pro') + '"><i style="' + swatchBg(x) + '">' + (accentFree(x[0]) ? '' : proLockIcon()) + '</i><span>' + esc(x[1]) + '</span></button>').join('') + '</div></div>').join('');
  const t = colours.trying && accentOf(colours.trying);
  return grid + (t ? '<div class="pal-try" role="status"><span><b>' + esc(t[1]) + '</b> is a Pro colour. You’re trying it on now.</span><button type="button" class="btn" data-pro-see="themes">Keep it with Pro</button></div>' : '');
}
function openColours() {
  const sh = $('#choice-sheet'); if (!sh) return;
  colours.saved = accentPref(); colours.trying = null;
  $('#choice-h').textContent = 'Colour';
  const note = $('#choice-note'); note.textContent = pro('themes') ? 'Changes buttons, the Today card and highlights, in light and dark.' : 'Blue is free. Tap any other colour to try it on; keep it with Pro.'; note.hidden = false;
  const list = $('#choice-list'); list.classList.add('pals'); list.setAttribute('role', 'group'); list.setAttribute('aria-label', 'Colour'); list.innerHTML = colourSheetHtml();
  sh.dataset.key = 'colour'; sh.hidden = false; document.body.classList.add('sheet-open');
  requestAnimationFrame(() => sh.classList.add('on'));
  const c = list.querySelector('[aria-pressed="true"]'); if (c) c.focus();
}
// Closing the sheet puts back the saved colour if one was only being tried on.
function coloursClosed() { if (colours.trying) { colours.trying = null; showAccent(accentPref()); } }
function bindColours() {
  document.addEventListener('click', e => {
    if (e.target.closest('[data-colours]')) { openColours(); return; }
    const b = e.target.closest('#choice-sheet [data-accent-set]'); if (!b) return;
    const id = b.dataset.accentSet;
    if (accentFree(id)) { colours.trying = null; setAccent(id); if (state.view === 'profile') renderProfile(); }
    else { colours.trying = id === colours.saved ? null : id; showAccent(id); }
    const list = $('#choice-list'); list.innerHTML = colourSheetHtml();
    const f = list.querySelector('[data-accent-set="' + id + '"]'); if (f) f.focus();
  });
  syncThemeColor();
}
