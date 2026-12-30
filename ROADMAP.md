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
- [ ] **Recruit 15–20 testers.** Aim above 12, because a few will drop out and the 14 days have to be unbroken. Add their Gmail addresses to the closed-test email list, then send them the opt-in link.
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
- [ ] **Exercise library.** "+ Add exercise" opens a searchable list of about 80 common gym exercises. Each one fills in its equipment, muscle group, sets and rep range, and assisted machines are set up correctly. Typing your own exercise still works. This is the biggest gap for a new user, who currently has to type and configure every exercise.
- [ ] **Exercise history.** Tap an exercise's name in a workout to see the last five times you did it, plus your best set and estimated 1-rep max.
- [ ] **Reminders (optional, off by default).** A morning nudge on training days and on weigh-in days. Uses the notification permission the app already has.

### Improve
- [ ] **New best!** A small celebration when a set beats your previous best, and the count in the "Workout complete" card.
- [ ] **Goal for everyone.** Check that setup works for any goal, height and date, not only a 12-week recomp. A shorter or open-ended plan shouldn't show odd "Week 8 of 12" text.

### Get ready for production
- [ ] Recheck the store listing, Data safety, content rating and privacy policy against 1.2.0.
- [ ] Write down answers for the production application (who tested, how you collected feedback, what you changed because of it). The feedback button from week 1 provides this.
- [ ] Release 1.2.0 to closed testing. **Apply for production** once 12+ testers have been in for 14 days in a row.

---

## Later (not in these two weeks)

| Idea | Why it waits |
|---|---|
| Health Connect: weigh-ins from a smart scale | Needs a Play permission declaration; do it after production |
| Home-screen widget: today's workout and the next set | Native Android work; nice-to-have |
| Supersets (two exercises back to back) | Changes how workouts are stored |
| Rest time per exercise | Small, but wait for tester feedback |
| Warm-up sets for main lifts | Useful; depends on the exercise library |
| CSV export | Backup already covers moving data |
| iPhone version | Capacitor can build it, but it needs a Mac and an Apple developer account ($99/yr) |

## How to change this plan
Tick items as they ship, move anything unfinished to the next release, and add tester requests under **Later** with a note of who asked.
