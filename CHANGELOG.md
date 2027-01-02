# Fortilean (formerly Recomp Log): version history

Each release has a **version name** (what users see, for example 1.0.0) and a **build number** (the GitHub Actions run number, which Play uses as the version code and which always goes up).
Build files are named `recomp-log-<version>-build<number>.aab`, so the file you upload tells you exactly which version it is.

How versions move:
- **1.0.x**: fixes only (1.0.0 → 1.0.1)
- **1.x.0**: new features (1.0.1 → 1.1.0)
- **2.0.0**: a big change, such as a redesign

To start a new version, change `versionName` in `app.config.json` and add a section at the top of this file.
When a build goes to Google Play, note its build number and the date here.
The full list of builds (date, commit, result, download link) is in [`releases/README.md`](releases/README.md). The Play Store "What's new" text for each version is in `store/listing/release-notes-<version>.txt`.

---

## 1.9.0 (Pro built in, switched off; fixes from 1.8.0 testing)

Build 55 · test build. Includes everything in 1.8.0.

**Build 68 (same app as 67) · Recomp Log is now Fortilean · in closed testing 2 Jan 2027:**
- The app, launcher label, home-screen widget, welcome and sign-up screens, header wordmark (Forti + lean in the accent colour), paywall (Fortilean Pro), help text, notifications, Health Connect entries, feedback email, backups and CSV exports now say Fortilean. Privacy and account-deletion pages too (same web addresses).
- Existing users see “Recomp Log is now Fortilean. Same app, same workouts and data.” once on Today; new sign-ups don't.
- Backups made before the rename still load. Unchanged on purpose: package ID `com.recomplog.app`, Pro product IDs, saved data.

**Build 62 · how-to fixes, tidy on return, design system (test build):**
- **How-to arm fixes:** overhead triceps extensions (dumbbell, kettlebell, cable) now bend behind the head instead of swinging forward; straight-arm pulldown, ski erg and dumbbell pullover keep the arms long; back squat, Smith squat, hack squat and band good morning hold the bar/handles at the shoulders with elbows down; cable crunch keeps the rope by the head; low-to-high cable fly rises with a soft bend; ab wheel keeps the arms straight; high knees pump the arms properly. Burpee tabata now shows the burpee, not high knees.
- **Open cards close when you come back** to the app after 30 seconds or more (a workout in progress keeps its place).
- **Design system:** all colours, type sizes, spacing, corners, layers in `src/css/tokens.css`; app.css uses them; rules in DESIGN.md; a reference page of every token and component at docs/design.html. Type sizes were consolidated to one scale (a few titles changed by 1–2 px).

**Build 60 · first-run tour (test build, draft for review):**
- After sign-up (and the permissions step), an 8-step tour moves around the app with a spotlight and a short tip: today's workout, the suggested weights, Start and ✓, Progress tabs, weighing in, Change my plan, Profile settings, then back to Today. Back, Next, Skip tour; shows once. Replay from Profile → Help → Take the tour.

**Build 58 · (test build):**
- **Recovery and the light-day offer are one card on Today.** A good day is one slim line (tap for why). On a low day the same card turns amber (red for “Rest day?”) with **Make it a light day** under it. No second banner.
- Fixed: “Make it a light day” inside the recovery details did nothing.
- **Colours after launch:** a free user's saved colour goes back to Blue when Pro launches. Pro users keep theirs, and buying Pro while trying on a colour keeps it.

**Build 56 · layout clean-up (test build):**
- **Bottom menu:** icons only, the current tab in a soft pill with a solid icon (names stay for screen readers).
- **Progress → Lifts** in sections: This week · **Strength** (strength by muscle as one compact row per muscle, 1-rep-max trends, recent bests) · **Volume** (sets per muscle, workouts per week) · **Exercises** (the full list, folded; tapping a muscle opens it with just that muscle).
- **Progress → Body:** goal, numbers, 2-week check, weight chart, then the Recomp dashboard, steps (now with today against your goal) and **All weigh-ins** (folded, with a count).
- **Today:** steps moved to Progress → Body; Today keeps one slim recovery line.
- **Profile:** settings are grouped lists instead of wide toggles. On/off is a switch, kg/lb a small toggle, and anything with 3+ choices shows its value and opens a short picker that says what each choice does. Name and numbers share one card. The Pro card is worded around your goal (for example “Losing fat, not muscle?”).
- **Colours:** 25 colours in five groups (Blues, Greens, Warm, Pinks and purples, Neutrals), light and dark, all checked for contrast. After Pro launches, Blue is free and a free user can try any other colour on before buying (it goes back when the sheet closes).
- Fixed: the Recomp dashboard's small trend lines replaced the ones in Strength by muscle.

