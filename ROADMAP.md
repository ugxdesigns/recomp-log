# Recomp Log: plan for 31 Dec 2026 – 13 Jan 2027

**Goal for these two weeks:** keep the closed test running with 12+ testers, make the app easy to start for people who aren't you, and be ready to apply for production when the 14 days are up.

Google's rule for new personal developer accounts: at least 12 testers must stay opted in to the closed test for the 14 days in a row before you apply for production. The clock only starts once 12 are in, so recruiting testers comes first.

| Release | Target | Theme |
|---|---|---|
| **1.1.1** | ~5 Jan | Solid ground: feedback, clean-up, safety nets |
| **1.2.0** | ~12 Jan | Easier for new users: exercise library, history, reminders |

---

## Week 1 · 31 Dec – 6 Jan · version 1.1.1

### You (not code)
- [x] **Recruit 15–20 testers.** (invites sent 31 Dec) Aim above 12, because a few will drop out and the 14 days have to be unbroken. Add their Gmail addresses to the closed-test email list, then send them the opt-in link.
- [ ] Use 1.1.0 at the gym yourself and note anything awkward.

### Improve
- [x] **Send feedback** in Profile. It opens an email to ugx.designs@gmail.com with the version, build and phone model filled in. The app has no analytics, so testers need a way to report problems.
- [x] **Rest before moving on.** In a workout, wait for the rest timer before jumping to the next exercise. Right now it moves as soon as the last set is ticked.
- [x] **New store screenshots** that show the 1.1 design. The current ones show 1.0, and Play reviews the listing at the production application.
- [x] **Debug symbols in the build** (one Gradle setting), so the Play warning goes away and any native crash is readable.

### Remove what's no longer needed
- [x] **claude.ai owner mode:** code that only ran inside the original claude.ai artifact (owner vs member data paths). The Android app never uses them.
- [x] **`src/claude-artifact-v18.html`:** the old artifact copy. Git history keeps it.
- [x] **One guide instead of two.** The Today intro card and "How the suggestions work" in Profile overlap, so merge them into one guide that Profile can reopen.
- [x] **"Test lock-screen timer"** moves out of the main Profile card into a small **Troubleshooting** section. It's a developer check, not an everyday setting.
- [ ] **Old branches:** delete `ui-1.1` and `google-signin`; both are merged. Keep the `release/*` branches.

### Safety nets
- [x] **Logic tests in the repo.** The 23 suggestion-engine tests (assisted machines, back-offs, comebacks, timed holds) currently exist only in a temporary workspace. Move them to `tests/` and run them in every build, so a build fails before a wrong suggestion reaches testers.
- [ ] Release 1.1.1 to closed testing and record it in `releases/README.md`.

---

## Week 2 · 7 – 13 Jan · version 1.2.0

### New
- [x] **Exercise library.** "+ Add exercise" opens a searchable list of about 80 common gym exercises. Each one fills in its equipment, muscle group, sets and rep range, and assisted machines are set up correctly. Typing your own exercise still works. This is the biggest gap for a new user, who currently has to type and configure every exercise.
- [x] **Exercise history.** Tap an exercise's name in a workout to see the last five times you did it, plus your best set and estimated 1-rep max.
- [x] **Reminders (optional, off by default).** A morning nudge on training days and on weigh-in days. Uses the notification permission the app already has.

### Improve
- [x] **New best!** A small celebration when a set beats your previous best, and the count in the "Workout complete" card.
- [x] **Goal for everyone.** Check that setup works for any goal, height and date, not only a 12-week recomp. A shorter or open-ended plan shouldn't show odd "Week 8 of 12" text.

### Get ready for production
- [ ] Recheck the store listing, Data safety, content rating and privacy policy against 1.2.0.
- [ ] Write down answers for the production application (who tested, how you collected feedback, what you changed because of it). The feedback button from week 1 provides this.
- [ ] Release 1.2.0 to closed testing. **Apply for production** once 12+ testers have been in for 14 days in a row.

