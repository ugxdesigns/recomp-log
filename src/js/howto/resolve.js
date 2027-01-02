// Finds the how-to figure for any exercise name in the app: library names, the names in the built-in plans
// (“Flat dumbbell press”, “Overhead cable triceps ext.”), equipment swaps (“Machine chest press”), and names
// people type themselves (“Chest pull over”). Exact name first, then known names, then patterns using the equipment.
(function (root) {
  'use strict';
  const M = () => root.HowToMoves || {};
  function norm(s) {
    return String(s || '').toLowerCase().replace(/\(.*?\)/g, ' ').replace(/[’']/g, '').replace(/\bdbs?\b/g, 'dumbbell').replace(/\bbb\b/g, 'barbell').replace(/\bkb\b/g, 'kettlebell')
      .replace(/\bext\.?(?=\s|$)/g, 'extension').replace(/\btri\b/g, 'triceps').replace(/\btricep\b/g, 'triceps').replace(/\s+/g, ' ').trim();
  }
  const ALIAS = {
    'flat dumbbell press': 'dumbbell bench press', 'flat bench press': 'barbell bench press', 'bench press': 'barbell bench press', 'flat barbell press': 'barbell bench press', 'flat machine press': 'machine chest press',
    'machine incline press': 'incline machine press', 'incline press': 'incline dumbbell press', 'incline bench press': 'incline barbell bench press', 'incline barbell press': 'incline barbell bench press',
    'seated dumbbell shoulder press': 'seated dumbbell shoulder press', 'standing dumbbell shoulder press': 'standing dumbbell shoulder press', 'diamond push-up': 'close-grip push-up', 'burpees': 'burpee', 'ez bar curl': 'ez-bar curl', 'ez curl': 'ez-bar curl', 'ez-bar skull crusher': 'skull crusher', 'burpee': 'burpee', 'close grip push-up': 'close-grip push-up', 'dumbbell shoulder press': 'seated dumbbell shoulder press', 'shoulder press': 'seated dumbbell shoulder press',
    'hanging knee or leg raise': 'hanging knee raise', 'hanging leg raise': 'hanging knee raise', 'bike or rower intervals': 'bike sprints', 'machine or dumbbell lateral raise': 'machine lateral raise',
    'assisted or bodyweight pull-up': 'assisted pull-up', 'pull-up or assisted pull-up': 'pull-up', 'squat': 'barbell back squat', 'back squat': 'barbell back squat', 'rdl': 'romanian deadlift',
    'lat pull down': 'lat pulldown', 'pulldown': 'lat pulldown', 'tricep pushdown': 'rope pushdown', 'triceps pushdown': 'rope pushdown', 'cable pushdown': 'rope pushdown',
  };
  // [pattern, move, or a function of the equipment returning a move]
  const RULES = [
    [/treadmill.*(run|sprint)|(run|sprint).*treadmill/, 'treadmill run'], [/treadmill|incline walk/, 'incline treadmill walk'],
    [/row(er|ing)( machine)?$|^row(er|ing)|erg row|concept ?2/, 'rowing machine'], [/ski ?erg/, 'ski erg'], [/stair|step ?mill|stepper/, 'stair climber'], [/elliptical|cross ?trainer/, 'elliptical'],
    [/spin|bike|cycl/, l => 'exercise bike'], [/jump ?rope|skipping/, 'jump rope'], [/swim/, 'swimming'], [/battle ?rope/, 'battle ropes'],
    [/burpee/, 'burpee'], [/mountain climber|high knee|tabata|hiit|interval/, 'bodyweight intervals'], [/\bwalk(ing)?\b(?!.*lunge)/, 'brisk walk'], [/\b(run|running|jog)\b/, 'running'],
    [/low.?to.?high.*(fly|crossover)/, 'low-to-high cable fly'], [/(cable|crossover).*(fly|crossover)|crossover|cable fly/, 'cable fly'], [/pec ?deck|machine.*fly|butterfly/, 'pec deck'],
    [/rear.?delt|reverse (fly|pec)/, l => l === 'machine' ? 'reverse pec deck' : 'rear-delt dumbbell fly'], [/\bfly|flye/, 'dumbbell fly'],
    [/pull.?over/, l => l === 'kb' ? 'kettlebell pullover' : 'dumbbell pullover'],
    [/close.?grip bench|narrow.?grip bench/, 'close-grip bench press'], [/floor press/, l => l === 'kb' ? 'kettlebell floor press' : 'dumbbell floor press'],
    [/incline.*(press|bench)/, l => l === 'barbell' ? 'incline barbell bench press' : l === 'machine' ? 'incline machine press' : 'incline dumbbell press'],
    [/decline push|feet.?elevated push/, 'decline push-up'], [/pike push/, 'pike push-up'], [/wide push/, 'wide push-up'], [/push.?up/, 'push-up'],
    [/(bench|chest) press|flat.*(press|bench)|^bench$|^press$/, l => l === 'db' ? 'dumbbell bench press' : l === 'machine' ? 'machine chest press' : l === 'band' ? 'band chest press' : 'barbell bench press'],
    [/straight.?arm/, 'straight-arm pulldown'], [/pull.?down/, l => l === 'band' ? 'band pulldown' : 'lat pulldown'],
    [/chin.?up/, 'chin-up'], [/neutral.*pull.?up/, 'neutral-grip pull-up'], [/pull.?up/, l => l === 'assist' ? 'assisted pull-up' : 'pull-up'], [/dead ?hang|\bhang\b/, 'dead hang'],
    [/face ?pull/, l => l === 'band' ? 'band face pull' : 'face pull'], [/pull.?apart/, 'band pull-apart'],
    [/t.?bar/, 't-bar row'], [/inverted row|body.?weight row|australian/, 'inverted row'], [/(one|single|1).?arm.*cable row/, 'single-arm cable row'],
    [/(one|single|1).?arm.*row|dumbbell row|kroc/, l => l === 'kb' ? 'kettlebell row' : 'one-arm dumbbell row'], [/chest.?supported|seal row|incline.*row/, 'chest-supported row'], [/machine row|hammer.*row/, 'machine row'],
    [/(cable|seated) row|low row/, 'seated cable row'], [/row/, l => l === 'barbell' ? 'barbell row' : l === 'kb' ? 'kettlebell row' : l === 'band' ? 'band row' : l === 'db' ? 'one-arm dumbbell row' : l === 'bw' ? 'inverted row' : 'seated cable row'],
    [/shrug/, 'dumbbell shrug'], [/high pull|upright row/, 'kettlebell high pull'],
    [/lateral raise|side raise|lat raise/, l => l === 'cable' ? 'cable lateral raise' : l === 'machine' ? 'machine lateral raise' : l === 'band' ? 'band lateral raise' : 'dumbbell lateral raise'],
    [/front raise/, 'dumbbell lateral raise'], [/arnold/, 'arnold press'], [/halo/, 'kettlebell halo'], [/snatch/, 'kettlebell snatch'], [/clean/, 'kettlebell clean and press'],
    [/overhead.*(triceps|extension)|(triceps|tricep).*overhead|french press/, l => l === 'cable' ? 'overhead cable triceps extension' : l === 'kb' ? 'kettlebell overhead triceps extension' : 'dumbbell overhead triceps extension'],
    [/(overhead|shoulder|military|push) press|\bohp\b/, l => l === 'barbell' ? 'overhead press' : l === 'machine' ? 'machine shoulder press' : l === 'kb' ? 'kettlebell overhead press' : 'seated dumbbell shoulder press'],
    [/skull|lying triceps/, 'skull crusher'], [/push.?down|press.?down/, l => l === 'band' ? 'band triceps pushdown' : 'rope pushdown'], [/kickback|triceps extension/, 'rope pushdown'],
    [/bench dip|chair dip/, 'bench dip'], [/dip/, l => l === 'machine' ? 'triceps dip machine' : l === 'assist' ? 'assisted dip' : 'dip'],
    [/leg curl|hamstring curl/, () => null], [/nordic/, 'nordic curl'],
    [/hammer/, 'hammer curl'], [/preacher|spider|concentration/, 'preacher curl machine'], [/incline.*curl/, 'incline dumbbell curl'],
    [/curl/, l => l === 'barbell' ? 'barbell curl' : l === 'cable' ? 'cable curl' : l === 'kb' ? 'kettlebell curl' : l === 'band' ? 'band curl' : l === 'machine' ? 'preacher curl machine' : 'dumbbell curl'],
    [/front squat/, l => l === 'kb' ? 'kettlebell front squat' : 'front squat'], [/hack/, 'hack squat'], [/smith/, 'smith machine squat'], [/goblet/, l => l === 'kb' ? 'kettlebell goblet squat' : 'goblet squat'],
    [/bulgarian|rear.?foot|rfess/, 'bulgarian split squat'], [/split squat/, 'split squat'], [/reverse lunge/, l => l === 'kb' ? 'kettlebell reverse lunge' : 'reverse lunge'], [/lunge/, 'walking lunge'],
    [/step.?up/, l => l === 'kb' ? 'kettlebell step-up' : 'step-up'], [/calf/, () => null], [/leg press/, 'leg press'], [/leg extension|quad extension/, 'leg extension'],
    [/wall sit/, 'wall sit'], [/squat/, l => l === 'barbell' ? 'barbell back squat' : l === 'kb' ? 'kettlebell goblet squat' : l === 'db' ? 'goblet squat' : l === 'machine' ? 'smith machine squat' : 'bodyweight squat'],
    [/single.?leg.*(rdl|romanian|deadlift|hinge)/, l => l === 'kb' ? 'single-leg kettlebell deadlift' : l === 'db' ? 'single-leg romanian deadlift' : 'single-leg hip hinge'],
    [/romanian|\brdl\b|stiff.?leg/, l => l === 'db' ? 'dumbbell romanian deadlift' : 'romanian deadlift'], [/deadlift/, l => l === 'kb' ? 'kettlebell deadlift' : 'deadlift'],
    [/good ?morning/, 'band good morning'], [/hip thrust/, l => l === 'kb' ? 'kettlebell hip thrust' : l === 'db' ? 'dumbbell hip thrust' : 'hip thrust'],
    [/single.?leg.*bridge/, 'single-leg glute bridge'], [/bridge/, l => l === 'band' ? 'banded glute bridge' : 'glute bridge'], [/pull.?through/, 'cable pull-through'], [/swing/, 'kettlebell swing'],
    [/abduct/, 'hip abduction machine'], [/adduct/, 'hip adduction machine'], [/lateral walk|monster walk|band walk/, 'banded lateral walk'], [/back extension|hyperextension|45/, 'back extension'],
    [/side plank/, 'side plank'], [/copenhagen/, 'copenhagen plank'], [/plank/, 'plank'], [/(knee|leg) raise|toes.?to.?bar/, 'hanging knee raise'],
    [/bicycle/, 'bicycle crunch'], [/crunch|sit.?up/, 'cable crunch'], [/rollout|ab wheel/, 'ab wheel rollout'], [/dead ?bug/, 'dead bug'], [/pallof/, 'pallof press'], [/bird ?dog/, 'bird dog'],
    [/twist/, l => l === 'kb' ? 'kettlebell russian twist' : 'russian twist'], [/hollow/, 'hollow hold'], [/bear crawl/, 'bear crawl'], [/get.?up/, 'turkish get-up'], [/windmill/, 'kettlebell windmill'],
    [/suitcase/, 'kettlebell suitcase carry'], [/carry|farmer/, l => l === 'kb' ? 'kettlebell farmer carry' : 'farmer carry'],
  ];
  // Leg curls and calf raises depend on words beyond the equipment.
  function special(n) {
    if (/leg curl|hamstring curl/.test(n)) return /seated|sitting/.test(n) ? 'seated leg curl' : 'lying leg curl';
    if (/calf/.test(n)) return /seated/.test(n) ? 'seated calf raise' : /leg.?press/.test(n) ? 'leg-press calf raise' : /single|one/.test(n) ? 'single-leg calf raise' : 'standing calf raise';
    return null;
  }
  // Equipment words in the name win over the stored type (a “DB RDL” is a dumbbell RDL).
  function loadOf(n, load) {
    if (/dumbbell/.test(n)) return 'db'; if (/kettlebell/.test(n)) return 'kb'; if (/barbell|ez.?bar|\bez\b/.test(n)) return 'barbell';
    if (/cable|rope/.test(n)) return 'cable'; if (/machine|smith/.test(n)) return 'machine'; if (/\bband/.test(n)) return 'band'; if (/assisted/.test(n)) return 'assist';
    return load;
  }
  function byName(name, load) {
    const all = M(), n = norm(name); if (!n) return null;
    load = loadOf(n, load);
    if (all[n]) return n;
    if (ALIAS[n] && all[ALIAS[n]]) return ALIAS[n];
    const sp = special(n); if (sp) return sp;
    for (const [re, to] of RULES) { if (!re.test(n)) continue; const k = typeof to === 'function' ? to(load) : to; if (k && all[k]) return k; if (k === null) break; }
    return null;
  }
  // ex: { name, load, baseName, baseLoad, group }
  function resolve(ex) {
    if (!ex) return null;
    const k = byName(ex.name, ex.load) || (ex.baseName ? byName(ex.baseName, ex.baseLoad || ex.load) : null);
    return k ? M()[k] : null;
  }
  root.HowToResolve = { resolve, byName, norm };
})(typeof window !== 'undefined' ? window : globalThis);