- **Pro is built in, with the launch switch off:**
  - **Switch:** the app reads `pro.json` on the project website. While `"enabled"` is false, every Pro feature stays open to everyone, as before. Turning it on needs no new release.
  - **Purchases:** through RevenueCat (Google Play Billing), with the `pro` entitlement = an active subscription or lifetime. Stays unlocked offline; Restore purchases; Manage opens Google Play.
  - **Locked features** stay visible, blurred, with one line and **See Pro** (never hidden):
    - Recomp dashboard
    - 1-rep-max trends
    - Sets per muscle over 6 weeks
    - Heart-rate zone analysis
    - Plan editing (buttons show a small PRO tag)
    - Colour themes other than Blue (swatches show a lock)
  - **Paywall:** the spec's headline and features; yearly (7-day trial, pre-selected), monthly and lifetime; the founder price when it's on; fine print. It shows unprompted only after the 3rd rated workout, at most once a week, and never during a workout.
  - **Profile:** one "Recomp Log Pro" row under You: See Pro, or your plan and renewal date with Manage.
  - **Grace:** anyone who already used sync or heart-rate zones when the switch turns on keeps them for 3 months.
  - **Tester preview:** tap the version line (Profile → Help) 5 times to see the app as a free user after launch. Tap 5 times again to turn it off.
- **New views (Pro after launch, open to all until then):**
  - **Recomp dashboard** on Progress → Body: weight, body fat, lean mass, strength (estimated 1-rep max on your main lifts) and steps over 4, 8 or 12 weeks, with a one-line verdict.
  - **Estimated 1-rep max** chart per lift on Lifts.
  - **Sets per muscle, last 6 weeks**, with the 10–20 set band and "Falling behind" flags.
- **Suggestions use Health Connect:** on a low-recovery day, or for leg exercises after a 40+ minute run or ride in the last day, exercises that would have gone up hold last time's weights, and say why.
- **Fixes from testing 1.8.0:**
  - Swipe down closes Change my plan (and the other sheets).
  - Name editing is a pencil next to your name, then one row: field, ✓, ✕.
  - Today no longer has a weigh-in card; weigh-ins are under Progress → Body.
  - Export/backup buttons are equal width.
- **Privacy policy:** new section on purchases (Google Play and RevenueCat).

## 1.8.0 (Health Connect in one tap, a tidier layout, permissions at sign-up)

Build 54 · test build. Includes everything in 1.7.0.

- **Health Connect, one button:** one Connect asks for everything at once on Health Connect's own screen, and you switch off anything you don't want there. It replaces the separate weigh-in and heart-rate buttons. New:
  - **Steps:** today against a daily goal (8,000 by default, changeable), and a 4-week chart under Progress → Body.
  - **Recovery check:** last night's sleep against your usual, plus resting heart rate and HRV against your 30-day normal → Recovered / Take it easier / Rest day?. When it's low, Today suggests a light day; it never changes the plan by itself.
  - **Workouts from other apps:** a run or class from Samsung Health, Fit and others shows in Progress → This week.
  - **Your workouts saved to Health Connect** when you rate them, so other health apps see them. There's an On/Off switch.
  - The app reads only when it's open, and keeps one summary per day on your phone, not raw readings.
- **Today, one slim row:** recovery, steps and weigh-in sit side by side; tap any to see more. Without Health Connect, Today keeps the weigh-in card.
- **Profile regrouped:** You · Workouts (warm-up, form tips, heart-rate zones) · Appearance · **Connections** (Health Connect, Notifications) · Your data · Help.
- **Permissions step:** the last step of sign-up asks for notifications and Health Connect, each with one line on why. It can be skipped, and existing users see it once after updating.
- **Privacy policy** updated for the new Health Connect data.
- **Play Console, before uploading:** add steps, sleep, resting heart rate, HRV and exercise (read and write) to App content → Health apps, and the new types to Data safety. Suggested wording is in `store/README.md`.

## 1.7.0 (test build: how to, bring your history, quicker start)

Build 52 · for testers on your phone only, not for Play until after production. Includes everything in 1.6.0.

- **Form tips (“How to”):** 2–3 short cues for all 164 exercises (e.g. lat pulldown: thighs under the pads, pull to your upper chest, let the bar rise all the way). Custom exercises get cues by movement (anything with “squat”, “row”, “curl”…).
  - Not shown to everyone: Profile → Form tips: **Open on new** (cues open the first time you do an exercise), **Button only** (default: a small How to button, closed) or **Off**. Sign-up sets it from your experience.
- **Export and import** (Profile → Export and import):
  - **Export workouts** and **Export weigh-ins** as CSV files for a spreadsheet.
  - **Bring in workouts** from a **Strong** or **Hevy** export, or a Recomp Log CSV. Shows what it found first (workouts, dates, how each exercise matches: yours, from the library, or new) and asks kg or lb when the file doesn’t say. Warm-up sets and rest timers are left out; days you already logged are skipped, so importing twice adds nothing. Imported workouts show in Progress, in each exercise’s history, and feed your suggestions.
