# Fortilean (Android)

Fortilean: Fitness Tracker (formerly Recomp Log). A workout log that suggests the weight and reps for every set. Everything stays on the phone.

The app is a web page put together from the files in `src/` and packaged as an Android app with [Capacitor](https://capacitorjs.com).
GitHub Actions builds the signed files for Google Play, so nothing needs to be installed on your computer.

## What's where

| Path | What it is |
|---|---|
| `src/index.html` | The page's HTML; `scripts/build.mjs` fills in the styles and scripts below. |
| `src/css/app.css` | All styles. |
| `src/js/engine.js` | The suggestion engine (weights, reps, progress). Tested by `tests/engine.test.cjs`. |
| `src/js/app/*.js` | The app, one file per area (workout, rest timer, progress, body, plan, profile, library…), joined in file-name order. |
| `tests/` | `npm test` (engine) and `npm run test:workflow` (real screens in Chrome). Both run in every build. |
| `src/native.js` | Bridge to Android: lock-screen rest timer, keep-screen-on, backup sharing. |
| `src/privacy.html` | Privacy policy (shown in the app and published to GitHub Pages by `.github/workflows/pages.yml`, only when it changes). |
| `android/app/src/main/java/com/recomplog/app/RestTimerPlugin.java` | The lock-screen countdown notification. |
| `app.config.json` | Contact email, version name and number. |
| `.github/workflows/build-android.yml` | Cloud build: makes the `.aab` for Play and an `.apk` to install directly. |
| `scripts/build.mjs` | Copies the app into `www/` and the privacy page into `docs/`. |
| `CHANGELOG.md` | What changed in each version. |
| `ROADMAP.md` | What's planned for the next releases. |
| `releases/README.md` | Every build: date, version, commit, result, download link, and what went to Play. |
| `store/` | Play Store listing text, release notes per version, icon, feature graphic, screenshots. |

## Build in the cloud

1. In `app.config.json`, set `contactEmail`.
2. Add the four signing secrets under **Settings → Secrets and variables → Actions**: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
3. Under **Settings → Pages**, set **Source** to **GitHub Actions** (this publishes the privacy policy).
4. Push to `main`, or open **Actions → Build Android app → Run workflow**.
5. When the run finishes, download **recomp-log-<version>-build<N>** from the run's Artifacts (in a browser). It holds the `.aab` (upload to Play), the `.apk` (install on a phone to try it) and `BUILD-INFO.txt`.

Each run uses the run number as the version code, so every upload to Play counts up on its own.
For a release users will notice, bump `versionName` in `app.config.json` too, and follow the checklist in `releases/README.md`.

## Releasing an update

Edit the files in `src/`, run `npm test` and `npm run test:workflow`, commit to `main`, wait for the build, then upload the new `.aab` in Play Console under the same track.

## Try it in a browser

```
npm ci
node scripts/build.mjs --preview
npx http-server www   # or any static server, then open http://localhost:8080
```
In a browser the native parts (lock-screen timer, share sheet) are switched off; backups download as a file instead.

## Keys

The signing key (`recomp-log-upload.jks`) is the **upload key**. Google Play re-signs the app with its own key (Play App Signing), so if the upload key is ever lost it can be reset from Play Console. Never commit it; `.gitignore` blocks `*.jks`.
