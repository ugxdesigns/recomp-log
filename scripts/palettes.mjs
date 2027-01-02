// Colour themes (Pro): works out each theme's light and dark colours from one base colour, checks contrast,
// and writes src/css/palettes.css and src/js/app/22-palettes.js. Run: node scripts/palettes.mjs
// The six original themes (blue, indigo, burgundy, orange, emerald, black) keep their hand-tuned values in app.css.
import fs from 'fs';

// [id, name, group, base colour for light mode]
const THEMES = [
  ['sky', 'Sky', 'Blues', '#0a6ca8'], ['ocean', 'Ocean', 'Blues', '#0b5a73'], ['cobalt', 'Cobalt', 'Blues', '#3b3fc4'],
  ['teal', 'Teal', 'Greens', '#0d6f69'], ['forest', 'Forest', 'Greens', '#2e6a35'], ['olive', 'Olive', 'Greens', '#5b6a1b'], ['sage', 'Sage', 'Greens', '#4c6f5f'],
  ['red', 'Red', 'Warm', '#b3261e'], ['clay', 'Clay', 'Warm', '#a14a2f'], ['amber', 'Amber', 'Warm', '#8f5e00'], ['brown', 'Brown', 'Warm', '#76492d'],
  ['rose', 'Rose', 'Pinks and purples', '#b0245f'], ['magenta', 'Magenta', 'Pinks and purples', '#9a1d9e'], ['violet', 'Violet', 'Pinks and purples', '#6a35c8'], ['plum', 'Plum', 'Pinks and purples', '#6d2f63'], ['lavender', 'Lavender', 'Pinks and purples', '#67589e'],
  ['slate', 'Slate', 'Neutrals', '#405063'], ['graphite', 'Graphite', 'Neutrals', '#4b4b52'], ['stone', 'Stone', 'Neutrals', '#6a5f55'],
];
const SURF_L = '#ffffff', SURF_D = '#171c20', BG_D = '#0f1316';

// ---- colour maths: sRGB ↔ OKLab/OKLCH ----
const hex2rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const lin = c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const gam = c => c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
function rgb2oklch(rgb) {
  const [r, g, b] = rgb.map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  return [L, Math.hypot(A, B), Math.atan2(B, A)];
}
function oklch2rgbRaw(L, C, h) {
  const A = C * Math.cos(h), B = C * Math.sin(h);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.2914855480 * B) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
}
// In gamut: lower the chroma until it fits.
function oklch(L, C, h) {
  for (let c = C; c >= 0; c -= 0.002) { const r = oklch2rgbRaw(L, c, h); if (r.every(v => v >= -1e-4 && v <= 1.0001)) return '#' + r.map(v => Math.round(Math.max(0, Math.min(1, gam(Math.max(0, v)))) * 255).toString(16).padStart(2, '0')).join(''); }
  return '#808080';
}
const lum = h => { const [r, g, b] = hex2rgb(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

const out = [], css = [], problems = [];
for (const [id, name, group, base] of THEMES) {
  const [L0, C0, h] = rgb2oklch(hex2rgb(base));
  // Light: the accent is dark enough for white text and to read on white.
  let La = Math.min(L0, 0.56), accent = oklch(La, C0, h);
  while (contrast(accent, '#ffffff') < 4.8 && La > 0.2) { La -= 0.01; accent = oklch(La, C0, h); }
  const wash = oklch(0.955, Math.min(C0 * 0.2, 0.04), h);
  const hero1 = oklch(Math.min(La + 0.04, 0.6), C0, h), hero2 = oklch(Math.max(La - 0.17, 0.2), C0 * 0.9, h);
  // Dark: a light accent with dark text on it.
  let Ld = 0.8, dAccent = oklch(Ld, Math.min(C0 * 0.8, 0.15), h);
  while (contrast(dAccent, SURF_D) < 7 && Ld < 0.95) { Ld += 0.01; dAccent = oklch(Ld, Math.min(C0 * 0.8, 0.15), h); }
  const dWash = oklch(0.28, Math.min(C0 * 0.4, 0.055), h), dOn = oklch(0.19, Math.min(C0 * 0.5, 0.06), h);
  const dHero1 = oklch(Math.min(La, 0.5), C0 * 0.95, h), dHero2 = oklch(0.27, C0 * 0.8, h);
  const checks = [['white on accent', contrast('#ffffff', accent)], ['accent on white', contrast(accent, SURF_L)], ['white on hero', contrast('#ffffff', hero1)], ['dark accent on surface', contrast(dAccent, SURF_D)], ['text on dark accent', contrast(dOn, dAccent)], ['white on dark hero', contrast('#ffffff', dHero1)]];
  checks.forEach(([k, v]) => { if (v < 4.5) problems.push(id + ': ' + k + ' ' + v.toFixed(2)); });
  const L = `--accent: ${accent}; --accent-wash: ${wash}; --on-accent: #ffffff; --hero1: ${hero1}; --hero2: ${hero2};`;
  const D = `--accent: ${dAccent}; --accent-wash: ${dWash}; --on-accent: ${dOn}; --hero1: ${dHero1}; --hero2: ${dHero2};`;
  css.push(`:root[data-accent="${id}"] { ${L} }`, `@media (prefers-color-scheme: dark) { :root[data-accent="${id}"]:not([data-theme="light"]) { ${D} } }`, `:root[data-accent="${id}"][data-theme="dark"] { ${D} }`);
  out.push([id, name, group, accent, hero1, hero2]);
}
fs.writeFileSync('src/css/palettes.css', '/* Made by scripts/palettes.mjs — edit the list there, not here. */\n' + css.join('\n') + '\n');
fs.writeFileSync('src/js/app/22-palettes.js', '// Made by scripts/palettes.mjs: [id, name, group, accent, hero1, hero2]. The colours themselves are in src/css/palettes.css.\nconst PALETTES = ' + JSON.stringify(out) + ';\n');
console.log(out.length + ' themes written.' + (problems.length ? '\nContrast problems:\n' + problems.join('\n') : ' All pass contrast (4.5:1).'));