- **Shorter sign-up in three steps:** 1) goal and lifting experience, 2) your plan (with a ready-made plan tucked under “Or pick a ready-made plan”), 3) name, kg or lb and weight, all optional. Goal weight and dates are set later in Profile; Today asks for your weight if you skipped it, and your first weigh-in becomes the starting weight.
- **History opens for past and imported exercises too**, with the year on older workouts.
- **New layout:**
  - **Menu: 4 even tabs, Today first:** Today · Progress · Plan · Profile, with matching outline icons (calendar with a tick, rising line, clipboard, person). No more floating button in the middle.
  - **Progress has three tabs at the top: Lifts · Body · Achievements.** Body (weigh-in form, trend, body fat, waist) moved here from its own tab; Achievements moved here from Profile; the “Last week” recap moved here from Today. Old links to Body still work.
  - **Quick weigh-in on Today:** type your weight and Save, one line. After that it shows “Weighed in today” with a link to the trend. It also replaces the old “No weigh-in for 7 days” banner, and “Add your weight” jumps to it.
  - **Profile grouped under headings:** You (name, numbers, goal and dates, heart-rate zones) · Workouts (warm-up, form tips, reminders) · Appearance (light or dark, colour) · Your data (backup, export and import) · Help (how it works, feedback, troubleshooting).
- 188 screen tests and 63 engine tests (sign-up, form tips, export, Strong and Hevy imports, new layout, tap to open, finishers, goal card, Health Connect card, warm-up pauses, supersets, comeback, energy added).
- **Fixes after build 40:** the top bar now covers the full width when you scroll, with a thin line under it (the Today card used to show at the sides); “How Recomp Log works” is readable again (it had picked up the How to button’s layout and was split into narrow columns); text that still said “under Body” now points to Today or Progress → Body.
- **Fixes after build 41:**
  - **Tapping a closed exercise card opens it** (it didn’t in the list: the tap thought the card was already open). The whole closed card is tappable now, not just its name.
  - **Finishers are real exercises:** the Pull day’s “Finish with 8 min on the bike or rower” and the Push day’s “8 min incline walk” were only notes, so they couldn’t be logged or timed. They’re now **Bike or rower intervals** (HIIT timer, 5–8 rounds, 30 s on, 60 s off) and **Incline treadmill walk** (Zone 2, 8–12 min) at the end of those days. Existing plans are updated once, automatically.
  - **The warm-up matches the day:** its easy cardio uses the same machine as the day’s finisher (Pull day: easy bike or rower; Push day: easy treadmill walk), and at home it’s marching on the spot or easy jumping jacks instead of a machine.
  - **Goal and dates in one place:** it moved from Profile to Progress → Body, next to the goal numbers and weight trend. Your name is edited from the Profile card (Edit).
- **Fixes after build 42:**
  - **Health Connect in one place:** Profile → Your data → Health Connect, with two rows: **Weigh-ins** (weight and body fat from a scale) and **Heart rate** (from a watch or band), each with its own Connect or Stop, and one “Manage access in Health Connect” link. It used to be split: weigh-ins under Progress → Body and heart rate under Profile → heart-rate zones. The zones card now only holds age and max heart rate.
- **From your workout on 1 Jan (build 45):**
  - **Warm-up waits between moves:** when a move’s time is up it buzzes and shows the next one as “Get ready” with its full time, but the clock only starts when you tap **Start**. While waiting: **Skip move** and Back. Next during a move still starts the next one straight away. The first move waits too.
  - **Supersets go A1 → B1 → rest → A2:** after a set of the 2nd exercise the rest starts and the 1st exercise is already showing for its next set (the rest bar says “Next: … set 2”). No rest between A and B. Same in the list view.
  - **Coming back after a break (10+ days off):** Today says welcome back and the next workouts of each exercise ease you in, then go back to normal. 10–20 days off: about 10% then 5% lighter. 3–6 weeks: 20% lighter with 1 set fewer, then 10%, then 5%. 6+ weeks: four steps. Reps start at the bottom of the range. It asks why (optional): **Was sick** or **Injury** adds one extra easy workout at the start (injury also points to Options → Light for anything that still bothers it). Those easier workouts don’t lower your progress: suggestions carry on from before the break.
  - **Energy through the workout:** the end card now also asks your energy at the **start, middle and end** (Fresh · OK · Tired · Empty) and, if it dropped, **what ran out first** (arms & shoulders, legs, back & grip, core, breath). If you faded (e.g. Fresh → Tired, or Empty by the end), the last third of that workout, plus anything in the second half that works what ran out, get the **same weights with 1 set fewer** next time (“Pace it”), so the whole workout stays strong. It says which ones. Easy/Solid/Hard/Too much and “Anything hurt?” stay.
  - **Fewer notifications:** interval, warm-up and rest alerts are now one notification that replaces itself and clears after 30 seconds, instead of a new one for every switch. They’re only sent while the app isn’t on screen (in the app it beeps and buzzes itself; before, HIIT and warm-up alerts also went off while you were in the app). Old leftover alerts are cleared.
  - **Alerts on time, sound and buzz:** background alerts are fired by the app itself at the exact second (the phone stays awake only until the last one), so they no longer depend on Android’s “exact alarms” setting, which made them late. New “Workout alerts” channel with sound and a double buzz. Buzzing in the app works now (the vibrate permission was missing). Coming back to the app after an alert no longer beeps or buzzes a second time, late.
