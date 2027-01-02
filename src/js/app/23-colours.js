// ---------- 1.6.0 · Colour themes ----------
// The accent colour for buttons, the Today card, progress bars and highlights. Kept on this phone, like light or dark.
const ACCENTS = [['blue', 'Blue', '#1f56c3'], ['indigo', 'Indigo', '#2c4a78'], ['burgundy', 'Burgundy', '#8c1d3a'], ['orange', 'Orange', '#a94405'], ['emerald', 'Emerald', '#0f7a55'], ['black', 'Black', '#1d1d1f']];
function accentPref() { try { const a = localStorage.getItem('recomp-accent'); return ACCENTS.some(x => x[0] === a) ? a : 'blue'; } catch (e) { return 'blue'; } }
function setAccent(a) {
  try { if (a === 'blue') localStorage.removeItem('recomp-accent'); else localStorage.setItem('recomp-accent', a); } catch (e) {}
  if (a === 'blue') document.documentElement.removeAttribute('data-accent'); else document.documentElement.setAttribute('data-accent', a);
  syncThemeColor();
}
// The browser / status bar tint follows the Today card.
function syncThemeColor() {
  const m = document.querySelector('meta[name="theme-color"]'); if (!m) return;
  const v = getComputedStyle(document.documentElement).getPropertyValue('--hero1').trim(); if (v) m.setAttribute('content', v);
}
function accentRowHtml() {
  const a = accentPref();
  return '<div class="set-line acc-line"><div><b>Colour</b><small>' + esc(ACCENTS.find(x => x[0] === a)[1]) + '</small></div><div class="swatches" role="radiogroup" aria-label="Colour">'
    + ACCENTS.map(x => '<button type="button" role="radio" class="sw sw-' + x[0] + (x[0] !== 'blue' && !pro('themes') ? ' locked' : '') + '" data-accent-set="' + x[0] + '" aria-checked="' + (a === x[0]) + '" aria-label="' + x[1] + '" title="' + x[1] + '"><i></i></button>').join('') + '</div></div>';
}
function bindColours() {
  document.addEventListener('click', e => { const b = e.target.closest('[data-accent-set]'); if (b) { setAccent(b.dataset.accentSet); renderProfile(); const f = document.querySelector('[data-accent-set="' + b.dataset.accentSet + '"]'); if (f) f.focus(); } });
  syncThemeColor();
}
