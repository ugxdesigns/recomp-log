// Builds www/ (what goes inside the Android app) and docs/ (the privacy policy page for the Play listing).
// Usage: node scripts/build.mjs            (fails if app.config.json has no contact email)
//        node scripts/build.mjs --preview  (allows a missing email, for local testing)
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const preview = process.argv.includes('--preview');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'app.config.json'), 'utf8'));
const email = String(cfg.contactEmail || '').trim();
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) && !preview) {
  console.error('\nSet "contactEmail" in app.config.json first (Google Play requires a contact in the privacy policy).\n');
  process.exit(1);
}
const today = new Date().toISOString().slice(0, 10);

const www = path.join(root, 'www');
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(path.join(www, 'fonts'), { recursive: true });

const copy = (from, to) => fs.copyFileSync(path.join(root, from), path.join(www, to));
// The app is written as separate files (src/css, src/js/engine.js, src/js/app/*.js, in file-name order)
// and put together here into one page. The app files share one private scope, as they always did.
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const appFiles = fs.readdirSync(path.join(root, 'src/js/app')).filter(f => f.endsWith('.js')).sort();
const appJs = "(function () {\n'use strict';\n" + appFiles.map(f => '// ==== ' + f + ' ====\n' + read('src/js/app/' + f)).join('\n') + '\ninit();\n})();';
let html = read('src/index.html');
// Styles: design tokens first (src/css/tokens.css), then the app, then the colour themes.
const STYLES = read('src/css/tokens.css') + '\n' + read('src/css/app.css') + '\n' + read('src/css/palettes.css');
// How-to figures (src/js/howto): drawn in code, shared as window.HowToFigure / HowToMoves / HowToGrip.
const howtoJs = ['figure', 'moves', 'moves2', 'resolve', 'grips'].map(f => read('src/js/howto/' + f + '.js')).join('\n');
for (const [mark, body] of [['/*@STYLES*/', STYLES], ['/*@HOWTO*/', howtoJs], ['/*@ENGINE*/', read('src/js/engine.js')], ['/*@APP*/', appJs]]) {
  if (!html.includes(mark)) throw new Error('Missing ' + mark + ' in src/index.html');
  html = html.replace(mark, () => body);
}
html = html.replace("const APP_VERSION = '1.0.0';", "const APP_VERSION = '" + cfg.versionName + "';");
html = html.replace("const APP_BUILD = '';", "const APP_BUILD = '" + (process.env.GITHUB_RUN_NUMBER || '') + "';");
html = html.replace("const CONTACT_EMAIL = '';", "const CONTACT_EMAIL = " + JSON.stringify(email) + ";");
// RevenueCat's public Android key (safe to ship in the app). Empty until the Pro products exist.
html = html.replace("const REVENUECAT_KEY = '';", "const REVENUECAT_KEY = " + JSON.stringify(String(cfg.revenuecatKey || '')) + ";");
fs.writeFileSync(path.join(www, 'index.html'), html);
copy('src/native.js', 'native.js');
copy('node_modules/@capacitor/core/dist/capacitor.js', 'capacitor.js');
for (const f of fs.readdirSync(path.join(root, 'src/fonts'))) copy('src/fonts/' + f, 'fonts/' + f);

const privacy = fs.readFileSync(path.join(root, 'src/privacy.html'), 'utf8')
  .replaceAll('{{CONTACT_EMAIL}}', email || 'you@example.com').replaceAll('{{UPDATED}}', today);
fs.writeFileSync(path.join(www, 'privacy.html'), privacy);
fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs', 'privacy.html'), privacy);
const del = fs.readFileSync(path.join(root, 'src/delete-account.html'), 'utf8').replaceAll('{{CONTACT_EMAIL}}', email || 'you@example.com');
fs.writeFileSync(path.join(root, 'docs', 'delete-account.html'), del);
fs.writeFileSync(path.join(www, 'delete-account.html'), del);
// The Pro launch switch the app reads: https://ugxdesigns.github.io/recomp-log/pro.json
fs.copyFileSync(path.join(root, 'src/pro.json'), path.join(root, 'docs', 'pro.json'));
fs.writeFileSync(path.join(root, 'docs', 'index.html'), '<!DOCTYPE html><meta charset="utf-8"><title>Recomp Log</title><meta http-equiv="refresh" content="0; url=privacy.html"><a href="privacy.html">Privacy policy</a>\n');
// The design system reference page (docs/design.html): every token and component, drawn with the app's CSS.
{ const ids = (read('src/js/app/22-palettes.js').match(/\[\["[\s\S]*\]\]/) || ['[]'])[0];
  const page = read('src/design.html').replace('/*@STYLES*/', () => STYLES).replace('/*@PALETTES*/[]', () => 'JSON.parse(' + JSON.stringify(ids) + ').map(x => x[0])');
  fs.writeFileSync(path.join(root, 'docs', 'design.html'), page);
  fs.mkdirSync(path.join(root, 'docs', 'fonts'), { recursive: true });
  for (const f of fs.readdirSync(path.join(root, 'src/fonts'))) fs.copyFileSync(path.join(root, 'src/fonts', f), path.join(root, 'docs', 'fonts', f)); }
console.log('Built www/ and docs/ (version ' + cfg.versionName + ')');