- **How to, with a moving figure (build 46):** the How to button on an exercise now opens an overlay over the workout: a faceless line figure doing one rep (start to end, with both shown faintly), the worked muscles shaded in your theme colour and named underneath, and the cue for each part of the rep. Swipe left (or the second dot) for the grip: your hand on the bar or dumbbell with the thumb in colour, hand width against your shoulders, or foot and pad placement, with 2–3 word labels. The short tips stay underneath. Close with ×, tapping outside, swiping down or back; a running rest shows its time at the top. First 40 exercises have figures (the common lifts); others show the tips only, and more figures come in batches. Drawn in code (`src/js/howto/`), no images, works offline and in dark mode.
  - Lat pulldown corrected after review: sit tall and lean back a little, bar in front of the face to the upper chest, forearms vertical.
- **Every exercise has a figure now (build 47):** all 159 in the library, not just the first 40: machines, kettlebells (with kettlebell grips: handle, both hands, horns, rack), bands (the band drawn in colour), bodyweight and core moves (side plank and windmill from the front, tilting), and cardio (walk, run, treadmill, bike, rower, stair climber, elliptical, ski erg, jump rope, swimming, battle ropes, high knees). Cardio and a few bodyweight moves have no grip slide, so the overlay shows just the motion and the tips. Intervals use the same figure as their machine.
- **Figures for every exercise in your plan (build 48):** figures were only matched to exact library names, so exercises from the built-in plans (“Flat dumbbell press”, “Machine incline press”, “Low-to-high cable fly”…) and ones you named yourself showed tips only. Now each exercise is matched by name, known plan names, then patterns that use its equipment (so “DB RDL” gets the dumbbell Romanian deadlift, “Chest pull over” the pullover, a machine swap the machine version). Checked against all 481 names in the app: plans, plan builder, library and tips. New figures: neutral-grip pull-up and low-to-high cable fly (cables from low, hands sweep up to chest height).
  - Overhead cable triceps extension corrected: split stance with a slight lean, elbows up by your ears, head in front of the arms, straightening forward and up.
- **Sign-in errors are specific (build 51):** if Google sign-in fails, the exact error shows in small text under the message, and goes to crash reports when they’re on.
- **Fixes from the full test run (build 50):**
  - **Nothing lost when the app closes:** changes are saved the moment the app goes to the background or closes.
  - **lb users:** picking lb at sign-up now sets the lifting unit too. A new “Weights in” setting in Profile changes it later.
  - **Starting weights for every exercise:**
    - Fixed a bug where lb users’ body weight was converted twice, so light exercises got no suggestion.
    - Without a weigh-in, the first guess assumes a light lifter and asks for a weigh-in.
    - Carries and the dumbbell pullover get sensible first weights.
  - **“Pace it” only after running empty:** ending a workout tired is normal, so it no longer holds weights back.
  - **Small fixes:** muscle groups for kettlebell halo, high pull, single-leg hip hinge and band pull-apart; tips for hanging knee or leg raise.
  - **Plan builder fits the time you pick:**
    - Each day is filled until the time is used: warm-up, set-up, sets, rests and cardio are all counted.
    - Cardio length follows the workout length.
    - The summary shows the real minutes.
    - Core is capped at about 12 sets a week, and no muscle gets more than about 22–25.
    - Push and pull days stay focused, and dumbbell plans are balanced.
    - Every plan of 3+ days includes shoulder work.
  - **No bench at home?** Home plans ask about a bench, box or sturdy step. Without one, you get floor moves: push-ups, standing press, reverse lunges, split squats, glute bridges.
  - **Achievement pop-ups wait** until the workout is rated, instead of covering the rating card.
  - **How-to figures:**
    - Moves can now go through several positions:
      - Turkish get-up: elbow, hand, bridge.
      - Kettlebell swing: the bell travels in an arc.
      - New burpee figure.
    - Walking and running show a full stride as a loop.
    - One-arm and one-leg moves draw the working side in the theme colour.
    - New grips: EZ bar, V-handle, mixed grip. Notes on deadlift (mixed grip only when heavy) and pulldowns (thumbless is fine).
    - Seated figures seen from the front have their knees apart.
    - Toes rest on the floor instead of dipping into it.
