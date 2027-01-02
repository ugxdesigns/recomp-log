# Releases and builds

This folder records every version and every build of Recomp Log. Each entry gives the exact code that built it and whether it went to Google Play.

- **What changed in each version:** [`CHANGELOG.md`](../CHANGELOG.md)
- **Play Store "What's new" text for each version:** [`store/listing/release-notes-<version>.txt`](../store/listing)
- **The code for each released version:** branches `release/<version>`

## Versions

| Version | Build to use | Branch | Play Store | Release notes |
|---|---|---|---|---|
| **1.9.0** (Pro built in, switched off) | **68** (55, 56, 58, 60, 62, 67 before) | 2 Jan 2027 | Closed testing (uploaded by Urvish) | [release-notes-1.9.0.txt](../store/listing/release-notes-1.9.0.txt) |
| **1.8.0** (Health Connect in one tap, layout, permissions step) | **54** | — | Test build; needs the Health apps declaration updated before Play | [release-notes-1.8.0.txt](../store/listing/release-notes-1.8.0.txt) |
| **1.7.0** (How to, fitted plans, sign-in fix) | **52** | `release/1.7.0` (after release) | For closed testing (2 Jan 2027) | [release-notes-1.7.0.txt](../store/listing/release-notes-1.7.0.txt) |
| **1.6.0** (warm up, make it yours) | **38** | `release/1.6.0` (after release) | Uploaded to closed testing, in review (1 Jan 2027) | [release-notes-1.6.0.txt](../store/listing/release-notes-1.6.0.txt) |
| **1.5.0** (your plan, your kit, your cardio) | 36 | `release/1.5.0` (after release) | ✅ Approved in closed testing, with the Health Connect declaration (weight, body fat, heart rate) | [release-notes-1.5.0.txt](../store/listing/release-notes-1.5.0.txt) |
| **1.4.0** (feels good, brings you back) | 31 | — | Not uploaded; 1.5.0 includes all of it | [release-notes-1.4.0.txt](../store/listing/release-notes-1.4.0.txt) |
| **1.3.0** (smoother start, smarter workouts) | 30 | — | Not uploaded; 1.4.0 includes all of it | [release-notes-1.3.0.txt](../store/listing/release-notes-1.3.0.txt) |
| **1.2.0** (easier for new users) | 20 | `release/1.2.0` (after release) | Not uploaded yet | [release-notes-1.2.0.txt](../store/listing/release-notes-1.2.0.txt) |
| **1.1.1** (clean-up + workout flow) | 17 | — | Not uploaded; 1.2.0 includes all of it | [release-notes-1.1.1.txt](../store/listing/release-notes-1.1.1.txt) |
| **1.1.0** (new design) | **15** | `release/1.1.0` | Closed testing, submitted 30 Dec 2026 (in review) | [release-notes-1.1.0.txt](../store/listing/release-notes-1.1.0.txt) |
| **1.0.1** (fixes) | 11 | `release/1.0.1` | Not uploaded (1.1.0 includes all of it) | [release-notes-1.0.1.txt](../store/listing/release-notes-1.0.1.txt) |
| **1.0.0** (first release) | 7 | `release/1.0.0` | Closed testing, submitted 29 Dec 2026 | [release-notes-1.0.0.txt](../store/listing/release-notes-1.0.0.txt) |

## Every build

The build number is the GitHub Actions run number. Play uses it as the version code, so it always goes up. Only the build marked **use** for each version should go to Play. The others were steps along the way.

