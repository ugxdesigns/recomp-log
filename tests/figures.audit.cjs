// Audits every how-to figure: joint limits (knee, hip), range of motion for the joint that should move,
// joints that should stay still, planted feet and hands, floor, and limbs keeping their length through the rep.
// node tests/figures.audit.cjs  → findings by move (reports; doesn't fail)
const fs = require('fs');
global.window = global;
['figure', 'moves', 'moves2'].forEach(f => eval(fs.readFileSync('src/js/howto/' + f + '.js', 'utf8')));
const F = HowToFigure, M = HowToMoves;
const ang = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI;
const norm180 = a => { a = ((a % 360) + 360) % 360; return a > 180 ? a - 360 : a; };
const norm360 = a => ((a % 360) + 360) % 360;
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const T = [0, 0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9, 1];
// Knee flexion (side view, facing right): shin turns back from the thigh line. 0 = straight, + = bent, − = bent backwards.
const knee = (P, K, A, m) => (m ? -1 : 1) * norm180(ang(K, A) - ang(P, K));
// Hip angle between torso and thigh: 180 standing, smaller = flexed, >180 = extended behind.
const hip = (P, S, K, m) => m ? norm360(ang(P, S) - ang(P, K)) : norm360(ang(P, K) - ang(P, S));
// Elbow bend (projected): 0 straight, up to 180 folded.
const elbow = (S, E, H) => Math.abs(norm180(ang(E, H) - ang(S, E)));
const out = {}; const add = (k, m) => { (out[k] = out[k] || []).push(m); };
// What should move, by name.
const EXPECT = [
  [/squat|lunge|leg press|split|step-up|hack|lateral walk/, { knee: 55 }], [/leg extension|leg curl|nordic/, { knee: 60 }],
  [/deadlift|rdl|romanian|hinge|swing|good morning|pull-through|back extension|hip thrust|glute bridge|high pull|snatch/, { hip: 35 }],
  [/curl(?!.*leg)/, { elbow: 90, still: ['S', 'E'] }], [/pushdown|skull|triceps ext|triceps extension|dip/, { elbow: 60 }],
  [/calf raise/, { ankleUp: 8 }], [/press|push-up/, { elbow: 45 }], [/pull-up|chin-up|inverted row/, { elbow: 45 }], [/straight-arm/, { hand: 35 }], [/row|pulldown|face pull/, { elbow: 45, hand: 35 }],
  [/lateral raise|fly|pull-apart|reverse pec|pec deck|halo/, { hand: 35 }], [/calf raise/, { ankleUp: 8 }], [/shrug/, { shoulderUp: 5 }],
  [/crunch|sit-up|rollout|knee raise/, { hip: 30 }],
];
const HOLDS = /plank|hang|wall sit|hollow|carry/;
const WALKS = /walk|run|sprint|treadmill|lunge|carry|bike|cycl|elliptical|stair|rope|swim|interval|tabata|bear crawl|step-up|lateral walk|reverse lunge/;
let checked = 0;
for (const key of Object.keys(M)) {
  const mv = M[key], front = mv.view === 'front'; checked++;
  const frames = T.map(t => F.jointsAt(mv, t));
  const issues = [];
  if (!front) {
    let kMin = 999, kMax = -999, hMin = 999, hMax = -999, eMin = 999, eMax = -999;
    frames.forEach((j, i) => {
      const mir = !!mv.mirror, kn = knee(j.P, j.K, j.A, mir); kMin = Math.min(kMin, kn); kMax = Math.max(kMax, kn);
      if (kn < -6) issues.push('knee bends backwards (' + Math.round(kn) + '°) at ' + Math.round(T[i] * 100) + '% of the rep');
      if (kn > 165) issues.push('knee folded past 165° (' + Math.round(kn) + '°)');
      if (j.K2) { const k2 = knee(j.P, j.K2, j.A2, mir); if (k2 < -6) issues.push('back/far knee bends backwards (' + Math.round(k2) + '°)'); }
      const hp = hip(j.P, j.S, j.K, mir); hMin = Math.min(hMin, hp); hMax = Math.max(hMax, hp);
      if (hp < 22) issues.push('hip folded further than a body can (' + Math.round(hp) + '°)');
      if (hp > 225) issues.push('hip over-extended behind (' + Math.round(hp - 180) + '° past straight)');
      const el = elbow(j.S, j.E, j.H); eMin = Math.min(eMin, el); eMax = Math.max(eMax, el);
      if (!mv.noFloor) { [['A', 'foot'], ['T', 'toes'], ['H', 'hand'], ['Hd', 'head']].forEach(([n, lbl]) => { if (j[n] && j[n][1] > 290) issues.push(lbl + ' below the floor'); }); if (j.T && j.A && j.A[1] > 240 && j.T[1] > 289) issues.push('toes go into the floor'); }
      // limbs keep their length (upper arm may shorten on purpose when it points at you)
      [['P', 'K', F.LEN.th, 'thigh'], ['K', 'A', F.LEN.sh, 'shin'], ['E', 'H', F.LEN.fa, 'forearm']].forEach(([a, b, L, lbl]) => { const d = dist(j[a], j[b]); if (Math.abs(d - L) / L > 0.12 && !(mv.a.faLen || mv.b.faLen || mv.a.faVert)) issues.push(lbl + ' length changes to ' + Math.round(d / L * 100) + '% mid-rep'); });
    });
    const ex = EXPECT.find(([re]) => re.test(key)); const e = ex ? ex[1] : {};
    const a0 = frames[0], a1 = frames[frames.length - 1];
    if (e.knee && kMax - kMin < e.knee) issues.push('knee only moves ' + Math.round(kMax - kMin) + '° (expected ' + e.knee + '°+)');
    if (e.hip && hMax - hMin < e.hip) issues.push('hip only moves ' + Math.round(hMax - hMin) + '° (expected ' + e.hip + '°+)');
    if (e.elbow && eMax - eMin < e.elbow) issues.push('elbow only moves ' + Math.round(eMax - eMin) + '° (expected ' + e.elbow + '°+)');
    if (e.hand && dist(a0.H, a1.H) < e.hand) issues.push('hands only travel ' + Math.round(dist(a0.H, a1.H)) + ' (expected ' + e.hand + '+)');
    if (e.ankleUp && a0.A[1] - a1.A[1] < e.ankleUp && a1.A[1] - a0.A[1] < e.ankleUp) issues.push('heel barely rises');
    if (e.still) e.still.forEach(n => { const d = Math.max(...frames.map(j => dist(j[n], a0[n]))); if (d > 10) issues.push((n === 'E' ? 'elbow' : n === 'S' ? 'shoulder' : n) + ' drifts ' + Math.round(d) + ' (should stay still)'); });
    // Planted feet: on the floor at both ends → should not slide (unless walking).
    if (!WALKS.test(key) && !mv.noFloor && a0.A[1] > 262 && a1.A[1] > 262) { const d = Math.max(...frames.map(j => dist(j.A, a0.A))); if (d > 8) issues.push('planted foot slides ' + Math.round(d)); }
    if (/hip thrust|glute bridge/.test(key)) { const sa = ang(a1.K, a1.A); if (Math.abs(sa - 90) > 15) issues.push('shin not vertical at the top (' + Math.round(sa) + '°)'); }
  } else {
    frames.forEach((j, i) => {
      if (!mv.noFloor && !mv.viewName) ['AL', 'AR', 'HL', 'HR'].forEach(n => { if (j[n][1] > 290) issues.push(n + ' below the floor'); });
      [['SL', 'EL', F.FLEN.ua], ['SR', 'ER', F.FLEN.ua]].forEach(([a, b, L]) => { const d = dist(j[a], j[b]); if (d / L > 1.12) issues.push('upper arm stretches to ' + Math.round(d / L * 100) + '%'); });
    });
    const ex = EXPECT.find(([re]) => re.test(key)); const e = ex ? ex[1] : {};
    const a0 = frames[0], a1 = frames[frames.length - 1];
    if (e.hand && dist(a0.HL, a1.HL) < e.hand) issues.push('hands only travel ' + Math.round(dist(a0.HL, a1.HL)));
    const sym = Math.max(...frames.map(j => Math.abs((j.HL[0] + j.HR[0]) / 2 - j.P[0])));
    if (sym > 30 && !/twist|halo|windmill|cable lateral|side plank|copenhagen|lateral walk/.test(key)) issues.push('arms not symmetric (' + Math.round(sym) + ')');
  }
  if (issues.length) add(key, [...new Set(issues)]);
}
console.log('Checked ' + checked + ' figures, 9 moments each.\n');
const keys = Object.keys(out);
keys.forEach(k => { console.log('• ' + k); out[k].forEach(i => console.log('    - ' + i)); });
console.log('\n' + keys.length + ' figures with something to look at');
fs.writeFileSync('.dev/figures-audit.json', JSON.stringify(out, null, 1));