- **Figures checked joint by joint (build 49):** a new audit checks every figure at 9 moments of the rep (knee and hip limits, the working joint's range, joints that should stay still, planted feet, floor, limbs keeping their length), and the key lifts were compared with published form guides. Fixed:
  - Knees bending the wrong way: chest-supported row, bear crawl, decline and pike push-up.
  - Too little range: hack squat (now thighs about level), glute bridges (shoulders down, hips to a straight line, shins vertical).
  - Limbs stretching or shrinking mid-rep: side plank and Copenhagen plank (elbow under the shoulder), high knees, Nordic curl.
  - Impossible angles: rower catch, back extension bottom, dead bug and bicycle crunch legs swinging through the floor.
  - Three-part moves now go through a middle position: kettlebell clean and press (through the rack), kettlebell snatch (through a high pull), overhead press (head back as the bar passes, then through).
  - Bench presses: forearms vertical at the bottom, bar to the lower chest (as form guides describe).
- **Button pairs the same size:** on the achievement pop-up, “See all” is now the same size as “Nice”, and the same for the paired buttons in Plan and Export and import.
- **Privacy policy:** Health Connect is now under Profile → Your data, with heart rate in the same card.

## 1.6.0 (warm up, make it yours)

Build 38 · uploaded to closed testing, in review (1 Jan 2027) · added on 31 Dec at your request. Includes everything in 1.5.0, so it can go to Play on its own whether or not 1.5.0 was uploaded. After this, back to bug fixes only.

- **Warm-up as step 0:** starting today's workout opens a guided warm-up before the first exercise, fitted to the day: lower-body days get leg swings, hip circles, squats, bridges and lunges; upper-body days get arm circles, band pull-aparts, push-ups, open books and scap pulls; full-body days a mix. Each starts with 2 minutes of easy cardio.
  - Each move has its own countdown with a short how-to, Back, Pause, Next and a buzz at every change; alerts on the lock screen work with the screen off. Skip warm-up is always one tap (and the back button skips it).
  - Offered once a day, only before anything is logged. Profile → Warm-up: Full (6 min), Short (3 min) or Off.
  - The warm-up sets before heavy lifts (e.g. 20 × 10, 37.5 × 5) stay as they are.
- **Colour themes:** Profile → Appearance → Colour: Blue (original), Indigo, Burgundy, Orange, Emerald or Black. Changes buttons, the Today card, progress bars, highlights and the status bar tint. Each has its own light and dark version, all checked for readable contrast (4.5:1 or better). Kept on the phone, like light or dark.
- 104 screen tests (warm-up and colours added).

**Fixes after build 37**
- **Do later and Skip are on the exercise card** (no need to open Options first: one less tap). Options keeps the rest.
- **Warm-up is step 0 in the exercise list**, like the other exercises: if you skip it or go back, it stays there with Start (or Again once done).
- **Quieter tick:** no more green ring around the set when you tap ✓, just a small press and fill on the button.
- **Secondary buttons are outline buttons:** + Add an exercise, End workout now and + Add an exercise for today look like buttons, clearly different from the main (filled) button.
- **Indigo is now a deep indigo-dye blue** (like denim), with a soft dyed shading on the Today card and warm-up screen. Checked for contrast in light and dark.
- 106 screen tests.

## 1.5.0 (your plan, your kit, your cardio)

Build 36 · ✅ approved in closed testing. Added on 31 Dec at your request after 1.4.0. Includes everything in 1.4.0 and 1.3.0, so it can go to Play on its own. After this, back to bug fixes only.

**Plan builder**
- **Sign-up builds a plan for you:** pick a goal (lose fat and keep muscle, build muscle, get stronger, fitness and endurance, or general health), 2–6 days a week, where you train (full gym, home with dumbbells, home with kettlebells, or bodyweight and bands), 30–75 minutes, and cardio (none, Zone 2, HIIT or both). A preview shows every day and exercise before you start. The ready-made plans are still there.
- Sets and reps follow the goal: strength 4 × 3–6 on main lifts, muscle 6–10 and 10–15, endurance 10–20 with 60 s rests, and so on. Time decides the number of exercises (4 at 30 min, 7 at 75 min).
- **Change my plan** on the Plan tab: answer the same questions any time and get new days. Exercises in both plans carry on from your history; the rest stays under Progress.

**Exercise library: 86 → 159**
- **Kettlebells** (23): swings, goblet and front squats, clean and press, snatch, Turkish get-up, windmill, rows, carries and more. Weights land on real bell sizes (16 → 20 kg, 28 → 32 kg) instead of adding 2.5 kg, and − / + moves 2 kg.
- **Resistance bands** (11), **more bodyweight moves** (19, including wall sit, dead hang, Nordic curl, inverted row), **cardio** (running, cycling, swimming, ski erg, jump rope) and **8 interval workouts**.

**Cardio**
- **HIIT interval timer:** Start intervals on any HIIT exercise. Get ready, then work and easy rounds with a big countdown, colour per phase, a beep and buzz at every switch, Pause, +1 round and Finish. The lock screen counts down to the end and an alert marks each switch, so it works with the screen off. Finish logs the rounds you did. Next time asks for one more round.
- **Heart-rate zones:** add your age (or your max heart rate) under Profile to see Zones 1–5 in bpm. Zone 2 cardio and HIIT cards show what to aim for: in bpm when known, always in effort ("you can still talk in full sentences").
- **Heart rate from Health Connect (optional):** connect it under Profile → Heart-rate zones. After a cardio or interval exercise, the card shows your average, highest and minutes in the target zone from your watch or band. Without it, zones go by effort.

**Achievements** (were badges)
- **44** in five groups: Consistency, Strength, Volume, Explorer and Body, with bronze, silver and gold levels. New ones include 250 workouts, a half-year streak, a big month, first pull-up and 10 pull-ups, squat or bench your body weight, deadlift 1.5×, 250 and 500 tonnes, 500 and 1,000 sets, cardio minutes, 10 supersets, trying 10 and 25 exercises, first kettlebell, HIIT and Zone 2 sessions, a whole-body week, 100 weigh-ins and reaching your body-fat goal.
- Updating from 1.4.0 records anything you already qualify for quietly, with no flood of pop-ups.

**Fixes after build 32**
- Change my plan: "Use this plan" and "Keep my plan" are the same size, side by side, and don't jump when asking to confirm
- Plan questions (sign-up and Change my plan): removed the big empty gaps between sections (the choice rows had picked up the page's bottom padding); choices in a row share the width evenly; shorter labels ("None", "Bodyweight + bands") so nothing wraps; clearer section titles
- Exercise Options: each section (Today, Superset with, Using, Units, Bar and plates, History) has its own heading with a line between them; superset partners are a clear list, one per row; Do later and Skip share the row evenly
- Wide screens (unfolded Galaxy Fold and Pixel Fold, tablets, landscape): the bottom menu lines up with the centred content instead of stretching edge to edge. Checked every main screen at 8 sizes from a Flip cover screen (340 × 340) to a tablet (1280 × 800): nothing cut off or scrolling sideways

**Play Store**
- New Health Connect permission: **read heart rate** (declare it before uploading).
- The privacy policy now covers heart rate and age.

**Testing**
- 59 engine tests (every one of the 1,600 plan-builder combinations is checked) and 83 screen tests.

## 1.4.0 (feels good, brings you back)

Build 31 · ready to upload to closed testing. Includes everything in 1.3.0, which was never uploaded on its own. 1.5.0 includes all of 1.4.0.

**Motion** (all of it is skipped when the phone's "Remove animations" setting is on)
- Tabs rise in, and their cards fade up one after another
- In a workout, the next exercise slides in from the side you moved toward
- Logging a set: the tick pops and the row glows once; a new week dot pops on Today
- The rest bar slides up; progress bars fill smoothly; the "Workout complete" check springs in
- Buttons press in slightly; the centre Today button greets you once when the app opens

**Rewards**
- **Badges** in Profile: 19 to earn, for example first workout, 10/25/50/100 workouts, a full week, 4/8/12-week streaks, 1/25/100 new bests, 10 and 100 tonnes lifted, weigh-in habits, a superset, a comeback, and reaching your goal weight. Locked ones show your progress, for example 32/50.
- A badge **pops up with a burst of colour** the first time you earn it, never in the middle of a workout. Existing users aren't flooded with old badges: what you've already earned is recorded quietly the first time.
- A **new best** also gets the burst.

**Coming back**
- **Keep your streak:** near the end of a week, if you're close to your goal and it's still possible, Today tells you how many workouts are left.
- **Welcome back:** after a week or more off, Today welcomes you back and reminds you the weights are eased back.

**Testing**
- 50 screen tests now, including badges, the badge pop-up, back closing it, and the welcome-back card.

## 1.3.0 (smoother start, smarter workouts)

Not uploaded: 1.4.0 includes everything here (builds 22–30 were steps; 27's widget showed "Couldn't add widget"). Before uploading: complete **Health Connect permissions** and update **Data safety** in Play Console (see store/README.md).

**Workouts**
- **Starting guess:** an exercise you've never logged gets a light first weight from your body weight and the exercise (for example about 0.5× body weight on squats, 0.15× per dumbbell on presses), labelled "Starting guess". Typing your own weight replaces it.
- **Warm-up sets** for main lifts: the empty bar or about 50%, then 70% and 85% of the top set, shown as tappable chips until the first working set. Not logged, not counted. Skipped for light non-barbell lifts.
- **Rest time by type:** barbell main lifts 2:30, other main lifts 2:00, bodyweight/assisted/carries 1:30, timed holds 1:00, the rest 1:15. After −15s/+15s the rest bar offers "Always rest … on this exercise".
- **Supersets:** "Superset with the next exercise" in the exercise editor, or on the day from a card's **Options → Superset with** (today only, or "Keep in plan"). In a workout you go straight to the partner after each set, rest after both, then back. Labelled in Plan and on the cards.
- Back-off sets on light weights no longer drop by a big step each set.

- **Add an exercise for today:** "+ Add an exercise for today" under the list, or "+ Add an exercise" on the wrap-up screen, picks from the library. It's for today only unless you tick "Also add it to this day in my plan". Its history is kept.
- **Simpler exercise card:** name, target and rest; the coach line; last time in one short line; warm-ups; sets. Plates per side show only for the set you're loading. Everything else (Do later, Skip, superset, equipment, kg/lb, bar and plate calculator, history, light day) is under **Options**. Shorter notes ("Weight per dumbbell"), and the weight column shows the unit.

**Progress and motivation**
- **Weekly streak:** weeks in a row with your workout goal met, on the Today card (from 2 weeks) and in Progress.
- **Last week recap** on Today for the first days of a new week: workouts against goal, sets, new bests, streak and weight change. Dismiss with "Got it".

**Android**
- **Home-screen widget** "Today's workout": your next workout, this week's count and your streak; tap to open the app. (Build 28 fixes "Couldn't add widget" from build 27: the layout used a view type widgets can't show; every build now checks for this.)
- **Health Connect (optional):** Body → Health Connect brings in weight and body fat from a smart scale or other apps (last 30 days on first connect, then whenever you open the app). Read-only; never overwrites weigh-ins you typed. Only the weight and body-fat permissions are requested.
- **Crash reports** (Firebase Crashlytics), on by default, can be turned off in Profile → Troubleshooting. Technical details only, never your log. Privacy policy updated.

**Polish**
- **System back button works everywhere:** it closes a sheet or Options first, then leaves the workout (wrap-up → exercise, exercise → list), closes the exercise editor in Plan, takes other tabs back to Today, steps back through the sign-in pages, and closes the app from Today.
- The "Blue numbers…" help under the exercise list shows only for your first 3 workouts.
- Large system text: set rows, tiles and settings wrap instead of cutting off; screen readers get summaries of the week dots and the workout progress bar; warm-up chips are labelled.
- Library: "Add … as your own" sits under the matches instead of on top.
- "Done ✓ · Review" fits on one line.

**Under the hood**
- The app is now separate files (`src/css`, `src/js/engine.js`, `src/js/app/*.js`) joined at build time.
- New workflow tests drive the real screens in Chrome (workout flow, supersets, starting guesses, rest, new bests, history, library, profile, dark mode) and run in every build with the engine tests (now 34).
- Every build checks that only the weight and body-fat Health Connect permissions are in the app.

## 1.2.0 (easier for new users)

Build 20 · ready to upload to closed testing (build 19 was cancelled while stuck in GitHub's queue)

**New**
- **Exercise library:** "+ Add exercise" opens a searchable list of 86 common gym exercises, filterable by muscle group. Each fills in its type, muscle group, sets, rep range and flags (main lift, each side, one dumbbell, plate-loaded). "Add … as your own" still makes a custom one.
- **Swap** uses the same list; the old exercise's history stays under Progress.
- **Exercise history:** a "History" link on the "Last time" line opens the last 6 workouts of that exercise, the number of workouts and the best result (est. 1-rep max, or reps/seconds/distance for those types).
- **New best:** when an exercise beats every earlier workout of it, its card shows ★ New best and the workout shows a banner with the old and new numbers; the wrap-up and the "Workout complete" card count today's new bests.
- **Reminders (Profile, off by default):** training days (named after the workout that's up next) and weigh-in mornings, with your own days and time. Kept on this phone; uses the notification permission the app already asks for.

**Improved**
- Send feedback card in Profile (planned for 1.1.1)
- Goal line works for any goal: after the target date it says so and points to Profile; a reached goal weight shows "Goal weight reached ✓"

## 1.1.1 (clean-up and polish)

Not uploaded: 1.2.0 includes everything here (builds 16–17 were steps; build 18 was cancelled while stuck in GitHub's queue)

**Workout**
- After the last set of an exercise, the workout waits for your rest to end (or for Skip) before moving to the next exercise; "Next" still goes straight away
- "Do later" and "Skip" move straight to the next exercise (one less tap); "Do now" and "Bring back" open that exercise
- The workout remembers where you were: leave it and come back, and Resume opens the same exercise, never one you put off or skipped
- Progress bar colours: green done, blue current, amber later, outlined skipped; later and skipped exercises sit at the end
- New wrap-up screen at the end: "How was today?" and "Anything hurt?" right in the workout, any exercises not done yet with "Do now", then Finish workout
- "Finish workout early" replaced by "End workout now", which opens the wrap-up screen so nothing ends by surprise
- Rest timer no longer hides under the Today button, and stays dark in dark mode; finishing the workout stops it

**Profile**
- New **Send feedback** card: opens an email to the contact address from app.config.json, with the app version, build and phone model filled in
- One guide, "How Recomp Log works": the quick steps plus how the suggestions work, with a link to show the tips on Today again
- New Troubleshooting section: rest alerts, the lock-screen timer test, privacy policy, and the version with its build number
- "Account and backup" no longer mixes in the rest alert settings

**Store**
- Eight new screenshots in the 1.1 design (made-up profile "Alex"), including dark mode and setup

**Under the hood**
- Removed the leftover claude.ai code (owner mode) and the old artifact copy
- The 23 suggestion-engine tests live in `tests/` and run in every build; a failing test stops the build
- Native debug symbols included in the .aab (clears the Play Console warning)
- Each build zip includes BUILD-INFO.txt; builds are kept 90 days

## 1.1.0 (new design)

Build 15 · submitted to Google Play closed testing on 30 Dec 2026, in review (builds 12–14 were earlier steps) · Code saved as branch `release/1.1.0` · Release notes: `store/listing/release-notes-1.1.0.txt`

**Navigation**
- Bottom menu with five tabs: Today, Progress, Body, Plan, Profile (replaces the tabs at the top)
- Screen title in the header; tapping the current tab scrolls to the top

**Today**
- Today is the raised main button in the middle of the bottom menu
- Change day: tap the day name or “Change day” on the Today card to pick any workout from a sheet (shows focus, exercise count, “Up next” and what's done this week); the date to log for is in the same sheet
- Summary card: day and focus, this week's sessions as dots, goal progress, and a big Start / Resume workout button
- Exercise list is compact: each exercise shows its first target set and suggestion ("Go up · 165 × 6 lb first"); tap to open
- "Workout complete" card with exercises, sets and total weight lifted
- Training day and date picker grouped together

**Focused workout**
- Start workout opens one exercise at a time with a progress strip, previous/next, and "Next: <exercise>" at the bottom
- Moves to the next exercise automatically when the current one is finished; Finish workout leads to the rating
- Bottom menu hides during a workout for more room

**Profile (new)**
- Name, sign-in status, totals (workouts, weigh-ins, training days)
- Goal and dates, Appearance (Auto / Light / Dark), account, backup and rest alerts, How the suggestions work, Show the guide again
- Status bar icons follow the chosen theme

**Guidance**
- "How Recomp Log works" guide on Today for new users; a one-time tip on the first workout screen

**Polish from the UI review**
- Bottom menu: no more grey/blue flash box when tapping; one consistent pressed look
- Workout bar: previous/next are drawn chevrons, centred and the same size; "All" returns to the list
- Plate calculator folds into one line ("Plate calculator") so the sets stay on screen; per-side plates still show under each weight
- Title goes back to "Today" after leaving a workout; setup screen says "Recomp Log"
- Rest bar reads "Next: Back-off · 150 lb × 8 reps"
- Today card goal line shortened so it fits ("Goal 75 kg, <15% fat by 29 Jan")
- "each side" no longer shown for barbell and machine exercises
- Week pill removed from the header (the Today card shows the week)
- Profile: "Synced to your account" on its own line; "Sign in to back up" link when not signed in
- Wording: "workout" used everywhere instead of a mix of "session" and "workout"; "Log tab" references now say Today
- Plan: move-up/down arrows sit on the left around the exercise number; Edit is the only button on the right; more space between rows and in the day settings

**Look**
- Refined bold style: softer cards, rounder buttons, a blue summary card; dark mode fixed throughout

## 1.0.1 (fix)

Build 11 · not uploaded; 1.1.0 includes all of it (builds 8–10 were steps toward this) · Code saved as branch `release/1.0.1` · Release notes: `store/listing/release-notes-1.0.1.txt`

- Lock-screen countdown: no longer marked as a silent notification and no longer requests Android 16 "Live Update" treatment, both of which can keep it off the lock screen on Samsung phones; it is also re-posted at the moment the phone locks
- Fixed the real cause: the rest end time (a millisecond timestamp) was read as empty on Android, so the countdown removed itself immediately. The end alert was unaffected
- Bigger lock-screen countdown: a large clock (40sp) beside "Rest" and what's next, instead of a small time next to the title
- Assisted machines (assisted pull-up, assisted dip): the weight is now treated as help, so getting stronger means less weight. Suggestions are worked out from body weight minus assistance; each set moves on its own; "You've outgrown the machine" when help reaches zero. Detected automatically for any machine exercise named "assisted", plus a new "Assisted machine" equipment option
- Progress for assisted exercises counts less help as stronger; entries with help close to body weight are ignored
- Main lifts: a back-off set that fell well short of its range last time now gets lighter instead of repeating the weight
- Coming back after a break: when 10% lighter would be a much bigger drop because of weight steps (20 lb dumbbell to 15), keep the weight and do fewer reps
- Timed holds: "make it harder" message no longer talks about slowing the lowering
- "Test lock-screen timer" now reports whether the countdown was sent, blocked by Android, or failed

## 1.0.0 (first Google Play release)

Build 7 · submitted to Google Play closed testing on 29 Dec 2026 · Code saved as branch `release/1.0.0` · Release notes: `store/listing/release-notes-1.0.0.txt`

- Build 7 also blocks the advertising ID permission (no ads or analytics).

**Logging and suggestions**
- Suggested weight and reps for every set, from an estimated 1-rep max of each logged set
- Progression tuned to the goal (lose fat, build muscle, maintain): jump caps, stall handling, holds and resets
- Back-off sets from the top set actually done; later sets follow a changed weight
- Light day for the whole session, deload weeks, comeback after a break
- Rate each workout (easy, solid, hard, too much); the next session adjusts
- Barbell, dumbbell, machine or cable per exercise, each with its own weights; one-dumbbell exercises
- Plate calculator with bar choice, kg and lb
- Skip a set (0 reps), skip or postpone an exercise

**Rest timer**
- Countdown in the app with sound, ±15 s and skip
- Countdown on the lock screen and an alert when the rest is over; screen stays on while resting
- "Test lock-screen timer" button under Plan → Account, backup and rest alerts

**Progress and body**
- Weekly sessions, sets and new bests; strength trend per lift and per muscle group
- Weigh-ins with a 7-day average against the plan; two-week pace check

**Routine**
- Templates (5-day recomp, 3-day full body, 4-day upper/lower, build your own); add, swap, reorder and edit exercises

**Account and data**
- Optional Google sign-in with cloud sync (Firebase); use without an account keeps everything on the phone
- Welcome, sign-up and sign-in screens
- Phone entries move to the account on first sign-in
- Sign out and delete account in the app; account deletion page on the web
- Backup to a file (Drive, email, Files) and restore

**Phone layout**
- Room for the status bar; compact header that folds away when scrolling

Built on Capacitor 9, target Android API 37, minimum Android 8.0 (API 26).
