// ---------- 1.7.0 · How to: 2–3 form cues for every exercise ----------
// Keyed by a simplified name (lower case, no brackets, "DB" → "dumbbell"). Custom exercises fall back to cues by movement.
const CUES = {
  'ab wheel rollout': ['Start on your knees, arms straight under your shoulders', 'Roll out slowly with a flat back; stop before your hips sag', 'Pull back with your abs, not your arms'],
  'arnold press': ['Start with palms facing you at chin height', 'Rotate your palms forward as you press up', 'Reverse the turn on the way down'],
  'assisted dip': ['More assistance = easier; lower it as you get stronger', 'Lean slightly forward, elbows tucked back', 'Go down until your upper arms are about level, then press up'],
  'assisted or bodyweight pull-up': ['Start from a full hang, shoulders pulled down', 'Pull your chest toward the bar, elbows down to your sides', 'Lower all the way under control'],
  'assisted pull-up': ['More assistance = easier; take some off as you get stronger', 'Pull your chest to the bar, elbows down to your sides', 'Lower all the way to straight arms'],
  'back extension': ['Hips just off the pad, back flat', 'Lower by bending at the hips, not rounding your back', 'Come up until your body is straight, no further'],
  'band chest press': ['Anchor the band behind you at chest height', 'Press straight forward, shoulders down', 'Control the band on the way back'],
  'band curl': ['Stand on the band, elbows by your sides', 'Curl up without swinging', 'Lower slowly against the band'],
  'band face pull': ['Anchor at face height, palms down', 'Pull toward your forehead, elbows high and wide', 'Squeeze your upper back for a second'],
  'band good morning': ['Band under your feet and behind your neck', 'Push your hips back with a flat back, soft knees', 'Stand up by squeezing your glutes'],
  'band lateral raise': ['Stand on the band, slight bend in the elbows', 'Raise your arms out to shoulder height', 'Lower slowly; don’t shrug'],
  'band pull-apart': ['Arms straight in front at shoulder height', 'Pull the band apart to your chest', 'Squeeze your shoulder blades, then return slowly'],
  'band pulldown': ['Anchor the band high, kneel or stand under it', 'Pull your elbows down to your sides, chest up', 'Let your arms rise slowly'],
  'band row': ['Anchor at chest height, sit or stand tall', 'Pull your elbows back past your body', 'Squeeze your shoulder blades, then return slowly'],
  'band triceps pushdown': ['Anchor high, elbows pinned to your sides', 'Push down until your arms are straight', 'Only your forearms move'],
  'banded glute bridge': ['Band just above your knees, push them out', 'Drive through your heels and lift your hips', 'Squeeze your glutes at the top for a second'],
  'banded lateral walk': ['Band above your knees or ankles, half squat', 'Step sideways, keep tension in the band', 'Don’t let your knees cave in'],
  'barbell back squat': ['Bar on your upper back, feet shoulder-width', 'Sit down and back, knees follow your toes, chest up', 'Go as deep as you can with a flat back, drive up through your whole foot'],
  'barbell bench press': ['Eyes under the bar, shoulder blades squeezed back', 'Lower to mid-chest, elbows about 45° from your body', 'Feet planted; press up and slightly back'],
  'barbell curl': ['Hands shoulder-width, elbows by your sides', 'Curl without leaning back', 'Lower all the way, slowly'],
  'barbell row': ['Hinge forward until your back is about 45°, flat back', 'Pull the bar to your lower ribs', 'Lower under control; don’t jerk with your back'],
  'battle ropes': ['Soft knees, hips back, chest up', 'Fast waves from your shoulders, not your back', 'Keep breathing; go all-out in the work part'],
  'bear crawl': ['Hands under shoulders, knees just off the floor', 'Move opposite hand and foot together, small steps', 'Keep your back flat and hips low'],
  'bench dip': ['Hands on the bench edge, fingers forward', 'Lower until your elbows reach about 90°', 'Shoulders down; push back up'],
  'bicycle crunch': ['Lower back pressed into the floor', 'Elbow toward the opposite knee, slowly', 'Straighten the other leg fully'],
  'bike sprints': ['Set a resistance you can only spin fast for the work time', 'Sprint hard seated or standing', 'Easy parts: spin slowly and breathe'],
  'bird dog': ['On hands and knees, back flat', 'Reach one arm and the opposite leg out long', 'Hold a second without your hips tipping'],
  'bodyweight intervals': ['Pick one: burpees, mountain climbers or high knees', 'Go hard for the work part, keep good form', 'Walk or march during the easy part'],
  'bodyweight squat': ['Feet shoulder-width, toes slightly out', 'Sit down between your heels, chest up', 'Stand up by pushing the floor away'],
  'brisk walk': ['A pace where you can talk but not sing', 'Swing your arms, tall posture', 'Go steady the whole time'],
  'bulgarian split squat': ['Back foot on a bench, front foot about a stride ahead', 'Lower straight down until your back knee nearly touches', 'Push up through your front heel'],
  'cable crunch': ['Kneel, rope by your head', 'Curl your ribs toward your hips, rounding your back', 'Don’t sit back on your heels to move the weight'],
  'cable curl': ['Elbows pinned by your sides', 'Curl up and squeeze', 'Lower slowly; the cable keeps tension all the way'],
  'cable fly': ['Slight bend in the elbows, keep it fixed', 'Bring your hands together in a hugging arc', 'Open slowly until you feel a stretch in your chest'],
  'cable lateral raise': ['Cable low on the other side, slight bend in the elbow', 'Raise out to shoulder height', 'Lower slowly; don’t lean'],
  'cable pull-through': ['Face away from the cable, rope between your legs', 'Push your hips back with a flat back', 'Snap your hips forward and squeeze your glutes'],
  'chest-supported row': ['Chest on the pad the whole time', 'Pull your elbows back and squeeze your shoulder blades', 'Lower all the way to a stretch'],
  'chin-up': ['Palms facing you, start from a full hang', 'Pull your chest toward the bar', 'Lower all the way to straight arms'],
  'close-grip bench press': ['Hands just inside shoulder-width', 'Elbows tucked close to your body', 'Lower to lower chest, press with your triceps'],
  'close-grip lat pulldown': ['Narrow handle, lean back slightly', 'Pull to your upper chest, elbows down', 'Let your arms rise fully for the stretch'],
  'copenhagen plank': ['Side plank with your top leg on a bench', 'Lift your hips into a straight line', 'Squeeze your inner thigh; shorter lever (knee on bench) is easier'],
  'cycling': ['A steady effort you can talk through', 'Smooth pedalling, relaxed shoulders', 'Stay in your zone; ease off on hills if needed'],
  'dead bug': ['Lower back pressed into the floor', 'Lower one arm and the opposite leg slowly', 'Breathe out as they go down; switch sides'],
  'dead hang': ['Hang from a bar with straight arms', 'Shoulders slightly engaged, not up by your ears', 'Breathe; feet off the floor'],
  'deadlift': ['Bar over mid-foot, shins close to the bar', 'Flat back, chest up, push the floor away', 'Stand tall at the top; lower by pushing hips back'],
  'decline push-up': ['Feet on a bench, hands on the floor', 'Body straight from head to heels', 'Lower your chest, elbows about 45°'],
  'dip': ['Lean slightly forward, elbows back', 'Lower until your upper arms are about level', 'Press up without shrugging'],
  'dumbbell romanian deadlift': ['Dumbbells in front of your thighs, soft knees', 'Push your hips back with a flat back', 'Stop when you feel your hamstrings, then stand up'],
  'dumbbell bench press': ['Shoulder blades squeezed back, feet planted', 'Lower to the sides of your chest, elbows about 45°', 'Press up and slightly together'],
  'dumbbell curl': ['Elbows by your sides, palms forward', 'Curl up without swinging', 'Lower all the way, slowly'],
  'dumbbell floor press': ['Lie on the floor, knees bent', 'Lower until your upper arms touch the floor', 'Pause, then press up'],
  'dumbbell fly': ['Slight bend in the elbows, keep it fixed', 'Open your arms wide until you feel a stretch', 'Hug the weights back up over your chest'],
  'dumbbell hip thrust': ['Upper back on a bench, dumbbell on your hips', 'Drive through your heels, chin tucked', 'Squeeze your glutes hard at the top'],
  'dumbbell lateral raise': ['Slight bend in the elbows, lean forward a touch', 'Raise out to shoulder height, lead with your elbows', 'Lower slowly; light weight is fine'],
  'dumbbell overhead triceps extension': ['Hold one dumbbell overhead with both hands', 'Lower behind your head, elbows pointing up', 'Straighten your arms without flaring your elbows'],
  'dumbbell pullover': ['Upper back across a bench, dumbbell over your chest', 'Lower it behind your head with slightly bent arms', 'Pull it back over your chest using your lats'],
  'dumbbell shrug': ['Arms straight, dumbbells at your sides', 'Lift your shoulders straight up to your ears', 'Pause, then lower slowly; no rolling'],
  'dumbbell step-up': ['Whole foot on the box', 'Drive up through the top heel, don’t push off the back foot', 'Step down slowly'],
  'elliptical': ['Steady pace you can talk through', 'Stand tall, light grip on the handles', 'Push and pull evenly'],
  'exercise bike': ['Seat at hip height, slight knee bend at the bottom', 'Steady pace you can talk through', 'Relaxed shoulders'],
  'face pull': ['Rope at face height, palms down', 'Pull toward your forehead, elbows high and wide', 'Squeeze your upper back, return slowly'],
  'farmer carry': ['Heavy weights at your sides, stand tall', 'Short, quick steps, shoulders down', 'Don’t lean; grip hard'],
  'flat dumbbell press': ['Shoulder blades squeezed back, feet planted', 'Lower to the sides of your chest', 'Press up and slightly together'],
  'front squat': ['Bar on the front of your shoulders, elbows high', 'Sit straight down, chest up', 'Drive up through your whole foot'],
  'glute bridge': ['Feet flat, close to your hips', 'Drive through your heels and lift your hips', 'Squeeze at the top; don’t arch your lower back'],
  'goblet squat': ['Hold one dumbbell at your chest', 'Sit down between your knees, chest up', 'Elbows inside your knees at the bottom'],
  'hack squat': ['Back flat against the pad, feet shoulder-width', 'Lower until your thighs are about level', 'Push through your whole foot; don’t lock your knees'],
  'hammer curl': ['Palms facing each other', 'Curl up without swinging', 'Lower slowly'],
  'hanging knee raise': ['Hang with shoulders engaged', 'Lift your knees to your chest, curling your hips', 'Lower slowly; no swinging'],
  'standing dumbbell shoulder press': ['Stand tall, ribs down, glutes tight', 'Press up, not forward', 'Lower to ear height'],
  'close-grip push-up': ['Hands under your shoulders', 'Elbows brush your ribs on the way down', 'Body in one straight line'],
  'kettlebell glute bridge': ['Bell on your hips, held with both hands', 'Drive through your heels to a straight line', 'Squeeze at the top, no arching'],
  'kettlebell split squat': ['Bell at your chest, long stance', 'Drop the back knee straight down', 'Push up through the front foot'],
  'hanging knee or leg raise': ['Hang with shoulders engaged', 'Knees to chest to start; straight legs to hip height once that’s easy', 'Curl your hips up, don’t just lift your legs', 'Lower slowly; no swinging'],
  'hip abduction machine': ['Sit tall, pads on the outside of your knees', 'Push your knees out and pause', 'Return slowly'],
  'hip adduction machine': ['Sit tall, pads on the inside of your knees', 'Squeeze your knees together', 'Open slowly'],
  'hip thrust': ['Upper back on a bench, bar over your hips (use a pad)', 'Drive through your heels, chin tucked', 'Squeeze your glutes hard at the top'],
  'hollow hold': ['Lower back pressed into the floor', 'Arms and legs out long, just off the floor', 'Bend your knees to make it easier'],
  'incline barbell bench press': ['Bench at about 30°', 'Lower to your upper chest', 'Shoulder blades back, press straight up'],
  'incline dumbbell curl': ['Lean back on an incline bench, arms hanging', 'Curl without moving your elbows forward', 'Lower all the way for the stretch'],
  'incline dumbbell press': ['Bench at about 30°', 'Lower to your upper chest, elbows about 45°', 'Press up and slightly together'],
  'incline machine press': ['Seat so the handles line up with your upper chest', 'Press forward without shrugging', 'Control the way back'],
  'incline treadmill walk': ['Incline 8–12%, a speed you can talk at', 'Don’t hold the rails', 'Stand tall, steady steps'],
  'inverted row': ['Hang under a bar or rings, body straight', 'Pull your chest to the bar', 'Lower slowly; bend your knees to make it easier'],
  'jump rope': ['Small jumps on the balls of your feet', 'Turn the rope with your wrists', 'Keep a steady rhythm'],
  'jump rope intervals': ['Fast skips in the work part', 'Small jumps, wrists turning the rope', 'Easy part: march or skip slowly'],
  'kettlebell russian twist': ['Sit leaning back, kettlebell at your chest', 'Rotate side to side from your ribs', 'Feet down is easier, up is harder'],
  'kettlebell clean and press': ['Swing the bell up to rest on your forearm at your shoulder', 'Press overhead, biceps by your ear', 'Lower to the shoulder, then let it swing down'],
  'kettlebell curl': ['Hold the handle, elbows by your sides', 'Curl up without swinging', 'Lower slowly'],
  'kettlebell deadlift': ['Bell between your feet', 'Hips back, flat back, grab the handle', 'Stand up by pushing the floor away'],
  'kettlebell farmer carry': ['A heavy bell in each hand, stand tall', 'Short, quick steps', 'Shoulders down; don’t lean'],
  'kettlebell floor press': ['Lie on the floor, bell on its side at your chest', 'Press up, wrist straight', 'Lower until your upper arm touches the floor'],
  'kettlebell front squat': ['Bell held at your chest on your forearm', 'Sit straight down, chest up', 'Drive up through your whole foot'],
  'kettlebell goblet squat': ['Hold the bell by its horns at your chest', 'Sit down between your knees, chest up', 'Elbows inside your knees at the bottom'],
  'kettlebell halo': ['Hold the bell upside down by its horns', 'Circle it slowly around your head', 'Keep your ribs down; change direction each set'],
  'kettlebell high pull': ['Hinge and swing the bell up', 'Pull your elbow high and back at chest height', 'Let it swing down and repeat'],
  'kettlebell hip thrust': ['Upper back on a bench, bell on your hips', 'Drive through your heels', 'Squeeze your glutes at the top'],
  'kettlebell overhead press': ['Bell at your shoulder, on your forearm', 'Press straight up, biceps by your ear', 'Squeeze your glutes so you don’t lean back'],
  'kettlebell overhead triceps extension': ['Hold the bell by its horns overhead', 'Lower behind your head, elbows up', 'Straighten your arms'],
  'kettlebell pullover': ['Upper back on a bench or lie on the floor', 'Lower the bell behind your head with slightly bent arms', 'Pull it back over your chest'],
  'kettlebell reverse lunge': ['Bell at your chest or by your side', 'Step back and lower your back knee', 'Push up through your front heel'],
  'kettlebell row': ['Hand on a bench, flat back', 'Pull the bell to your hip', 'Lower to a full stretch'],
  'kettlebell snatch': ['Hike the bell back like a swing', 'Snap your hips and punch it straight overhead', 'Let the bell roll over your wrist softly; learn it light'],
  'kettlebell step-up': ['Bell at your chest or by your side', 'Whole foot on the box, drive up through the heel', 'Step down slowly'],
  'kettlebell suitcase carry': ['One bell in one hand', 'Stand perfectly straight; don’t lean toward it', 'Walk, then switch hands'],
  'kettlebell swing': ['Hike the bell back between your legs, flat back', 'Snap your hips forward: the bell floats to chest height', 'It’s a hip hinge, not a squat or an arm lift'],
  'kettlebell swing intervals': ['Hip hinge, snap your hips, bell to chest height', 'Go hard in the work part with good form', 'Park the bell and breathe in the easy part'],
  'kettlebell windmill': ['Bell locked out overhead, eyes on it', 'Push your hip out and reach down your leg with the other hand', 'Move slowly; go only as low as you can control'],
  'lat pulldown': ['Thighs under the pads, hands a bit wider than shoulders', 'Pull the bar to your upper chest, elbows down', 'Let the bar rise all the way for the stretch'],
  'leg extension': ['Pad on your lower shins, knees in line with the pivot', 'Straighten your legs and squeeze', 'Lower slowly'],
  'leg press': ['Feet shoulder-width in the middle of the plate', 'Lower until your knees are near your chest, lower back down', 'Push through your whole foot; don’t lock your knees'],
  'leg-press calf raise': ['Balls of your feet on the bottom edge', 'Push all the way up on your toes', 'Lower slowly into a full stretch'],
  'lying leg curl': ['Knees just off the pad, hips down', 'Curl your heels to your glutes', 'Lower slowly'],
  'machine chest press': ['Handles at chest height', 'Press forward without shrugging', 'Control the way back'],
  'machine lateral raise': ['Pads on your upper arms', 'Raise to shoulder height', 'Lower slowly'],
  'machine row': ['Chest against the pad', 'Pull your elbows back, squeeze your shoulder blades', 'Return to a full stretch'],
  'machine shoulder press': ['Handles at shoulder height', 'Press up without arching your back', 'Lower under control'],
  'nordic curl': ['Kneel with your ankles anchored', 'Lower your body forward as slowly as you can, hips straight', 'Catch yourself with your hands; push back up'],
  'one-arm dumbbell row': ['Hand and knee on a bench, flat back', 'Pull the dumbbell to your hip', 'Lower to a full stretch'],
  'overhead cable triceps extension': ['Face away from the cable, rope behind your head', 'Straighten your arms forward and up', 'Elbows stay pointing forward'],
  'overhead press': ['Bar at your collarbones, hands just outside shoulders', 'Squeeze your glutes, press straight up, head through at the top', 'Lower to your collarbones'],
  'pallof press': ['Stand side-on to the cable, handle at your chest', 'Press straight out and hold', 'Don’t let the cable twist you'],
  'pec deck': ['Seat so the handles are at chest height', 'Bring your arms together in an arc', 'Open slowly to a stretch'],
  'pike push-up': ['Hips high, hands and feet on the floor', 'Lower your head toward the floor between your hands', 'Press back up'],
  'plank': ['Elbows under shoulders, body straight', 'Squeeze your glutes and abs', 'Don’t let your hips sag or pike up'],
  'preacher curl machine': ['Armpits snug on the pad', 'Curl up and squeeze', 'Lower slowly to almost straight'],
  'pull-up': ['Hands a bit wider than shoulders, full hang', 'Pull your chest toward the bar, elbows down', 'Lower all the way'],
  'pull-up or assisted pull-up': ['Full hang, shoulders down', 'Pull your chest toward the bar', 'Use assistance until you can do clean reps'],
  'push-up': ['Hands just wider than shoulders, body straight', 'Lower your chest to the floor, elbows about 45°', 'From your knees is fine to start'],
  'rear-delt dumbbell fly': ['Hinge forward, flat back', 'Raise the dumbbells out wide, slight elbow bend', 'Lead with your elbows; light weight'],
  'reverse lunge': ['Step back and lower your back knee', 'Front shin stays fairly upright', 'Push up through your front heel'],
  'reverse pec deck': ['Face the pad, handles at shoulder height', 'Pull your arms back in an arc', 'Squeeze your upper back, return slowly'],
  'romanian deadlift': ['Bar against your thighs, soft knees', 'Push your hips back with a flat back', 'Stop when you feel your hamstrings, then stand up'],
  'rope pushdown': ['Elbows pinned by your sides', 'Push down and spread the rope at the bottom', 'Only your forearms move'],
  'rower sprints': ['Drive with your legs first, then lean back, then pull', 'Go hard in the work part', 'Row easy in the rest part'],
  'rowing machine': ['Legs, then back, then arms; reverse on the way back', 'A steady pace you can talk through', 'Don’t hunch'],
  'running': ['A pace you can talk through for Zone 2', 'Short, light steps', 'Relaxed shoulders and hands'],
  'russian twist': ['Sit leaning back, hands together', 'Rotate side to side from your ribs', 'Feet down is easier, up is harder'],
  'seated db shoulder press': ['Back against the bench, dumbbells at shoulder height', 'Press up and slightly together', 'Lower until your elbows are just below your shoulders'],
  'seated cable row': ['Sit tall, slight knee bend', 'Pull the handle to your belly, elbows back', 'Let your arms go forward without rounding your back'],
  'seated calf raise': ['Pads on your lower thighs', 'Push up onto your toes', 'Lower slowly to a full stretch'],
  'seated dumbbell shoulder press': ['Back against the bench, dumbbells at shoulder height', 'Press up and slightly together', 'Lower until your elbows are just below your shoulders'],
  'seated leg curl': ['Pad above your heels, thigh pad snug', 'Curl your heels down and back', 'Return slowly'],
  'side plank': ['Elbow under your shoulder, body straight', 'Lift your hips high', 'Knees bent is easier'],
  'single-arm cable row': ['Stand or sit side-on, handle in one hand', 'Pull your elbow back past your body', 'Reach forward for a stretch'],
  'single-leg romanian deadlift': ['Stand on one leg, soft knee', 'Hinge forward as the back leg rises, hips square', 'Stand up by squeezing your glute'],
  'single-leg calf raise': ['Ball of one foot on a step, hold on for balance', 'Push all the way up', 'Lower slowly below the step'],
  'single-leg glute bridge': ['One foot flat, the other leg up', 'Drive through the heel and lift your hips', 'Keep your hips level'],
  'single-leg hip hinge': ['Stand on one leg, soft knee', 'Hinge forward as the back leg rises', 'Keep your hips square'],
  'single-leg kettlebell deadlift': ['Bell in the opposite hand to the standing leg', 'Hinge forward as the back leg rises', 'Stand up by squeezing your glute'],
  'ski erg': ['Reach tall, then pull down with your arms and hinge at the hips', 'Let your arms float back up', 'Steady rhythm'],
  'skull crusher': ['Lie on a bench, bar over your forehead', 'Bend only at the elbows, lowering to your forehead', 'Straighten your arms without flaring'],
  'smith machine squat': ['Feet slightly in front of the bar', 'Sit down, knees follow your toes', 'Push through your whole foot'],
  'split squat': ['Long stride, back heel up', 'Lower straight down', 'Push up through your front heel'],
  'stair climber': ['Stand tall, light touch on the rails', 'Whole foot on each step', 'Steady pace you can talk through'],
  'standing calf raise': ['Balls of your feet on the edge', 'Push all the way up', 'Lower slowly into a full stretch'],
  'step-up': ['Whole foot on the box', 'Drive up through the top heel', 'Step down slowly'],
  'straight-arm pulldown': ['Arms straight, slight bend at the elbows', 'Pull the bar down to your thighs in an arc', 'Feel it in your lats, return slowly'],
  'swimming': ['An easy, steady pace', 'Long, smooth strokes', 'Breathe regularly'],
  't-bar row': ['Chest up, flat back, hinged forward', 'Pull the handle to your chest', 'Lower to a full stretch'],
  'tabata': ['8 rounds of 20 s all-out, 10 s rest', 'Pick one move: bike, burpees or squats', 'Only 4 minutes, so really go hard'],
  'treadmill run': ['Zone 2 pace: you can still talk', 'Light, quick steps', 'Don’t hold the rails'],
  'treadmill sprints': ['Step off to the sides while it speeds up', 'Sprint hard for the work part', 'Walk in the rest part'],
  'triceps dip machine': ['Sit tall, handles by your sides', 'Push down until your arms are straight', 'Return slowly'],
  'turkish get-up': ['Lie down with the bell locked out over your shoulder, eyes on it', 'Roll to your elbow, hand, then lift your hips and sweep your leg under', 'Stand up, then reverse each step; learn it very light'],
  'walking lunge': ['Long steps, upright chest', 'Lower your back knee toward the floor', 'Push through your front heel into the next step'],
  'wall sit': ['Back flat on the wall', 'Thighs level with the floor, knees over ankles', 'Breathe and hold'],
  'wide push-up': ['Hands wider than your shoulders', 'Lower your chest to the floor', 'Body straight'],
};
// Custom exercises: cues by movement.
const CUE_FALLBACK = [
  [/squat/, 'barbell back squat'], [/romanian|rdl|stiff/, 'romanian deadlift'], [/deadlift/, 'deadlift'], [/hip thrust/, 'hip thrust'], [/bridge/, 'glute bridge'],
  [/incline.*press/, 'incline dumbbell press'], [/bench|chest press|floor press/, 'dumbbell bench press'], [/push-?up/, 'push-up'], [/fly|pec/, 'dumbbell fly'],
  [/shoulder press|overhead press|military/, 'seated dumbbell shoulder press'], [/lateral raise/, 'dumbbell lateral raise'], [/rear|face pull/, 'face pull'],
  [/pull-?up|chin/, 'pull-up'], [/pulldown/, 'lat pulldown'], [/row/, 'seated cable row'], [/curl/, 'dumbbell curl'], [/leg curl|hamstring/, 'lying leg curl'],
  [/extension|pushdown|skull|triceps/, 'rope pushdown'], [/lunge|split/, 'reverse lunge'], [/step-?up/, 'step-up'], [/calf/, 'standing calf raise'],
  [/plank/, 'plank'], [/crunch|sit-?up/, 'cable crunch'], [/carry/, 'farmer carry'], [/swing/, 'kettlebell swing'], [/dip/, 'dip'], [/shrug/, 'dumbbell shrug'],
  [/sprint|interval|hiit/, 'bike sprints'], [/walk/, 'brisk walk'], [/run|jog/, 'running'], [/bike|cycl/, 'exercise bike'], [/row(er|ing)/, 'rowing machine'],
];
function cueKey(name) {
  return String(name || '').toLowerCase().replace(/\(.*?\)/g, ' ').replace(/\bdb\b/g, 'dumbbell').replace(/\bext\.?(?=\s|$)/g, 'extension').replace(/\s+/g, ' ').trim();
}
function cuesFor(ex) {
  if (ex && ex.cues && ex.cues.length) return ex.cues;
  const k = cueKey(ex && ex.name);
  if (CUES[k]) return CUES[k];
  const k2 = k.replace(/^dumbbell /, '').replace(/^seated dumbbell/, 'seated db');
  if (CUES[k2]) return CUES[k2];
  for (const [re, key] of CUE_FALLBACK) if (re.test(k)) return CUES[key];
  return null;
}
function cuesHtml(ex) {
  const c = cuesFor(ex); if (!c) return '';
  return '<div class="cues" id="cues-' + esc(ex.id) + '"><b>How to</b><ul>' + c.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>';
}
// The last-time line with a How to button; cues open by themselves the first time you do an exercise.
// Form tips setting: 'new' (open the first time you do an exercise), 'button' (closed until tapped; default) or 'off' (no button).
function tipsPref() { try { const v = localStorage.getItem('recomp-tips'); return v === 'new' || v === 'off' ? v : 'button'; } catch (e) { return 'button'; } }
function setTipsPref(v) { try { localStorage.setItem('recomp-tips', v); } catch (e) {} }
function cuesOpen(ex, c) { const v = ui.cues && ui.cues[ex.id]; return v == null ? tipsPref() === 'new' && !(c.hist && c.hist.length) : v; }
function tipsCardHtml() {
  const p = tipsPref();
  return '<div class="card"><div class="set-line"><div><b>Form tips</b><small>Short “how to” cues for each exercise</small></div><div class="seg" role="group" aria-label="Form tips">'
    + [['new', 'Open on new'], ['button', 'Button only'], ['off', 'Off']].map(o => '<button type="button" data-tips-set="' + o[0] + '" aria-pressed="' + (p === o[0]) + '">' + o[1] + '</button>').join('') + '</div></div></div>';
}
function howToRow(ex, c, lastTxt) {
  const has = tipsPref() !== 'off' && !!(cuesFor(ex) || moveFor(ex)), open = has && !!cuesFor(ex) && cuesOpen(ex, c);
  if (!has) return lastTxt ? '<div class="last num">' + esc(lastTxt) + '</div>' : '';
  return '<div class="last-row">' + (lastTxt ? '<div class="last num">' + esc(lastTxt) + '</div>' : '<span></span>')
    + '<button type="button" class="howto-btn" data-howto="' + esc(ex.id) + '" aria-haspopup="dialog"><span aria-hidden="true">?</span> How to</button></div>'
    + (open ? cuesHtml(ex) : '');
}
function bindCues() {
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-tips-set]'); if (t) { setTipsPref(t.dataset.tipsSet); ui.cues = {}; renderProfile(); logSig = ''; return; }
    const b = e.target.closest('[data-howto]'); if (!b) return;
    // Opening it once counts as seen: the tips that opened by themselves on a new exercise fold away.
    const id = b.dataset.howto; ui.cues = ui.cues || {};
    if (ui.cues[id] !== false && document.getElementById('cues-' + id)) { ui.cues[id] = false; renderLog(true); }
    openHowTo(id);
  });
}
