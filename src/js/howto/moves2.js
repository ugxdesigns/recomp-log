// How-to moves, batches 2–4: the rest of the library. Same format as moves.js.
(function (root) {
  'use strict';
  const M = root.HowToMoves;
  const FLOOR = ['floor', {}];
  const V = (base, o) => Object.assign({}, M[base], o);
  const STAND = { ankle: [150, 277], sh: 90, th: 90, tor: -90, ft: 0 };
  const S = o => Object.assign({}, STAND, o);
  const benchLie = { hip: [100, 196], tor: 0, th: 150, sh: 95, ft: 0 };
  const L = o => Object.assign({}, benchLie, o);
  const BENCH = ['bench', { x: 58, y: 203, w: 150, legs: [72, 194] }];
  const SEAT = [['rect', { x: 86, y: 224, w: 80, h: 9 }], ['post', { x0: 124, y0: 233, x1: 124, y1: 282 }]];
  const seatPad = (x, y0, y1) => ['pad', { x0: x, y0: y0, x1: x - 6, y1: y1 }];
  const sit = o => Object.assign({ hip: [124, 215], tor: -92, th: -2, sh: 95, ft: 0 }, o);
  const floorLie = o => Object.assign({ hip: [110, 268], tor: 0, foot: [62, 278], kb: 1, ft: 0 }, o);
  const frontStand = o => Object.assign({ hip: [150, 170] }, o);
  const frontSeat = o => Object.assign({ hip: [150, 210], thLen: 26, thL: 128, shL: 93 }, o);
  const add = (name, mv) => { M[name] = mv; };

  // ---------- Chest ----------
  add('incline barbell bench press', V('incline dumbbell press', { at: [{ w: 'bar' }], grip: { k: 'over', w: 'wide' } }));
  add('machine chest press', { view: 'side', props: [FLOOR, ...SEAT, seatPad(108, 222, 128)],
    a: sit({ hand: [127, 140], uaLen: 28, eb: 1 }), b: sit({ hand: [200, 140], eb: 1 }), at: [{ w: 'grip' }],
    mus: { primary: ['chest'], secondary: ['frontDelt', 'triceps'] }, grip: { k: 'over', w: 'wide' },
    cues: ['Handles at mid-chest', 'Press straight out', 'Don’t lock hard', 'Back slowly to a stretch'] });
  add('incline machine press', { view: 'side', props: [FLOOR, ...SEAT, ['pad', { x0: 110, y0: 222, x1: 86, y1: 132 }]],
    a: sit({ tor: -104, hand: [120, 132], uaLen: 28, eb: 1 }), b: sit({ tor: -104, hand: [188, 86], eb: 1 }), at: [{ w: 'grip' }],
    mus: { primary: ['chest', 'frontDelt'], secondary: ['triceps'] }, grip: { k: 'over', w: 'wide' },
    cues: ['Back on the pad', 'Press up and out', 'Squeeze your chest', 'Lower under control'] });
  add('low-to-high cable fly', { view: 'front', props: [FLOOR, ['pulley', { x: 30, y: 272 }], ['pulley', { x: 270, y: 272 }]],
    a: { hip: [150, 170], hL: [80, 146], uaLen: 40, faLen: 36, ebL: -1 }, b: { hip: [150, 170], hL: [145, 100], uaLen: 14, faLen: 12, ebL: -1 },
    at: [{ cable: [32, 266], to: 'HL' }, { cable: [268, 266], to: 'HR' }, { w: 'grip', at: 'HL' }, { w: 'grip', at: 'HR' }],
    mus: { primary: ['chest'], secondary: ['frontDelt'] }, grip: { k: 'neutral' },
    cues: ['Handles low, soft elbows', 'Sweep up and in', 'Hands meet at chest height', 'Lower slowly to a stretch'] });
  add('pec deck', { view: 'front', props: [FLOOR, ['rect', { x: 128, y: 112, w: 44, h: 96, r: 8 }], ['rect', { x: 102, y: 208, w: 96, h: 9 }]],
    a: frontSeat({ eL: [86, 134], faL: -90 }), b: frontSeat({ eL: [140, 150], faL: -94 }), at: [{ w: 'grip', at: 'HL' }, { w: 'grip', at: 'HR' }],
    mus: { primary: ['chest'], secondary: ['frontDelt'] }, grip: { k: 'neutral' },
    cues: ['Elbows a bit below shoulders', 'Bring the pads together', 'Squeeze your chest', 'Open slowly'] });
  add('dumbbell fly', { view: 'front', viewName: 'From above', props: [['rect', { x: 124, y: 80, w: 52, h: 130, r: 10 }]],
    a: { hip: [150, 200], uaL: 186, faL: 178, thL: 100, shL: 92 }, b: { hip: [150, 200], eL: [138, 126], hL: [147, 124], thL: 100, shL: 92 },
    at: [{ w: 'db', at: 'HL' }, { w: 'db', at: 'HR' }], mus: { primary: ['chest'], secondary: ['frontDelt'] }, grip: { k: 'neutral' },
    cues: ['Lie on a flat bench', 'Open wide, soft elbows', 'Stretch, don’t drop too low', 'Hug them back over your chest'] });
  add('dumbbell floor press', { view: 'side', mirror: 1, props: [FLOOR],
    a: floorLie({ ua: 268, fa: -88 }), b: floorLie({ ua: 176, uaLen: 30, fa: -58 }), at: [{ w: 'db' }],
    mus: { primary: ['chest'], secondary: ['triceps', 'frontDelt'] }, grip: { k: 'dbForward' },
    cues: ['Lie on the floor, knees bent', 'Lower until elbows touch', 'Pause on the floor', 'Press straight up'] });
  add('kettlebell floor press', V('dumbbell floor press', { at: [{ w: 'kbRack', dx: 10 }], grip: { k: 'kbRack' } }));
  add('band chest press', { view: 'side', props: [FLOOR],
    a: S({ hand: [170, 100], uaLen: 28, eb: 1 }), b: S({ hand: [232, 96], eb: 1 }), at: [{ cable: [40, 104] }],
    mus: { primary: ['chest'], secondary: ['triceps', 'frontDelt'] }, grip: { k: 'over', w: 'shoulder' },
    cues: ['Band behind your back', 'Press straight out', 'Squeeze at the end', 'Back slowly'] });
  add('wide push-up', V('push-up', { grip: { k: 'flat', w: 'wide' } }));
  add('decline push-up', { view: 'side', props: [FLOOR, ['bench', { x: 10, y: 210, w: 56, legs: [22, 56] }]],
    a: { hip: [140, 200], tor: -2, foot: [32, 206], kb: -1, ft: 100, hand: [222, 279], eb: 1 }, b: { hip: [142, 220], tor: 12, foot: [32, 206], kb: -1, ft: 100, hand: [222, 279], eb: 1 },
    mus: { primary: ['chest', 'frontDelt'], secondary: ['triceps'] }, grip: { k: 'flat' },
    cues: ['Feet up on a bench', 'Lower your chest to the floor', 'Straight body', 'Push back up'] });
  add('assisted dip', V('dip', { a: Object.assign({}, M['dip'].a, { th: 100, sh: 185, ft: 185 }), b: Object.assign({}, M['dip'].b, { th: 100, sh: 185, ft: 185 }),
    at: [{ padN: 0, seg: ['K', 'A'], t: 0.15, r: 9 }], cues: ['Knees on the pad', 'Lower until upper arms are level', 'Shoulders down', 'Press back up'] }));
  add('dumbbell pullover', { view: 'side', mirror: 1, props: [FLOOR, BENCH],
    a: L({ ua: -86, fa: -76 }), b: L({ ua: 14, fa: 24 }), at: [{ w: 'dbSide', ang: 90 }],
    mus: { primary: ['lats', 'chest'], secondary: ['triceps'] }, grip: { k: 'goblet' },
    cues: ['Dumbbell over your chest', 'Lower it back over your head', 'Feel the stretch', 'Pull it back over your chest'] });
  add('kettlebell pullover', V('dumbbell pullover', { at: [{ w: 'kb' }], grip: { k: 'kbHorns' } }));

  // ---------- Back ----------
  add('neutral-grip pull-up', V('pull-up', { a: Object.assign({}, M['pull-up'].a, { uaL: -100, faL: -100 }), b: Object.assign({}, M['pull-up'].b, { uaL: -185, faL: -78 }),
    grip: { k: 'neutral', w: 'shoulder' }, mus: { primary: ['lats'], secondary: ['biceps'] }, cues: ['Palms facing each other', 'Pull your elbows down', 'Chin over the handles', 'Lower all the way'] }));
  add('assisted pull-up', V('chin-up', { a: Object.assign({}, M['chin-up'].a, { th: 95, sh: 180, ft: 180 }), b: Object.assign({}, M['chin-up'].b, { th: 95, sh: 180, ft: 180 }),
    at: [{ padN: 0, seg: ['K', 'A'], t: 0.12, r: 9 }], grip: { k: 'over', w: 'wide' }, mus: { primary: ['lats'], secondary: ['biceps'] },
    cues: ['Knees on the pad', 'Pull your elbows down', 'Chin over the bar', 'Lower all the way'] }));
  add('close-grip lat pulldown', V('lat pulldown', { grip: { k: 'vhandle' }, mus: { primary: ['lats'], secondary: ['biceps', 'upperBack'] } }));
  add('single-arm cable row', V('seated cable row', { cues: ['One handle, sit tall', 'Pull to your side', 'Elbow close, squeeze', 'Reach forward slowly'] }));
  add('machine row', { view: 'side', props: [FLOOR, ...SEAT, ['pad', { x0: 150, y0: 130, x1: 150, y1: 176 }]],
    a: sit({ hand: [206, 150], eb: 1 }), b: sit({ hand: [132, 152], eb: 1 }), at: [{ w: 'grip' }],
    mus: { primary: ['upperBack', 'lats'], secondary: ['rearDelt', 'biceps'] }, grip: { k: 'neutral' },
    cues: ['Chest on the pad', 'Drive your elbows back', 'Squeeze your shoulder blades', 'Arms long at the front'] });
  add('t-bar row', V('barbell row', { at: [{ w: 'bar', plate: 18 }], grip: { k: 'vhandle' } }));
  add('kettlebell row', V('one-arm dumbbell row', { at: [{ w: 'kb' }], grip: { k: 'kbHandle' } }));
  add('band row', { view: 'side', props: [FLOOR],
    a: { hip: [110, 266], tor: -80, th: 0, sh: 2, ft: -80, hand: [196, 238], eb: 1 }, b: { hip: [110, 266], tor: -96, th: 0, sh: 2, ft: -80, hand: [128, 220], eb: 1 },
    at: [{ band: ['A', 'H'] }], mus: { primary: ['lats', 'upperBack'], secondary: ['biceps', 'rearDelt'] }, grip: { k: 'neutral' },
    cues: ['Band round your feet, sit tall', 'Pull to your belly', 'Squeeze your shoulder blades', 'Arms long, slowly'] });
  add('band pulldown', { view: 'side', props: [FLOOR, ['pulley', { x: 150, y: 20 }]],
    a: { hip: [128, 220], tor: -95, th: 90, sh: 180, ft: 100, hand: [150, 58], faVert: 1 }, b: { hip: [128, 220], tor: -108, th: 90, sh: 180, ft: 100, hand: [124, 142], faVert: 1 },
    at: [{ cable: [150, 26] }], mus: { primary: ['lats'], secondary: ['biceps'] }, grip: { k: 'over', w: 'wide' },
    cues: ['Kneel, band anchored high', 'Pull to your upper chest', 'Elbows down to your sides', 'Let it up slowly'] });
  add('inverted row', { view: 'side', mirror: 1, props: [['bar', { x0: 180, x1: 220, y: 170 }], ['post', { x0: 214, y0: 170, x1: 214, y1: 282, w: 3 }], FLOOR],
    a: { hip: [123, 262], tor: -15, foot: [16, 279], kb: 1, ft: -70, hand: [200, 170], eb: 1 }, b: { hip: [112, 225], tor: -25, foot: [16, 279], kb: 1, ft: -70, hand: [200, 170], eb: 1 },
    mus: { primary: ['upperBack', 'lats'], secondary: ['biceps', 'rearDelt'] }, grip: { k: 'over', w: 'shoulder' },
    cues: ['Body straight, heels down', 'Pull your chest to the bar', 'Squeeze your shoulder blades', 'Lower all the way'] });
  add('back extension', { view: 'side', props: [FLOOR, ['rect', { x: 134, y: 190, w: 40, h: 10, ang: -40, cx: 134, cy: 190 }], ['post', { x0: 100, y0: 236, x1: 100, y1: 282 }], ['roller', { x: 70, y: 272 }]],
    a: { hip: [140, 180], tor: 56, foot: [72, 258], kb: -1, ft: -40, hand: [176, 222], eb: 1 }, b: { hip: [140, 180], tor: -40, foot: [72, 258], kb: -1, ft: -40, hand: [192, 148], eb: 1 },
    mus: { primary: ['lowerBack', 'glutes'], secondary: ['hams'] }, grip: null,
    cues: ['Hips on the pad, feet locked', 'Lower with a flat back', 'Rise to a straight line', 'Don’t arch past it'] });
  add('dead hang', V('chin-up', { a: M['chin-up'].a, b: Object.assign({}, M['chin-up'].a, { hip: [146, 192] }), grip: { k: 'over', w: 'shoulder' },
    mus: { primary: ['forearms'], secondary: ['lats'] }, tempo: [1, 1.5, 1, 1.5, 0], cues: ['Full grip, arms long', 'Shoulders slightly pulled down', 'Breathe and hold', 'Step down, don’t drop'] }));

  // ---------- Shoulders ----------
  add('machine shoulder press', V('seated dumbbell shoulder press', { at: [{ w: 'grip', at: 'HL' }, { w: 'grip', at: 'HR' }], grip: { k: 'over', w: 'wide' } }));
  add('arnold press', V('seated dumbbell shoulder press', { a: frontSeat({ eL: [136, 160], hL: [140, 118] }), b: frontSeat({ uaL: 262, faL: -86 }),
    grip: { k: 'dbUnder' }, cues: ['Palms facing you at chin height', 'Turn your palms out as you press', 'Press overhead', 'Turn back on the way down'] }));
  add('cable lateral raise', { view: 'front', props: [FLOOR, ['pulley', { x: 196, y: 274 }]],
    a: frontStand({ uaL: 98, faL: 80, uaR: 88, faR: 92 }), b: frontStand({ uaL: 185, faL: 178, uaR: 88, faR: 92 }),
    at: [{ cable: [192, 272], to: 'HL' }, { w: 'grip', at: 'HL' }], mus: { primary: ['sideDelt'], secondary: ['traps'] }, grip: { k: 'dbOver' },
    cues: ['Cable from the low pulley, across', 'Raise out to shoulder height', 'Pause at the top', 'Lower slowly'] });
  add('machine lateral raise', { view: 'front', props: [FLOOR, ['rect', { x: 102, y: 208, w: 96, h: 9 }]],
    a: frontSeat({ uaL: 100, faL: 100, faLen: 14 }), b: frontSeat({ uaL: 180, faL: 180, faLen: 14 }), mus: { primary: ['sideDelt'], secondary: ['traps'] }, grip: { k: 'neutral' },
    cues: ['Pads on the outside of your arms', 'Lift your elbows out', 'Up to shoulder height', 'Lower slowly'] });
  add('band lateral raise', V('dumbbell lateral raise', { at: [{ band: ['AL', 'HL'] }, { band: ['AR', 'HR'] }], cues: ['Stand on the band', 'Raise out to shoulder height', 'Pause at the top', 'Lower slowly'] }));
  add('reverse pec deck', { view: 'front', viewName: 'From behind', props: [FLOOR, ['rect', { x: 102, y: 208, w: 96, h: 9 }]],
    a: frontSeat({ eL: [136, 100], hL: [146, 98] }), b: frontSeat({ uaL: 182, faL: 180 }), at: [{ w: 'grip', at: 'HL' }, { w: 'grip', at: 'HR' }],
    mus: { primary: ['rearDelt', 'upperBack'] }, grip: { k: 'dbOver' },
    cues: ['Chest on the pad', 'Sweep your arms back', 'Squeeze your shoulder blades', 'Return slowly'] });
  add('band pull-apart', { view: 'front', props: [FLOOR],
    a: frontStand({ eL: [134, 94], hL: [146, 93] }), b: frontStand({ uaL: 182, faL: 180 }), at: [{ band: ['HL', 'HR'] }],
    mus: { primary: ['rearDelt', 'upperBack'] }, grip: { k: 'dbOver' },
    cues: ['Arms straight in front', 'Pull the band apart', 'Band to your chest', 'Return slowly'] });
  add('band face pull', V('face pull', { props: [FLOOR, ['pulley', { x: 252, y: 80 }]], grip: { k: 'over', w: 'shoulder' } }));
  add('rear-delt dumbbell fly', { view: 'side', props: [FLOOR],
    a: { ankle: [150, 277], sh: 100, th: 55, tor: -22, ft: 0, hand: [196, 222], eb: 1 }, b: { ankle: [150, 277], sh: 100, th: 55, tor: -22, ft: 0, hand: [208, 160], uaLen: 24, eb: -1 },
    at: [{ w: 'db' }], mus: { primary: ['rearDelt'], secondary: ['upperBack'] }, grip: { k: 'neutral' },
    cues: ['Hinge, flat back', 'Raise your arms out wide', 'Squeeze your upper back', 'Lower slowly'] });
  add('dumbbell shrug', { view: 'side', props: [FLOOR],
    a: S({ ua: 90, fa: 90 }), b: S({ ua: 90, fa: 90, torLen: 88, headLen: 17 }), at: [{ w: 'dbSide', ang: 0 }],
    mus: { primary: ['traps'], secondary: ['forearms'] }, grip: { k: 'neutral' }, tempo: [0.4, 0.8, 0.8, 1.2, 0.3],
    cues: ['Arms long at your sides', 'Shoulders up to your ears', 'Hold a second', 'Lower all the way'] });
  add('kettlebell overhead press', { view: 'side', props: [FLOOR], vb: '0 -26 300 316',
    a: S({ ua: 80, uaLen: 40, fa: -95 }), b: S({ ua: -94, uaLen: 44, fa: -88 }), at: [{ w: 'kbRack' }],
    mus: { primary: ['frontDelt'], secondary: ['sideDelt', 'triceps'] }, grip: { k: 'kbRack' },
    cues: ['Bell in the rack, wrist straight', 'Press straight up', 'Bicep by your ear', 'Lower back to the rack'] });
  add('kettlebell clean and press', V('kettlebell overhead press', { a: S({ ua: 90, uaLen: 44, fa: 90 }), mid: S({ ua: 80, uaLen: 40, fa: -95 }),
    cues: ['Bell at arm’s length', 'Clean it to your shoulder', 'Press overhead', 'Lower the same way'] }));
  add('kettlebell high pull', { view: 'side', props: [FLOOR],
    a: { ankle: [150, 277], sh: 100, th: 60, tor: -45, ft: 0, hand: [176, 226], eb: 1 }, b: S({ hand: [170, 104], eb: 1 }),
    at: [{ w: 'kb' }], mus: { primary: ['upperBack', 'traps'], secondary: ['glutes', 'rearDelt'] }, grip: { k: 'kbTwo' },
    cues: ['Hinge, bell between your legs', 'Drive your hips forward', 'Pull, elbows high', 'Lower and hinge again'] });
  add('kettlebell halo', { view: 'front', props: [FLOOR],
    a: frontStand({ hL: [144, 104], hR: [156, 104], noMirror: 1 }), b: frontStand({ hL: [112, 62], hR: [124, 56], noMirror: 1 }),
    at: [{ w: 'kb', at: 'HL', off: [6, -10] }], mus: { primary: ['frontDelt', 'sideDelt'], secondary: ['abs'] }, grip: { k: 'kbHorns' },
    cues: ['Bell upside down at your chin', 'Circle it round your head', 'Keep it close', 'Change direction each set'] });
  add('kettlebell snatch', { view: 'side', props: [FLOOR], vb: '0 -26 300 316',
    a: { ankle: [150, 277], sh: 100, th: 52, tor: -30, ft: 0, hand: [150, 234], eb: -1 }, mid: S({ hand: [168, 100], eb: 1 }), b: S({ hand: [152, 16], eb: 1 }), at: [{ w: 'kbRack', dx: -6 }],
    mus: { primary: ['glutes', 'hams', 'frontDelt'], secondary: ['upperBack', 'abs'] }, grip: { k: 'kbHandle' }, tempo: [0.4, 0.8, 0.4, 1.2, 0.3],
    cues: ['Hike the bell back', 'Drive your hips, bell close', 'Punch through to lockout', 'Let it fall back between your legs'] });

  // ---------- Arms ----------
  add('incline dumbbell curl', { view: 'side', props: [FLOOR, ['pad', { x0: 118, y0: 218, x1: 78, y1: 138 }], ['rect', { x: 100, y: 222, w: 60, h: 9 }], ['post', { x0: 124, y0: 231, x1: 124, y1: 282 }]],
    a: { hip: [124, 215], tor: -115, th: -4, sh: 95, ft: 0, ua: 90, fa: 90 }, b: { hip: [124, 215], tor: -115, th: -4, sh: 95, ft: 0, ua: 88, fa: -60 },
    at: [{ w: 'db' }], mus: { primary: ['biceps'], secondary: ['forearms'] }, grip: { k: 'dbUnder' },
    cues: ['Lean back, arms hanging', 'Curl up, elbows still', 'Squeeze at the top', 'Lower to a full stretch'] });
  add('cable curl', V('barbell curl', { props: [FLOOR, ['pulley', { x: 200, y: 276 }]], at: [{ cable: [196, 274] }, { w: 'handle' }] }));
  add('band curl', V('barbell curl', { at: [{ band: ['A', 'H'] }], grip: { k: 'under', w: 'shoulder' }, cues: ['Stand on the band', 'Curl up, elbows still', 'Squeeze at the top', 'Lower slowly'] }));
  add('kettlebell curl', V('barbell curl', { at: [{ w: 'kb', off: [0, -6] }], grip: { k: 'kbHandle' } }));
  add('preacher curl machine', { view: 'side', props: [FLOOR, ...SEAT, ['rect', { x: 146, y: 150, w: 48, h: 10, ang: 45, cx: 146, cy: 150 }]],
    a: sit({ tor: -80, ua: 40, fa: 42 }), b: sit({ tor: -80, ua: 40, fa: -78 }), at: [{ w: 'grip' }],
    mus: { primary: ['biceps'] }, grip: { k: 'under', w: 'shoulder' },
    cues: ['Upper arms flat on the pad', 'Curl up', 'Squeeze at the top', 'Lower almost straight'] });
  add('close-grip bench press', V('barbell bench press', { grip: { k: 'over', w: 'narrow' }, mus: { primary: ['triceps'], secondary: ['chest', 'frontDelt'] },
    b: L({ ua: 160, uaLen: 32, fa: -86 }), cues: ['Hands shoulder width', 'Elbows close to your sides', 'Bar to your lower chest', 'Press up'] }));
  add('dumbbell overhead triceps extension', { view: 'side', props: [FLOOR], vb: '0 -26 300 316',
    a: S({ ua: -96, fa: -248 }), b: S({ ua: -96, fa: -90 }), at: [{ w: 'dbSide', rel: 'fa', ang: 90 }],
    mus: { primary: ['triceps'] }, grip: { k: 'goblet' },
    cues: ['Dumbbell overhead, both hands', 'Lower behind your head', 'Elbows point up', 'Straighten fully'] });
  add('kettlebell overhead triceps extension', V('dumbbell overhead triceps extension', { at: [{ w: 'kb', off: [0, -14] }], grip: { k: 'kbHorns' } }));
  add('triceps dip machine', { view: 'side', props: [FLOOR, ...SEAT, seatPad(108, 222, 128)],
    a: sit({ hand: [150, 150], eb: 1 }), b: sit({ hand: [136, 218], eb: 1 }), at: [{ w: 'grip' }],
    mus: { primary: ['triceps'], secondary: ['chest'] }, grip: { k: 'neutral' },
    cues: ['Handles at your sides', 'Push down to straight arms', 'Squeeze', 'Let them up slowly'] });
  add('band triceps pushdown', V('rope pushdown', { props: [FLOOR, ['pulley', { x: 196, y: 20 }]], grip: { k: 'over', w: 'narrow' } }));
  add('bench dip', { view: 'side', props: [FLOOR, ['bench', { x: 58, y: 212, w: 80, legs: [70, 126] }]],
    a: { hip: [140, 220], tor: -92, foot: [230, 278], kb: -1, ft: -80, hand: [130, 212], eb: 1 }, b: { hip: [142, 262], tor: -88, foot: [230, 278], kb: -1, ft: -80, hand: [130, 212], eb: 1 },
    mus: { primary: ['triceps'], secondary: ['chest', 'frontDelt'] }, grip: { k: 'flat' },
    cues: ['Hands on the bench edge', 'Lower until elbows are at 90°', 'Hips close to the bench', 'Press back up'] });

  // ---------- Legs ----------
  add('front squat', V('barbell back squat', { a: S({ tor: -88, hand: [168, 88], uaLen: 30, eb: 1 }), b: S({ sh: 118, th: 8, tor: -62, hand: [180, 152], uaLen: 30, eb: 1 }),
    at: [{ w: 'bar', at: 'S', off: [10, 0] }], grip: { k: 'over', w: 'shoulder' }, mus: { primary: ['quads', 'glutes'], secondary: ['abs', 'upperBack'] },
    cues: ['Bar on your front shoulders, elbows high', 'Sit straight down', 'Chest up, elbows up', 'Drive up'] }));
  add('smith machine squat', V('barbell back squat', { props: [FLOOR, ['post', { x0: 146, y0: 20, x1: 146, y1: 282, w: 3 }]] }));
  add('hack squat', { view: 'side', props: [FLOOR, ['rect', { x: 170, y: 270, w: 60, h: 8, ang: -12, cx: 200, cy: 274 }], ['pad', { x0: 124, y0: 206, x1: 90, y1: 118 }], ['post', { x0: 146, y0: 282, x1: 72, y1: 96, w: 3 }]],
    a: { hip: [138, 166], tor: -112, foot: [204, 266], kb: -1, ft: -12, uaT: 186, faT: -8 }, b: { hip: [132, 226], tor: -118, foot: [204, 266], kb: -1, ft: -12, uaT: 186, faT: -8 },
    at: [{ pad: true, at: 'S', off: [4, -8] }], mus: { primary: ['quads'], secondary: ['glutes'] }, grip: { k: 'feet', w: 'shoulder' },
    cues: ['Back flat on the pad', 'Lower until thighs are level', 'Knees over your toes', 'Press through the whole foot'] });
  add('kettlebell goblet squat', V('goblet squat', { at: [{ w: 'kb', off: [6, -12] }], grip: { k: 'kbHorns' } }));
  add('kettlebell front squat', V('goblet squat', { at: [{ w: 'kbRack', dx: 8 }], grip: { k: 'kbRack' }, cues: ['Bell in the rack', 'Sit down between your knees', 'Chest up', 'Stand up tall'] }));
  add('bodyweight squat', V('goblet squat', { a: S({ tor: -88, ua: 90, fa: 90 }), b: S({ sh: 120, th: 5, tor: -64, ua: -2, fa: -2 }), at: [], grip: { k: 'feet', w: 'shoulder' },
    cues: ['Feet shoulder width', 'Sit down, arms forward', 'Thighs about level', 'Stand up tall'] }));
  add('wall sit', { view: 'side', props: [FLOOR, ['post', { x0: 100, y0: 90, x1: 100, y1: 282, w: 5 }]],
    a: { hip: [110, 222], tor: -90, th: 0, sh: 90, ft: 0, ua: 60, fa: 0 }, b: { hip: [110, 221], tor: -90, th: 0, sh: 90, ft: 0, ua: 60, fa: 0 },
    mus: { primary: ['quads'], secondary: ['glutes'] }, grip: { k: 'feet', w: 'hip' }, tempo: [1, 1.5, 1, 1.5, 0],
    cues: ['Back flat on the wall', 'Thighs level with the floor', 'Knees over your ankles', 'Breathe and hold'] });
  const stepUp = { view: 'side', props: [FLOOR, ['rect', { x: 170, y: 232, w: 56, h: 51, r: 4 }]],
    a: { hip: [150, 192], tor: -86, foot: [192, 228], kb: -1, foot2: [118, 277], kb2: -1, ft2: 0, ua: 91, fa: 90 },
    b: { hip: [188, 122], tor: -90, foot: [192, 228], kb: -1, foot2: [176, 212], kb2: -1, ft2: 0, ua: 91, fa: 90 },
    at: [{ w: 'db' }], mus: { primary: ['quads', 'glutes'], secondary: ['hams'] }, grip: { k: 'neutral' }, tempo: [0.4, 1.2, 0.4, 1.4, 0.3],
    cues: ['Whole foot on the box', 'Drive up through that leg', 'Stand tall on top', 'Step down slowly'] };
  add('step-up', stepUp); add('dumbbell step-up', stepUp);
  add('kettlebell step-up', Object.assign({}, stepUp, { at: [{ w: 'kb' }], grip: { k: 'kbHandle' } }));
  const revLunge = { view: 'side', props: [FLOOR],
    a: { hip: [150, 168], tor: -90, foot: [152, 277], kb: -1, foot2: [148, 277], kb2: -1, ft2: 0, ua: 91, fa: 90 },
    b: { hip: [100, 226], tor: -86, foot: [152, 277], kb: -1, foot2: [46, 272], kb2: -1, ft2: 30, ua: 93, fa: 91 },
    mus: { primary: ['quads', 'glutes'], secondary: ['adductors'] }, grip: { k: 'feet', w: 'hip' }, tempo: [0.4, 1.3, 0.3, 1.2, 0.4],
    cues: ['Stand tall', 'Step back into a lunge', 'Back knee just above the floor', 'Drive up through the front foot'] };
  add('reverse lunge', revLunge);
  add('kettlebell reverse lunge', Object.assign({}, revLunge, { at: [{ w: 'kb' }], grip: { k: 'kbHandle' } }));
  add('split squat', V('walking lunge', { at: [], a: Object.assign({}, M['walking lunge'].a, { ua: 120, fa: 20 }), b: Object.assign({}, M['walking lunge'].b, { ua: 120, fa: 20 }), grip: { k: 'feet', w: 'hip' },
    cues: ['Long split stance', 'Drop your back knee down', 'Torso upright', 'Drive up through the front foot'] }));
  add('kettlebell deadlift', V('deadlift', { a: { ankle: [150, 277], sh: 108, th: 30, tor: -30, ft: 0, hand: [150, 240], eb: -1 }, b: S({ hand: [150, 170], eb: -1 }),
    at: [{ w: 'kb', off: [0, -4] }], grip: { k: 'kbTwo' }, cues: ['Bell between your feet', 'Hinge and grip, flat back', 'Stand tall, hips through', 'Lower the same way'] }));
  const slDL = { view: 'side', props: [FLOOR],
    a: { ankle: [150, 277], sh: 92, th: 88, tor: -88, ft: 0, th2: 96, sh2: 100, ft2: 0, hand: [160, 168], eb: -1 },
    b: { ankle: [150, 277], sh: 98, th: 66, tor: -8, ft: 0, th2: 176, sh2: 178, ft2: 100, hand: [178, 238], eb: -1 },
    mus: { primary: ['hams', 'glutes'], secondary: ['lowerBack'] }, grip: { k: 'neutral' }, tempo: [0.4, 1.6, 0.4, 1.2, 0.3],
    cues: ['Stand on one leg, soft knee', 'Hinge, back leg goes up', 'Hips level, back flat', 'Squeeze up to standing'] };
  add('single-leg romanian deadlift', Object.assign({}, slDL, { at: [{ w: 'dbSide', ang: 0 }] }));
  add('single-leg kettlebell deadlift', Object.assign({}, slDL, { at: [{ w: 'kb' }], grip: { k: 'kbHandle' } }));
  add('single-leg hip hinge', Object.assign({}, slDL, { a: Object.assign({}, slDL.a, { hand: null, ua: 95, fa: 90 }), b: Object.assign({}, slDL.b, { hand: null, ua: 20, fa: 20 }), grip: { k: 'feet', w: 'hip' } }));
  add('kettlebell swing', { view: 'side', props: [FLOOR],
    a: { ankle: [150, 277], sh: 100, th: 52, tor: -25, ft: 0, hand: [140, 230], eb: -1 }, b: S({ hand: [232, 104], eb: -1 }),
    // The bell swings in an arc: hips snap first, then the arms float up.
    keys: [{ ankle: [150, 277], sh: 96, th: 72, tor: -58, ft: 0, hand: [186, 222], eb: -1 }, S({ hand: [224, 168], eb: -1 })], smooth: 1,
    at: [{ w: 'kb', off: [0, -4] }], mus: { primary: ['glutes', 'hams'], secondary: ['lowerBack', 'abs'] }, grip: { k: 'kbTwo' }, tempo: [0.15, 0.6, 0.25, 0.7, 0.1],
    cues: ['Hike the bell back', 'Snap your hips forward', 'Bell floats to chest height', 'Let it swing back, hinge'] });
  add('kettlebell swing intervals', Object.assign({}, M['kettlebell swing']));
  add('cable pull-through', { view: 'side', props: [FLOOR, ['pulley', { x: 22, y: 272 }]],
    a: { ankle: [150, 277], sh: 98, th: 55, tor: -14, ft: 0, hand: [128, 232], eb: -1 }, b: S({ hand: [152, 176], eb: -1 }),
    at: [{ cable: [26, 270] }, { w: 'grip' }], mus: { primary: ['glutes', 'hams'], secondary: ['lowerBack'] }, grip: { k: 'rope' },
    cues: ['Face away, rope between your legs', 'Push your hips back', 'Drive your hips forward', 'Squeeze at the top'] });
  add('band good morning', { view: 'side', props: [FLOOR],
    a: S({ uaT: 168, faT: 14 }), b: { ankle: [150, 277], sh: 97, th: 55, tor: -6, ft: 0, uaT: 168, faT: 14 },
    at: [{ band: ['S', 'A'] }], mus: { primary: ['hams', 'glutes'], secondary: ['lowerBack'] }, grip: { k: 'feet', w: 'hip' },
    cues: ['Band under feet, round your neck', 'Push your hips back', 'Flat back, soft knees', 'Squeeze up'] });
  add('kettlebell hip thrust', V('hip thrust', { at: [{ w: 'kb', at: 'P', off: [0, -30] }] }));
  add('dumbbell hip thrust', V('hip thrust', { at: [{ w: 'dbSide', at: 'P', off: [0, -16], ang: 0 }] }));
  const bridge = { view: 'side', props: [FLOOR],
    a: { hip: [150, 272], tor: 180, foot: [218, 278], kb: -1, ft: 0, ua: 2, fa: 2 }, b: { hip: [165, 243], tor: 160, foot: [218, 278], kb: -1, ft: 0, ua: 2, fa: 2 },
    mus: { primary: ['glutes'], secondary: ['hams'] }, grip: { k: 'feet', w: 'hip' }, tempo: [0.4, 0.9, 0.7, 1.3, 0.2],
    cues: ['Lie back, feet flat', 'Push through your heels', 'Hips up, squeeze', 'Lower slowly'] };
  add('glute bridge', bridge);
  add('banded glute bridge', Object.assign({}, bridge, { at: [{ pad: true, at: 'K', r: 6 }], grip: { k: 'feet', w: 'hip', v: 'band' }, cues: ['Band above your knees', 'Push through your heels', 'Knees out, hips up', 'Lower slowly'] }));
  add('single-leg glute bridge', Object.assign({}, bridge, { a: Object.assign({}, bridge.a, { th2: -40, sh2: -40 }), b: Object.assign({}, bridge.b, { th2: -20, sh2: -20 }), cues: ['One foot flat, other leg up', 'Push through that heel', 'Hips up and level', 'Lower slowly'] }));
  add('nordic curl', { view: 'side', props: [FLOOR, ['roller', { x: 60, y: 268 }]],
    a: { hip: [120, 218], tor: -90, th: 90, sh: 180, ft: 100, hand: [132, 160], eb: 1 }, b: { hip: [171, 248], tor: -25, th: 155, sh: 180, ft: 100, hand: [262, 272], eb: 1 },
    mus: { primary: ['hams'], secondary: ['glutes', 'calves'] }, grip: null, tempo: [0.4, 2.6, 0.2, 1.0, 0.4],
    cues: ['Kneel, heels anchored', 'Lower forward as slowly as you can', 'Catch yourself with your hands', 'Push back up'] });
  add('hip abduction machine', { view: 'front', props: [FLOOR, ['rect', { x: 102, y: 208, w: 96, h: 9 }]],
    a: frontSeat({ uaL: 100, faL: 60, thL: 100 }), b: frontSeat({ uaL: 100, faL: 60, thL: 140 }), mus: { primary: ['glutes'] }, grip: null,
    cues: ['Pads on the outside of your knees', 'Push your knees out', 'Pause', 'Bring them in slowly'] });
  add('hip adduction machine', { view: 'front', props: [FLOOR, ['rect', { x: 102, y: 208, w: 96, h: 9 }]],
    a: frontSeat({ uaL: 100, faL: 60, thL: 140 }), b: frontSeat({ uaL: 100, faL: 60, thL: 100 }), mus: { primary: ['adductors'] }, grip: null,
    cues: ['Pads on the inside of your knees', 'Squeeze your knees together', 'Pause', 'Open slowly'] });
  add('banded lateral walk', { view: 'front', props: [FLOOR],
    a: frontStand({ hip: [150, 178], fL: [130, 278], uaL: 120, faL: 40 }), b: frontStand({ hip: [150, 180], fL: [108, 278], fR: [166, 278], uaL: 120, faL: 40 }),
    at: [{ band: ['AL', 'AR'] }], mus: { primary: ['glutes'] }, grip: { k: 'feet', w: 'hip', v: 'band' },
    cues: ['Band round your ankles, half squat', 'Step out to the side', 'Keep the band tight', 'Don’t let your feet touch'] });
  add('seated calf raise', { view: 'side', props: [FLOOR, ...SEAT, ['rect', { x: 180, y: 272, w: 40, h: 6, r: 2 }]],
    a: sit({ hip: [124, 215], th: -2, sh: 90, ft: 0, ua: 60, fa: 10 }), b: sit({ hip: [124, 215], th: -14, sh: 95, ft: 40, ua: 60, fa: 10 }),
    at: [{ pad: true, at: 'K', off: [0, -10] }], mus: { primary: ['calves'] }, grip: { k: 'feet', w: 'hip', v: 'edge' }, tempo: [0.5, 0.9, 0.6, 1.4, 0.3],
    cues: ['Pad on your knees, balls of feet on the edge', 'Push up on your toes', 'Pause at the top', 'Lower to a deep stretch'] });
  add('leg-press calf raise', V('leg press', { a: Object.assign({}, M['leg press'].a, { foot: [204, 146], ft: -118 }), b: Object.assign({}, M['leg press'].a, { foot: [210, 142], ft: -160 }),
    at: [{ plat: true, at: 'T', ang: -28, len: 60, dx: 3, dy: -2 }], mus: { primary: ['calves'] }, grip: { k: 'feet', w: 'hip', v: 'edge' },
    cues: ['Legs straight, balls of feet on the edge', 'Push with your toes', 'Pause', 'Let your heels back slowly'] }));
  add('single-leg calf raise', V('standing calf raise', { a: Object.assign({}, M['standing calf raise'].a, { th2: 100, sh2: 160, ft2: 160, ua: -40, fa: -40 }),
    b: Object.assign({}, M['standing calf raise'].b, { th2: 100, sh2: 160, ft2: 160, ua: -40, fa: -40 }), at: [], props: [FLOOR, ['rect', { x: 156, y: 277, w: 40, h: 6, r: 2 }], ['post', { x0: 230, y0: 40, x1: 230, y1: 282, w: 5 }]],
    cues: ['One foot on the edge, hand on the wall', 'Rise all the way up', 'Pause at the top', 'Lower to a deep stretch'] }));

  // ---------- Core ----------
  add('side plank', { view: 'front', viewName: 'Front view', props: [FLOOR],
    a: { hip: [150, 244], tor: -22, hipTilt: -22, eR: [232, 279], hR: [240, 281], hL: [190, 232], noMirror: 1, fL: [40, 274], fR: [46, 280], kbL: 1 },
    b: { hip: [150, 242], tor: -23, hipTilt: -23, eR: [232, 279], hR: [240, 281], hL: [190, 228], noMirror: 1, fL: [40, 274], fR: [46, 280], kbL: 1 },
    mus: { primary: ['obliques'], secondary: ['abs', 'glutes'] }, grip: { k: 'forearms' }, tempo: [1, 1.5, 1, 1.5, 0],
    cues: ['Elbow under your shoulder', 'Lift your hips into a line', 'Don’t let them sag', 'Breathe and hold'] });
  add('copenhagen plank', Object.assign({}, M['side plank'], { props: [FLOOR, ['bench', { x: 30, y: 212, w: 60, legs: [40, 80] }]],
    a: Object.assign({}, M['side plank'].a, { hip: [150, 242], eR: [232, 276], hR: [240, 278], fL: [44, 208], fR: [70, 262] }), b: Object.assign({}, M['side plank'].b, { hip: [150, 240], eR: [232, 276], hR: [240, 278], fL: [44, 208], fR: [70, 262] }),
    mus: { primary: ['adductors', 'obliques'], secondary: ['abs'] }, cues: ['Top leg on the bench', 'Lift your hips up', 'Straight line', 'Breathe and hold'] }));
  add('ab wheel rollout', { view: 'side', vb: '10 -8 316 316', props: [FLOOR],
    a: { hip: [100, 222], tor: -35, th: 95, sh: 180, ft: 100, hand: [168, 262], straightArm: 1 }, b: { hip: [145, 254], tor: -8, th: 154, sh: 180, ft: 100, hand: [300, 262], straightArm: 1 },
    at: [{ w: 'wheel' }], mus: { primary: ['abs'], secondary: ['lats', 'obliques'] }, grip: { k: 'over', w: 'narrow' }, tempo: [0.4, 1.6, 0.3, 1.4, 0.4],
    cues: ['Kneel, wheel under your shoulders', 'Roll out, ribs down', 'Only as far as your back stays flat', 'Pull back with your abs'] });
  add('dead bug', { view: 'side', mirror: 1, props: [FLOOR],
    a: { hip: [130, 270], tor: 0, th: -90, sh: 180, ft: 180, th2: -90, sh2: 180, ft2: 180, hand: [210, 190], hand2: [210, 190], eb: 1 },
    b: { hip: [130, 270], tor: 0, th: -176, sh: 181, ft: 180, th2: -90, sh2: 180, ft2: 180, hand: [288, 262], hand2: [210, 190], eb: 1 },
    mus: { primary: ['abs'], secondary: ['obliques'] }, grip: null, tempo: [0.4, 1.4, 0.4, 1.4, 0.2],
    cues: ['Back flat, arms and knees up', 'Reach opposite arm and leg out', 'Lower back stays down', 'Return, switch sides'] });
  add('pallof press', { view: 'front', props: [FLOOR, ['pulley', { x: 22, y: 118 }]],
    a: frontStand({ eL: [130, 136], hL: [146, 116] }), b: frontStand({ eL: [142, 110], hL: [147, 106] }), at: [{ cable: [28, 118], to: 'HL' }],
    mus: { primary: ['obliques', 'abs'] }, grip: { k: 'over', w: 'narrow' },
    cues: ['Side-on to the cable, handle at your chest', 'Press straight out', 'Don’t let it turn you', 'Back to your chest'] });
  add('bird dog', { view: 'side', props: [FLOOR],
    a: { hip: [120, 223], tor: 0, th: 90, sh: 180, ft: 180, th2: 90, sh2: 180, ft2: 180, hand: [200, 279], hand2: [200, 279], eb: 1 },
    b: { hip: [120, 223], tor: 0, th: 90, sh: 180, ft: 180, th2: 180, sh2: 180, ft2: 180, hand: [200, 279], hand2: [283, 218], eb: 1 },
    mus: { primary: ['lowerBack', 'glutes'], secondary: ['abs'] }, grip: { k: 'flat' }, tempo: [0.4, 1.2, 0.8, 1.2, 0.2],
    cues: ['Hands under shoulders, knees under hips', 'Reach opposite arm and leg', 'Hips level, back flat', 'Return, switch sides'] });
  add('bicycle crunch', { view: 'side', mirror: 1, props: [FLOOR],
    a: { hip: [120, 268], tor: -18, th: -60, sh: 165, ft: 165, th2: -168, sh2: 190, ft2: 190, hand: [206, 226], eb: 1 },
    b: { hip: [120, 268], tor: -18, th: -168, sh: 190, ft: 190, th2: -60, sh2: 165, ft2: 165, hand: [206, 226], eb: 1 },
    mus: { primary: ['abs', 'obliques'] }, grip: null, tempo: [0.2, 0.8, 0.3, 0.8, 0.2],
    cues: ['Shoulders up, hands by your head', 'Elbow to the opposite knee', 'Other leg long', 'Switch sides, slowly'] });
  const twist = { view: 'front', props: [FLOOR],
    a: { hip: [150, 262], tor: -98, thLen: 30, thL: -115, shL: 100, hL: [108, 208], hR: [120, 202], noMirror: 1 }, b: { hip: [150, 262], tor: -82, thLen: 30, thL: -115, shL: 100, hL: [180, 202], hR: [192, 208], noMirror: 1 },
    mus: { primary: ['obliques'], secondary: ['abs'] }, grip: null, tempo: [0.2, 0.8, 0.2, 0.8, 0.2],
    cues: ['Sit back, feet up or down', 'Turn to one side', 'Then the other', 'Keep your chest up'] };
  add('russian twist', twist);
  add('kettlebell russian twist', Object.assign({}, twist, { at: [{ w: 'kb', at: 'HL', off: [6, -10] }], grip: { k: 'kbHorns' } }));
  add('hollow hold', { view: 'side', mirror: 1, props: [FLOOR],
    a: { hip: [140, 270], tor: -12, th: 196, sh: 196, ft: 196, ua: -14, fa: -14 }, b: { hip: [140, 270], tor: -13, th: 197, sh: 196, ft: 196, ua: -15, fa: -15 },
    mus: { primary: ['abs'] }, grip: null, tempo: [1, 1.5, 1, 1.5, 0],
    cues: ['Lower back pressed down', 'Arms and legs long and low', 'Ribs down', 'Breathe and hold'] });
  add('bear crawl', { view: 'side', props: [FLOOR],
    a: { hip: [120, 222], tor: -2, th: 100, sh: 172, ft: 90, th2: 84, sh2: 176, ft2: 90, hand: [196, 279], hand2: [210, 279], eb: 1 },
    b: { hip: [128, 222], tor: -2, th: 84, sh: 176, ft: 90, th2: 100, sh2: 172, ft2: 90, hand: [214, 279], hand2: [196, 279], eb: 1 },
    mus: { primary: ['abs'], secondary: ['frontDelt', 'quads'] }, grip: { k: 'flat' }, tempo: [0.2, 0.6, 0.2, 0.6, 0.2],
    cues: ['Knees an inch off the floor', 'Move opposite hand and foot', 'Back flat, hips low', 'Small steps'] });
  add('turkish get-up', { view: 'side', mirror: 1, props: [FLOOR],
    // Lying → up on the elbow → up on the hand → hips high into a bridge, then back down the same way.
    a: { hip: [110, 268], tor: 0, foot: [62, 278], kb: 1, ft: 0, th2: 180, sh2: 180, ft2: 100, hand: [190, 186], eb: 1, hand2: [150, 278] },
    keys: [
      { hip: [110, 268], tor: -25, foot: [62, 278], kb: 1, ft: 0, th2: 180, sh2: 180, ft2: 100, hand: [182, 152], eb: 1, hand2: [214, 277] },
      { hip: [110, 268], tor: -55, foot: [62, 278], kb: 1, ft: 0, th2: 180, sh2: 180, ft2: 100, hand: [156, 120], eb: 1, hand2: [120, 278] },
    ],
    b: { hip: [110, 232], tor: -20, foot: [62, 278], kb: 1, ft: 0, th2: 154, sh2: 154, ft2: 100, hand: [185, 122], eb: 1, hand2: [178, 278] },
    tempo: [0.5, 3.0, 0.6, 3.0, 0.4],
    at: [{ w: 'kbRack', dx: 6 }], mus: { primary: ['abs', 'frontDelt'], secondary: ['glutes', 'obliques'] }, grip: { k: 'kbRack' },
    cues: ['Bell up, eyes on it', 'Roll onto your elbow, then your hand', 'Lift your hips high; arm stays locked', 'Sweep the leg to a kneel and stand, then reverse it'] });
  add('kettlebell windmill', { view: 'front', props: [FLOOR], vb: '0 -26 300 316',
    a: { hip: [150, 170], hL: [122, 8], hR: [178, 164], noMirror: 1, fL: [124, 278], fR: [178, 278] }, b: { hip: [144, 176], tor: -40, hL: [128, 10], hR: [190, 262], noMirror: 1, fL: [124, 278], fR: [178, 278] },
    at: [{ w: 'kbRack', at: 'HL', dx: 0 }], mus: { primary: ['obliques'], secondary: ['sideDelt', 'hams'] }, grip: { k: 'kbRack' }, tempo: [0.4, 1.6, 0.4, 1.4, 0.3],
    cues: ['Bell locked overhead', 'Push your hips out to the side', 'Slide the free hand down your leg', 'Eyes on the bell, stand up'] });
  const carry = { view: 'side', props: [FLOOR],
    a: { hip: [150, 170], tor: -90, foot: [176, 277], kb: -1, ft: 0, foot2: [124, 277], kb2: -1, ft2: 20, ua: 90, fa: 90 },
    b: { hip: [150, 170], tor: -90, foot: [124, 277], kb: -1, ft: 20, foot2: [176, 277], kb2: -1, ft2: 0, ua: 90, fa: 90 },
    at: [{ w: 'dbSide', ang: 0 }], mus: { primary: ['forearms', 'traps'], secondary: ['abs', 'glutes'] }, grip: { k: 'neutral' }, tempo: [0.1, 0.5, 0.1, 0.5, 0.1],
    cues: ['Stand tall, shoulders down', 'Short, quick steps', 'Don’t lean', 'Squeeze the handles'] };
  add('farmer carry', carry);
  add('kettlebell farmer carry', Object.assign({}, carry, { at: [{ w: 'kb' }], grip: { k: 'kbHandle' } }));
  add('kettlebell suitcase carry', Object.assign({}, carry, { at: [{ w: 'kb' }], grip: { k: 'kbHandle' }, mus: { primary: ['obliques', 'forearms'], secondary: ['traps'] },
    cues: ['One bell, stand tall', 'Don’t lean to the side', 'Short, steady steps', 'Switch hands each set'] }));

  // ---------- Cardio ----------
  const walk = (o) => Object.assign({ view: 'side', props: [FLOOR], grip: null, mus: { primary: ['quads', 'glutes'], secondary: ['calves', 'hams'] }, tempo: [0, 0.5, 0, 0.5, 0] }, o);
  const stride = (len, lean, arm, lift) => ({
    a: { hip: [150, 172 + lift], tor: -90 + lean, foot: [150 + len, 277], kb: -1, ft: 0, foot2: [150 - len, 272], kb2: -1, ft2: 30, ua: 90 - arm, fa: 90 - arm * 1.6, ua2: 90 + arm, fa2: 90 - arm * 0.2 },
    b: { hip: [150, 172 + lift], tor: -90 + lean, foot: [150 - len, 272], kb: -1, ft: 30, foot2: [150 + len, 277], kb2: -1, ft2: 0, ua: 90 + arm, fa: 90 - arm * 0.2, ua2: 90 - arm, fa2: 90 - arm * 1.6 },
  });
  // A full stride, played as a loop: front foot lands, the back leg swings through with the knee bent, then the other side.
  const strideLoop = (len, lean, arm, lift, swing) => {
    const st = stride(len, lean, arm, lift), up = lift - (swing > 30 ? 8 : 3);
    const pass = (stance, sw) => Object.assign({ hip: [150, 172 + up], tor: -90 + lean, ua: 90, fa: 90 - arm * 0.9, ua2: 90, fa2: 90 - arm * 0.9 },
      stance === 1 ? { foot: [153, 277], kb: -1, ft: 0, foot2: [146, 277 - swing], kb2: -1, ft2: 30 + swing } : { foot2: [153, 277], kb2: -1, ft2: 0, foot: [146, 277 - swing], kb: -1, ft: 30 + swing });
    return { a: st.a, b: st.b, loop: 1, seq: [st.a, pass(1, 0), st.b, pass(2, 0)].map((q, i) => i % 2 ? Object.assign(q, i === 1 ? { foot2: [146, 277 - swing] } : { foot: [146, 277 - swing] }) : q) };
  };
  add('brisk walk', walk(Object.assign(strideLoop(32, 2, 22, 0, 20), { tempo: [0, 0.55, 0, 0.55, 0], cues: ['Tall posture', 'Quick, even steps', 'Swing your arms', 'Breathe easy, can still talk'] })));
  add('incline treadmill walk', walk(Object.assign(strideLoop(30, 6, 20, 0, 18), { tempo: [0, 0.6, 0, 0.6, 0], props: [['rect', { x: 60, y: 279, w: 190, h: 8, ang: -6, cx: 150, cy: 283 }], ['post', { x0: 240, y0: 270, x1: 250, y1: 150, w: 4 }]],
    cues: ['Don’t hold the rails', 'Lean slightly into the hill', 'Steady steps', 'Breathe easy, can still talk'] })));
  add('running', walk(Object.assign(strideLoop(44, 8, 34, 6, 46), { tempo: [0, 0.38, 0, 0.38, 0], cues: ['Light, quick steps', 'Land under your hips', 'Elbows bent, relaxed', 'Easy pace: can talk'] })));
  add('treadmill run', walk(Object.assign(strideLoop(44, 8, 34, 6, 46), { props: [['rect', { x: 60, y: 279, w: 190, h: 8 }], ['post', { x0: 240, y0: 280, x1: 250, y1: 150, w: 4 }]], tempo: [0, 0.35, 0, 0.35, 0],
    cues: ['Run in the middle of the belt', 'Land under your hips', 'Elbows bent, relaxed', 'Easy pace: can talk'] })));
  add('treadmill sprints', Object.assign({}, M['treadmill run'], { tempo: [0, 0.25, 0, 0.25, 0], cues: ['Hard for the work part', 'Drive your knees and arms', 'Hold the rails to step off', 'Walk it off in the rest'] }));
  const bike = { view: 'side', grip: null, mus: { primary: ['quads', 'glutes'], secondary: ['hams', 'calves'] }, tempo: [0, 0.45, 0, 0.45, 0],
    props: [FLOOR, ['rect', { x: 118, y: 176, w: 40, h: 8 }], ['post', { x0: 140, y0: 184, x1: 160, y1: 250, w: 5 }], ['post', { x0: 160, y0: 250, x1: 214, y1: 148, w: 5 }], ['rect', { x: 204, y: 140, w: 30, h: 8 }], ['post', { x0: 160, y0: 250, x1: 160, y1: 282, w: 5 }], ['ellipse', { cx: 166, cy: 245, rx: 20, ry: 20, dash: '4 4' }]],
    a: { hip: [138, 172], tor: -50, foot: [166, 225], kb: -1, ft: 0, hand: [222, 140], eb: 1 }, b: { hip: [138, 172], tor: -50, foot: [166, 265], kb: -1, ft: 10, hand: [222, 140], eb: 1 },
    cues: ['Saddle at hip height', 'Smooth circles', 'Slight knee bend at the bottom', 'Steady, can still talk'] };
  add('exercise bike', bike);
  add('cycling', Object.assign({}, bike, { cues: ['Saddle so the knee is just bent at the bottom', 'Smooth circles', 'Relax your shoulders', 'Steady, can still talk'] }));
  add('bike sprints', Object.assign({}, bike, { tempo: [0, 0.25, 0, 0.25, 0], cues: ['Add resistance', 'Pedal hard for the work part', 'Stay seated, push through', 'Spin easy in the rest'] }));
  const row = { view: 'side', grip: { k: 'over', w: 'narrow' }, mus: { primary: ['quads', 'lats', 'upperBack'], secondary: ['glutes', 'biceps', 'hams'] }, tempo: [0.1, 0.7, 0.1, 1.1, 0],
    props: [['post', { x0: 30, y0: 264, x1: 236, y1: 264, w: 4 }], ['rect', { x: 212, y: 244, w: 10, h: 28, r: 3 }], ['ellipse', { cx: 272, cy: 234, rx: 18, ry: 18 }], FLOOR],
    a: { hip: [130, 254], tor: -64, foot: [214, 262], kb: -1, ft: -70, hand: [246, 224], eb: 1 }, b: { hip: [88, 254], tor: -112, foot: [214, 262], kb: -1, ft: -70, hand: [104, 204], eb: 1 },
    at: [{ cable: [262, 234] }, { w: 'handle' }], cues: ['Legs, then lean, then arms', 'Push with your legs', 'Handle to your lower ribs', 'Arms, lean, legs on the way back'] };
  add('rowing machine', row);
  add('rower sprints', Object.assign({}, row, { tempo: [0.05, 0.5, 0.05, 0.8, 0], cues: ['Hard for the work part', 'Big push with your legs', 'Handle to your ribs', 'Easy strokes in the rest'] }));
  add('stair climber', walk({ a: { hip: [150, 166], tor: -82, foot: [176, 244], kb: -1, ft: 0, foot2: [132, 277], kb2: -1, ft2: 0, hand: [196, 150], eb: 1 },
    b: { hip: [156, 150], tor: -82, foot: [176, 262], kb: -1, ft: 0, foot2: [138, 236], kb2: -1, ft2: 0, hand: [200, 136], eb: 1 },
    props: [FLOOR, ['post', { x0: 210, y0: 130, x1: 222, y1: 282, w: 4 }]], cues: ['Stand tall, light hands', 'Full steps', 'Push through the whole foot', 'Steady pace'] }));
  add('elliptical', walk({ a: { hip: [150, 160], tor: -86, foot: [186, 262], kb: -1, ft: 0, foot2: [118, 252], kb2: -1, ft2: 10, hand: [190, 120], hand2: [170, 136], eb: 1 },
    b: { hip: [150, 160], tor: -86, foot: [118, 252], kb: -1, ft: 10, foot2: [186, 262], kb2: -1, ft2: 0, hand: [170, 136], hand2: [190, 120], eb: 1 },
    props: [FLOOR, ['post', { x0: 100, y0: 275, x1: 230, y1: 275, w: 4 }]], cues: ['Stand tall', 'Push and pull the handles', 'Smooth strides', 'Steady, can still talk'] }));
  add('ski erg', { view: 'side', props: [FLOOR, ['pulley', { x: 200, y: 20 }]], grip: { k: 'neutral' }, mus: { primary: ['lats', 'abs'], secondary: ['triceps', 'glutes'] }, tempo: [0.1, 0.6, 0.1, 0.9, 0],
    a: S({ ua: -76, fa: -68 }), b: { ankle: [150, 277], sh: 100, th: 60, tor: -40, ft: 0, ua: 98, fa: 92 },
    at: [{ cable: [200, 26] }, { w: 'grip' }], cues: ['Arms up, handles high', 'Pull down and hinge', 'Finish by your thighs', 'Rise back up tall'] });
  add('jump rope', walk({ a: { hip: [150, 167], tor: -90, th: 90, sh: 90, ft: 0, ua: 100, fa: 40 }, b: { hip: [150, 156], tor: -90, th: 90, sh: 90, ft: 60, ua: 100, fa: 40 },
    props: [FLOOR, ['ellipse', { cx: 166, cy: 150, rx: 26, ry: 136, dash: '5 5' }]], mus: { primary: ['calves'], secondary: ['quads'] }, tempo: [0.05, 0.2, 0.05, 0.2, 0.05],
    cues: ['Elbows in, turn from the wrists', 'Small hops, on your toes', 'Soft landings', 'Steady rhythm'] }));
  add('jump rope intervals', Object.assign({}, M['jump rope']));
  add('swimming', { view: 'side', props: [['water', { y: 196 }]], grip: null, mus: { primary: ['lats', 'frontDelt'], secondary: ['abs', 'glutes'] }, tempo: [0, 0.8, 0, 0.8, 0],
    a: { hip: [120, 206], tor: -2, th: 178, sh: 178, ft: 180, th2: 184, sh2: 182, ft2: 180, hand: [284, 200], eb: 1, hand2: [150, 220] },
    b: { hip: [120, 206], tor: -2, th: 184, sh: 182, ft: 180, th2: 178, sh2: 178, ft2: 180, hand: [150, 220], eb: 1, hand2: [284, 200] },
    cues: ['Long body, face down', 'Reach long in front', 'Pull back to your hip', 'Breathe to the side'] });
  add('battle ropes', { view: 'side', props: [FLOOR, ['wave', { x0: 196, x1: 290, y: 230, h: 14 }]], grip: { k: 'rope' }, mus: { primary: ['frontDelt', 'abs'], secondary: ['forearms', 'quads'] }, tempo: [0, 0.25, 0, 0.25, 0],
    a: { ankle: [150, 277], sh: 105, th: 50, tor: -70, ft: 0, hand: [196, 160], hand2: [196, 214], eb: 1 }, b: { ankle: [150, 277], sh: 105, th: 50, tor: -70, ft: 0, hand: [196, 214], hand2: [196, 160], eb: 1 },
    cues: ['Half squat, chest up', 'Fast, alternating arms', 'Make waves to the anchor', 'Breathe'] });
  add('bodyweight intervals', walk({ a: { hip: [150, 167], tor: -86, th: 94, sh: 91, ft: 0, th2: -10, sh2: 90, ft2: 20, ua: 60, fa: -30, ua2: 120, fa2: 30 },
    b: { hip: [150, 167], tor: -86, th: -10, sh: 90, ft: 20, th2: 94, sh2: 91, ft2: 0, ua: 120, fa: 30, ua2: 60, fa2: -30 }, tempo: [0, 0.25, 0, 0.25, 0],
    mus: { primary: ['quads', 'abs'], secondary: ['calves', 'glutes'] }, cues: ['High knees, fast', 'Pump your arms', 'Stay on your toes', 'Rest easy between rounds'] }));
  // Burpee: squat, hands down, jump back to a plank, feet back in, jump up.
  const bpSquat = { hip: [136, 236], tor: -34, foot: [150, 277], kb: -1, ft: 0, hand: [196, 279], eb: 1 };
  add('burpee', { view: 'side', props: [FLOOR], grip: { k: 'flat' }, mus: { primary: ['quads', 'chest'], secondary: ['abs', 'glutes', 'frontDelt'] },
    a: { hip: [150, 167], tor: -90, foot: [150, 277], kb: -1, ft: 0, hand: [154, 171], eb: 1 },
    keys: [bpSquat, { hip: [120, 238], tor: -30, foot: [16, 272], kb: -1, ft: 100, hand: [196, 279], eb: 1 }, bpSquat],
    b: { hip: [150, 154], tor: -90, foot: [150, 262], kb: -1, ft: 40, hand: [154, -10], eb: 1 },
    tempo: [0.2, 1.6, 0.2, 1.2, 0.2],
    cues: ['Squat, hands to the floor', 'Jump your feet back to a plank', 'Feet back in', 'Jump up, arms overhead'] });
  add('tabata', Object.assign({}, M['burpee'], { cues: ['20 seconds all out', 'High knees, burpees or squats', '10 seconds rest', '8 rounds'] }));
  add('pike push-up', { view: 'side', props: [FLOOR],
    a: { hip: [150, 140], tor: 58, foot: [92, 278], kb: -1, ft: 0, hand: [196, 279], eb: 1 }, b: { hip: [152, 160], tor: 84, foot: [92, 278], kb: -1, ft: 0, hand: [196, 279], eb: 1 },
    mus: { primary: ['frontDelt'], secondary: ['triceps', 'upperBack'] }, grip: { k: 'flat' },
    cues: ['Hips high, upside-down V', 'Lower your head between your hands', 'Elbows back, not out', 'Press back up'] });

  add('ez-bar curl', V('barbell curl', { grip: { k: 'ez' } }));
  // ---------- No-bench home options ----------
  add('standing dumbbell shoulder press', V('seated dumbbell shoulder press', { props: [FLOOR],
    a: frontStand({ uaL: 170, faL: -90 }), b: frontStand({ uaL: 260, faL: -85 }),
    cues: ['Stand tall, ribs down, glutes tight', 'Press up, not forward', 'Stop just short of lockout', 'Lower to ear height'] }));
  add('close-grip push-up', V('push-up', { mus: { primary: ['triceps', 'chest'], secondary: ['frontDelt', 'abs'] },
    cues: ['Hands under your shoulders', 'Elbows brush your ribs on the way down', 'Body in one straight line', 'Press the floor away'] }));

  // One-side moves: the working arm or leg is drawn in the accent colour.
  ['one-arm dumbbell row', 'single-arm cable row', 'kettlebell row', 'kettlebell overhead press', 'kettlebell clean and press', 'kettlebell snatch', 'kettlebell floor press', 'turkish get-up', 'kettlebell suitcase carry']
    .forEach(k => { if (M[k]) M[k].work = 'arm'; });
  ['single-leg romanian deadlift', 'single-leg kettlebell deadlift', 'single-leg hip hinge', 'single-leg glute bridge', 'single-leg calf raise', 'step-up', 'dumbbell step-up', 'kettlebell step-up']
    .forEach(k => { if (M[k]) M[k].work = 'leg'; });
  if (M['kettlebell windmill']) M['kettlebell windmill'].work = 'armL';
  ['neutral-grip pull-up', 'assisted pull-up', 'dead hang', 'assisted dip', 'dip'].forEach(k => { if (M[k]) M[k].noFloor = 1; });
  ['kettlebell floor press', 'kettlebell pullover', 'close-grip bench press', 'incline barbell bench press', 'dumbbell bench press'].forEach(k => { if (M[k]) M[k].mirror = 1; });
  Object.keys(M).forEach(k => { if (!M[k].name || M[k].name.toLowerCase() !== k) M[k].name = k.charAt(0).toUpperCase() + k.slice(1); });
})(typeof window !== 'undefined' ? window : globalThis);