| Build | Date | Version | Commit | Result | What it was | Status |
|---|---|---|---|---|---|---|
| 68 | 2 Jan 2027 | 1.9.0 | `5d0fb91` | ✅ | Same app as 67 (build list update only) | **in closed testing** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53334753977) |
| 67 | 2 Jan 2027 | 1.9.0 | `746b2dc` | ✅ | Rebrand: Recomp Log is now Fortilean; one-time note for existing users | same app as 68 · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53333882851) |
| 62 | 2 Jan 2027 | 1.9.0 | — | ✅ | How-to arm fixes, tidy on return, design system, first-run tour | **uploaded to closed testing** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53325585909) |
| 58 | 2 Jan 2027 | 1.9.0 | `df5ad60` | ✅ | Recovery and light-day offer in one card on Today; free users go back to Blue at Pro launch; light-day link fix | **test only for now** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53319480361) |
| 57 | 2 Jan 2027 | 1.9.0 | `049d8e4` | ✅ | Same app as 56 (build list update only) | skip · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53315835172) |
| 56 | 2 Jan 2027 | 1.9.0 | `e62c9ce` | ✅ | Layout clean-up: Lifts in sections, folded lists, grouped settings with pickers, icon-only menu, 25 colours (Pro), steps off Today | **test only for now** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53314941826) |
| 55 | 2 Jan 2027 | 1.9.0 | `629f9cb` | ✅ | Pro built in (switch off), Recomp dashboard, 1RM trends, muscle trend, data-aware suggestions, 1.8.0 fixes | **test only for now** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53308470056) |
| 54 | 2 Jan 2027 | 1.8.0 | `6dcb04f` | ✅ | Health Connect in one tap (steps, recovery, outside workouts, saving workouts), Today row, Connections, permissions step | **test only for now** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53303706975) |
| 52 | 2 Jan 2027 | 1.7.0 | `bf90e46` | ✅ | 1.7.0 for testers: everything in 39–51, all four signing keys in the Firebase config, privacy policy updated | **use for 1.7.0** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53246310939) |
| 51 | 2 Jan 2027 | 1.7.0 | `be5533b` | ✅ | Sign-in screen shows the exact Google sign-in error (to find why Play testers can’t sign in) | **test only, don’t upload** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53240322387) |
| 50 | 2 Jan 2027 | 1.7.0 | `22db880` | ✅ | Full test-run fixes: save on close, lb lifts, starting weights, plan time fit, no-bench plans, pop-up timing, multi-position figures, new grips | **test only, don’t upload** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53227408072) |
| 49 | 2 Jan 2027 | 1.7.0 | `76cfb22` | ✅ | How-to figures fixed after a joint-by-joint audit; middle positions for 3-part moves | **test only, don’t upload** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53222492158) |
| 48 | 1 Jan 2027 | 1.7.0 | `8bd4c9b` | ✅ | Figures for every exercise name (plan names, custom names, equipment swaps); overhead cable extension fixed | **test only, don’t upload** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53214377460) |
| 47 | 1 Jan 2027 | 1.7.0 | `1e57dab` | ✅ | How-to figures for all 159 exercises; button pairs the same size | **test only, don’t upload** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53208874429) |
| 46 | 1 Jan 2027 | 1.7.0 | `36d5057` | ✅ | How to overlay with moving figures and grip close-ups (first 40 exercises) | **test only, don’t upload** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53205634312) |
| 45 | 1 Jan 2027 | 1.7.0 | `8da7cfc` | ✅ | Warm-up waits for Start, supersets A1→B1→A2, comeback ramp, energy feedback, fewer and on-time alerts | **test only, don’t upload** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53198152894) |
| 44 | 1 Jan 2027 | 1.7.0 | `8090518` | ✅ | Same as 43 without the watch rest timer (saved for the watch app later) | **test only, don’t upload** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53183402186) |
| 43 | 1 Jan 2027 | 1.7.0 | `fce6981` | ✅ | Health Connect in one card (Profile → Your data); rest timer on your watch with +15 s and Skip | **test only, don’t upload** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53174215335) |
| 42 | 1 Jan 2027 | 1.7.0 | `15119ea` | ✅ | Fixes: tap to open closed cards, finishers as real exercises, warm-up matches the day, goal in Progress → Body | **test only, don’t upload** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53173465664) |
| 41 | 1 Jan 2027 | 1.7.0 | `173da02` | ✅ | Fixes: full-width top bar, How Recomp Log works layout | **test only, don’t upload** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53165130774) |
| 40 | 1 Jan 2027 | 1.7.0 | `915e575` | ✅ | Test build + new layout: 4 tabs, Progress = Lifts/Body/Achievements, quick weigh-in, grouped Profile | test only · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53163510194) |
| 39 | 1 Jan 2027 | 1.7.0 | `7839d70` | ✅ | Test build: form tips, CSV export, Strong/Hevy import, 3-step sign-up | test only · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53154628604) |
| 38 | 31 Dec 2026 | 1.6.0 | `68ce3da` | ✅ | Do later/Skip on the card, warm-up row, quieter tick, outline buttons, new Indigo | **use for 1.6.0** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53052383309) |
| 37 | 31 Dec 2026 | 1.6.0 | `283015a` | ✅ | Guided warm-up (step 0), colour themes | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53042614310) |
| 36 | 31 Dec 2026 | 1.5.0 | `016809d` | ✅ | Wide screens: bottom menu centred (foldables, tablets) | last 1.5.0 · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/53029643215) |
| 35 | 31 Dec 2026 | 1.5.0 | `fc7673b` | ✅ | Options drawer: sections with headings and lines, superset list | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52997187925) |
| 34 | 31 Dec 2026 | 1.5.0 | `08f9345` | ✅ | Plan questions: gaps between sections fixed, even rows | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52996113557) |
| 33 | 31 Dec 2026 | 1.5.0 | `fa2f8ae` | ✅ | Change my plan: equal-size buttons | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52993891968) |
| 32 | 31 Dec 2026 | 1.5.0 | `f2e2e71` | ✅ | Plan builder, 159 exercises (kettlebells, bands, cardio), HIIT timer, heart-rate zones, 44 achievements | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52990673465) |
| 31 | 31 Dec 2026 | 1.4.0 | `cd7686e` | ✅ | Motion, badges with pop-up, celebrations, streak and welcome-back nudges | **use for 1.4.0** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52971469172) |
| 30 | 31 Dec 2026 | 1.3.0 | `9f3a182` | ✅ | System back button works on every screen | **use for 1.3.0** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52970135809) |
| 29 | 31 Dec 2026 | 1.3.0 | `80122ed` | ✅ | Simpler exercise card (Options), superset on the day, add an exercise for today | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52968580642) |
| 28 | 31 Dec 2026 | 1.3.0 | `396559a` | ✅ | Widget fix: the layout used a plain View, which widgets can't show; builds now check widget layouts | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52966291652) |
| 27 | 31 Dec 2026 | 1.3.0 | `9e1b4e0` | ✅ | Version 1.3.0: everything below, with only the weight and body-fat Health Connect permissions | step: widget showed "Couldn't add widget" · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52964146320) |
| 26 | 31 Dec 2026 | 1.3.0 | `e0856b0` | ❌ | Stopped by the new permission check: two VO2 max Health Connect permissions were still in the app (fixed in 27) | failed as intended, no file · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52963572438) |
| 25 | 31 Dec 2026 | 1.2.0 | `9ee6efd` | ✅ | Crash reports, Health Connect, home-screen widget (work in progress) | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52962676636) |
| 24 | 31 Dec 2026 | 1.2.0 | `6106ae2` | ✅ | Weekly streak, last-week recap, accessibility fixes (work in progress) | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52962061842) |
| 23 | 31 Dec 2026 | 1.2.0 | `867be0d` | ✅ | Starting guesses, warm-ups, rest defaults, supersets (work in progress) | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52961460317) |
| 22 | 31 Dec 2026 | 1.2.0 | `bee1a0b` | ✅ | App split into files; workflow tests in Chrome added to every build. App unchanged | not needed · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52960456562) |
| 21 | 31 Dec 2026 | 1.2.0 | `5961edb` | ✅ | Build setup only: actions moved to Node 24, privacy pages split into their own workflow. App unchanged from 20 | not needed; keep using 20 · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52881863095) |
| 20 | 30 Dec 2026 | 1.2.0 | `4137728` | ✅ | Same code as 19, started by hand; built on its second attempt after hours in GitHub's queue. The privacy-page step failed on a GitHub hiccup; the live privacy page didn't change and is fine | **use for 1.2.0** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52817679119) |
| 19 | 30 Dec 2026 | 1.2.0 | — | ⛔ | Exercise library, exercise history, new bests, reminders, goal line for any goal (also the Send feedback card). Stuck in GitHub's queue for an hour, then cancelled | cancelled, no file · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52808654568) |
| 18 | 30 Dec 2026 | 1.1.1 | — | ⛔ | Send feedback card. Stuck in GitHub's queue after an Actions incident, then cancelled; the change ships in 1.2.0 | cancelled, no file · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52807286472) |
| 17 | 30 Dec 2026 | 1.1.1 | `23ec038` | ✅ | Workout flow: auto-advance on later/skip, resume where you were, progress colours, wrap-up screen, rest bar clear of the menu | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52784057439) |
| 16 | 30 Dec 2026 | 1.1.1 | `ef3fa0c` | ✅ | Wait for rest, one guide, Troubleshooting, clean-up, tests in CI, debug symbols | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52770733824) |
| 15 | 30 Dec 2026 | 1.1.0 | `d9a629d` | ✅ | Plan: reorder arrows on the left, more space between rows and in day settings. Play warned that debug symbols weren't uploaded; that's fine to ignore | **on Play: closed testing** (submitted 30 Dec 2026, in review) · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52762265304) (re-run once because the first upload went missing) |
| 14 | 30 Dec 2026 | 1.1.0 | `223b986` | ✅ | UI review: one tap look, workout bar alignment, plate calculator folded, wording | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52757605482) |
| 13 | 30 Dec 2026 | 1.1.0 | `e3ea5ec` | ✅ | Today as the centre button; change workout day from the Today card | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52744669593) |
| 12 | 30 Dec 2026 | 1.1.0 | `7f91324` | ✅ | New design: bottom menu, Profile tab, one exercise at a time, dark mode | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52742507462) |
| 11 | 30 Dec 2026 | 1.0.1 | `0a6c2e3` | ✅ | Assisted machines treated as help, smarter back-off sets and comebacks | **use for 1.0.1** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52647890293) |
| 10 | 30 Dec 2026 | 1.0.1 | `49bd252` | ✅ | Big lock-screen countdown (custom layout, 40sp clock) | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52646085990) |
| 9 | 30 Dec 2026 | 1.0.1 | `5b462e7` | ✅ | Fix: rest end time read correctly on Android, so the countdown stays | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52645198052) |
| 8 | 30 Dec 2026 | 1.0.1 | `fc70baa` | ✅ | Lock-screen countdown changes for Samsung | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52643922422) |
| 7 | 29 Dec 2026 | 1.0.0 | `aa959e1` | ✅ | Advertising ID permission blocked (no ads or analytics) | **on Play: closed testing** · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52596564911) |
| 6 | 29 Dec 2026 | 1.0.0 | `4e8bce2` | ✅ | Rest countdown on the lock screen | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52590727283) |
| 5 | 29 Dec 2026 | 1.0.0 | `38cbc4e` | ✅ | Google sign-in with cloud sync added | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52588674038) |
| 4 | 29 Dec 2026 | 1.0.0 | `7f4d061` | ⚠️ | Sign-in branch test build. The app built; only the privacy page step failed, because pages publish from main only | step, file named `recomp-log-build-4` · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52587039775) |
| 3 | 29 Dec 2026 | 1.0.0 | `b8aa0ec` | ✅ | Phone layout: room for the status bar, folding header | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52576443085) |
| 2 | 29 Dec 2026 | 1.0.0 | `f054983` | ✅ | First successful Android build | step · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52572740092) |
| 1 | 29 Dec 2026 | 1.0.0 | `f054983` | ❌ | First attempt: stopped at "Unpack the signing key" because the signing secrets weren't set yet | failed, no file · [run](https://github.com/ugxdesigns/recomp-log/actions/runs/52571923969) |