---

## 1.3.0 · Smoother start, smarter workouts (started 31 Dec)

### Workouts
- [x] **Starting weights:** a first-time exercise asks "What did you lift last time?" or "Not sure", with sensible starting points
- [x] **Warm-up sets** for main lifts, worked out from the top set; they don't count toward progress
- [x] **Rest time per exercise**, with defaults by type (main lifts longer, isolation shorter)
- [x] **Supersets:** pair two exercises back to back in Plan and in the workout
- [x] **Weekly summary and streaks**

### Polish
- [x] **Trim Today:** the "Blue numbers…" help shows only for the first few workouts
- [x] **Accessibility:** large system text, TalkBack labels on sets and the rest timer, contrast

### Android
- [x] **Crash reports** (Firebase Crashlytics); privacy policy and Data safety updated to say so
- [x] **Health Connect:** weigh-ins from a smart scale or other apps
- [x] **Home-screen widget:** today's workout and what's next

### Behind the scenes
- [x] **App code split into modules** instead of one 4,000-line file
- [x] **Workflow tests** (start, log, rest, later/skip, wrap-up) run in every build alongside the engine tests

## 1.4.0 · Make it feel good and bring people back (started 31 Dec)

- [x] **Animations:** smoother screen changes, set ticks, progress bar fills, rest timer, new-best moments
- [x] **Rewards:** badges (first workout, 10/50/100 workouts, streaks, new-best counts, consistency weeks, goal reached), a badge shelf in Profile, and a moment when one is earned
- [x] **Coming-back nudges:** streak protection and a gentle "pick up where you left off" after a break

## 1.5.0 · Your plan, your kit, your cardio (added 31 Dec at your request)

- [x] **Achievements:** renamed from badges, 44 in 5 groups (Consistency, Strength, Volume, Explorer, Body) with bronze, silver and gold
- [x] **Exercise library:** 86 → 159, with kettlebells (real bell sizes), bands, bodyweight, cardio and interval workouts
- [x] **Plan builder at sign-up:** goal, 2–6 days, gym or home (dumbbells, kettlebells, bodyweight), 30–75 min, Zone 2 / HIIT cardio; **Change my plan** on the Plan tab
- [x] **HIIT interval timer** with lock-screen countdown and alerts
- [x] **Heart-rate zones:** from Health Connect heart rate when connected, by effort when not

## 1.6.0 · Warm up, make it yours (added 31 Dec at your request)

- [x] **Warm-up as step 0**, fitted to the day, with a timer per move (Full, Short or Off)
- [x] **Colour themes:** Blue, Indigo, Burgundy, Orange, Emerald, Black, light and dark

## After 1.6.0: bug fixes only

From 1.6.x on, no new features: only bug fixes, tester feedback fixes, and Play policy updates, until production is stable. New ideas go under **Later**.

## Later (not in these two weeks)

| Idea | Why it waits |
|---|---|
| CSV export | Backup already covers moving data |
| Protein tracker | New area of the app; only if testers ask |
| **Watch, step 1:** buttons on notifications (+15s and Skip on the rest alert, Done for the next set) | Small change to the phone app; the buttons show on a paired Wear OS watch (incl. Galaxy Watch) automatically. First wearable step, before any iPhone work. A first version was in test build 43 and taken out in 44: it will be done properly together with the watch app |
| **Watch, step 2:** Wear OS app with live heart rate | A separate app in Kotlin, synced with the phone: rest timer and Done on the wrist, live zone during cardio and HIIT. Only if testers ask after step 1; needs a real watch to test and its own Play review |
| iPhone version | After the watch steps. Capacitor can build it, but it needs a Mac and an Apple developer account ($99/yr). Apple Watch comes after this |

## How to change this plan
Tick items as they ship, move anything unfinished to the next release, and add tester requests under **Later** with a note of who asked.