## Where the build files are

- Each run's **Artifacts** section has `recomp-log-<version>-build<N>.zip`, which holds the `.aab` for Play and the `.apk` for installing on a phone. Open the run link in a browser, because the GitHub mobile app doesn't show artifacts.
- GitHub deletes build files after their retention time: 30 days for builds 1–15, and 90 days from build 16 on. Once a build is on Play, Play keeps the `.aab` (Play Console → Test and release → App bundle explorer).
- Every zip from build 16 on also includes `BUILD-INFO.txt`, which gives the version, build number, commit and date.
- To rebuild an old version, run the workflow on its `release/<version>` branch. It gets a new build number, which Play requires anyway.

## When you release a build

1. Upload `recomp-log-<version>-build<N>.aab` to Play. Use the version name as the release name and paste `store/listing/release-notes-<version>.txt` as the release notes.
2. In this file, set the version's **Play Store** column (track and date) and mark the build **on Play**.
3. In `CHANGELOG.md`, update the status line under that version.
4. Create a `release/<version>` branch at the build's commit.

## When you start a new version

1. Change `versionName` in `app.config.json` (1.1.1 for fixes, 1.2.0 for features).
2. Add a section at the top of `CHANGELOG.md`, a row under **Versions** here, and `store/listing/release-notes-<version>.txt` (500 characters max).
3. Add a row under **Every build** for each build.
