// How-to moves: start pose (a), end pose (b), what's attached, worked muscles, grip and four short cues.
// Keys are library names in lower case. Coordinates are in a 300 × 290 box, floor at y 283.
(function (root) {
  'use strict';
  const FLOOR = ['floor', {}];
  const STAND = { ankle: [150, 277], sh: 90, th: 90, tor: -90, ft: 0 };
  const S = o => Object.assign({}, STAND, o);
  const benchLie = { hip: [100, 196], tor: 0, th: 150, sh: 95, ft: 0 };
  const BENCH = ['bench', { x: 58, y: 203, w: 150, legs: [72, 194] }];
  const L = o => Object.assign({}, benchLie, o);
  const M = {};

  // ---------- Chest ----------
  M['barbell bench press'] = { view: 'side', mirror: 1, props: [FLOOR, BENCH],
    a: L({ ua: 268, fa: -88 }), b: L({ ua: 165, uaLen: 30, fa: -84 }), at: [{ w: 'bar' }],
    mus: { primary: ['chest'], secondary: ['frontDelt', 'triceps'] }, grip: { k: 'over', w: 'wide' },
    cues: ['Shoulder blades pinched, feet planted', 'Lower to your lower chest, forearms vertical', 'Touch, don’t bounce', 'Press up and slightly back'] };
  M['dumbbell bench press'] = Object.assign({}, M['barbell bench press'], { at: [{ w: 'db' }], grip: { k: 'dbForward' },
    a: L({ ua: 268, fa: -88 }), b: L({ ua: 165, uaLen: 30, fa: -84 }),
    cues: ['Dumbbells over your chest', 'Lower to chest level', 'Elbows about 45° out', 'Press up and together'] });
  M['incline dumbbell press'] = { view: 'side', mirror: 1,
    props: [FLOOR, ['rect', { x: 110, y: 220, w: 96, h: 9, ang: -35, cx: 110, cy: 220 }], ['rect', { x: 66, y: 222, w: 52, h: 9 }], ['post', { x0: 92, y0: 231, x1: 92, y1: 282 }], ['post', { x0: 170, y0: 190, x1: 180, y1: 282 }]],
    a: { hip: [110, 212], tor: -35, th: 170, sh: 95, ua: 270, fa: -92 }, b: { hip: [110, 212], tor: -35, th: 170, sh: 95, ua: 150, uaLen: 28, fa: -90 },
    at: [{ w: 'db' }], mus: { primary: ['chest', 'frontDelt'], secondary: ['triceps'] }, grip: { k: 'dbForward' },
    cues: ['Bench at about 30°', 'Lower to upper chest', 'Stretch at the bottom', 'Press straight up'] };
  M['cable fly'] = { view: 'front', props: [FLOOR, ['pulley', { x: 30, y: 26 }], ['pulley', { x: 270, y: 26 }]],
    a: { hip: [150, 170], uaL: 190, faL: 182 }, b: { hip: [150, 170], uaL: 75, faL: 60 },
    at: [{ cable: [30, 32], to: 'HL' }, { cable: [270, 32], to: 'HR' }, { w: 'grip', at: 'HL' }, { w: 'grip', at: 'HR' }],
    mus: { primary: ['chest'], secondary: ['frontDelt'] }, grip: { k: 'neutral' },
    cues: ['Soft bend in the elbows', 'Hug the handles together', 'Squeeze your chest', 'Open slowly to a stretch'] };
  M['push-up'] = { view: 'side', props: [FLOOR],
    a: { hip: [150, 242], tor: -20, th: 168, sh: 168, ft: 100, hand: [225, 279], eb: 1 },
    b: { hip: [152, 262], tor: -4, th: 175, sh: 175, ft: 95, hand: [225, 279], eb: 1 },
    mus: { primary: ['chest'], secondary: ['triceps', 'frontDelt', 'abs'] }, grip: { k: 'flat' },
    cues: ['Straight line, head to heels', 'Lower your chest to the floor', 'Elbows about 45° out', 'Push the floor away'] };
  M['dip'] = { view: 'side', props: [['post', { x0: 160, y0: 176, x1: 160, y1: 300, w: 3 }], ['roller', { x: 156, y: 174, r: 5 }]], noFloor: 1,
    a: { hip: [142, 182], tor: -80, th: 105, sh: 150, ft: 60, hand: [156, 172], eb: 1 },
    b: { hip: [134, 226], tor: -70, th: 110, sh: 160, ft: 70, hand: [156, 172], eb: 1 },
    mus: { primary: ['chest', 'triceps'], secondary: ['frontDelt'] }, grip: { k: 'neutral' },
    cues: ['Arms locked, lean slightly', 'Lower until upper arms are level', 'Shoulders down, not shrugged', 'Press back up'] };

  // ---------- Back ----------
  M['pull-up'] = { noFloor: 1, view: 'front', props: [['bar', { x0: 60, x1: 240, y: 38 }]],
    a: { hip: [150, 190], uaL: -108, faL: -108, thL: 93, shL: 96 }, b: { hip: [150, 142], uaL: -200, faL: -70, thL: 93, shL: 96 },
    mus: { primary: ['lats'], secondary: ['biceps'] }, grip: { k: 'over', w: 'wide' },
    cues: ['Hang with arms long', 'Pull your elbows down', 'Chin over the bar', 'Lower all the way'] };
  M['chin-up'] = { noFloor: 1, view: 'side', props: [['bar', { x0: 120, x1: 180, y: 38 }]],
    a: { hip: [146, 194], tor: -89, th: 96, sh: 112, ft: 60, hand: [150, 40], eb: 1 }, b: { hip: [116, 123], tor: -80, th: 96, sh: 112, ft: 60, hand: [150, 40], eb: 1 },
    mus: { primary: ['lats', 'biceps'], secondary: ['upperBack'] }, grip: { k: 'under', w: 'shoulder' },
    cues: ['Hang, shoulders set', 'Pull your chest to the bar', 'Chin over the bar', 'Lower with control'] };
  M['lat pulldown'] = { view: 'side',
    props: [FLOOR, ['rect', { x: 100, y: 224, w: 64, h: 9 }], ['post', { x0: 132, y0: 233, x1: 132, y1: 282 }], ['roller', { x: 193, y: 199 }], ['pulley', { x: 152, y: 20 }], ['post', { x0: 152, y0: 6, x1: 152, y1: 14, w: 3 }]],
    a: { hip: [140, 215], tor: -95, th: -2, sh: 95, ft: 0, hand: [150, 58], faVert: 1 }, b: { hip: [140, 215], tor: -110, th: -2, sh: 95, ft: 0, hand: [131, 141], faVert: 1 },
    at: [{ cable: [152, 26] }, { w: 'grip' }], mus: { primary: ['lats'], secondary: ['biceps', 'rearDelt'] }, grip: { k: 'over', w: 'wide', note: 'Thumbless is fine too' },
    cues: ['Arms long, chest up', 'Pull to your upper chest', 'Squeeze your shoulder blades', 'Let it rise slowly'] };
  M['seated cable row'] = { view: 'side',
    props: [FLOOR, ['rect', { x: 66, y: 248, w: 96, h: 9 }], ['post', { x0: 110, y0: 257, x1: 110, y1: 282 }], ['pulley', { x: 262, y: 236 }]],
    a: { hip: [110, 240], tor: -70, th: -12, sh: 15, ft: -80, hand: [205, 200], eb: 1 }, b: { hip: [110, 240], tor: -96, th: -12, sh: 15, ft: -80, hand: [130, 198], eb: 1 },
    at: [{ cable: [256, 236] }, { w: 'grip' }, { plat: true, at: 'A', ang: 0, len: 34, dx: 8 }],
    mus: { primary: ['lats', 'upperBack'], secondary: ['biceps', 'rearDelt'] }, grip: { k: 'vhandle' },
    cues: ['Sit tall, slight knee bend', 'Pull to your belly', 'Squeeze your shoulder blades', 'Reach forward slowly'] };
  M['chest-supported row'] = { view: 'side',
    props: [FLOOR, ['rect', { x: 126, y: 188, w: 84, h: 10, ang: -35, cx: 126, cy: 188 }], ['post', { x0: 150, y0: 176, x1: 150, y1: 282 }]],
    a: { hip: [120, 175], tor: -35, th: 104, sh: 112, ft: 0, hand: [190, 208], eb: 1 }, b: { hip: [120, 175], tor: -35, th: 104, sh: 112, ft: 0, hand: [160, 170], eb: 1 },
    at: [{ w: 'grip' }], mus: { primary: ['upperBack', 'lats'], secondary: ['rearDelt', 'biceps'] }, grip: { k: 'neutral' },
    cues: ['Chest on the pad', 'Drive your elbows back', 'Squeeze your shoulder blades', 'Arms long at the bottom'] };
  M['barbell row'] = { view: 'side', props: [FLOOR],
    a: { ankle: [150, 277], sh: 100, th: 55, tor: -30, ft: 0, hand: [196, 220], eb: 1 }, b: { ankle: [150, 277], sh: 100, th: 55, tor: -30, ft: 0, hand: [168, 180], eb: 1 },
    at: [{ w: 'bar' }], mus: { primary: ['lats', 'upperBack'], secondary: ['rearDelt', 'biceps', 'lowerBack'] }, grip: { k: 'over', w: 'shoulder' },
    cues: ['Hinge, flat back', 'Pull to your lower ribs', 'Elbows back, squeeze', 'Lower with control'] };
  M['one-arm dumbbell row'] = { view: 'side', props: [FLOOR, ['bench', { x: 66, y: 228, w: 150, legs: [80, 200] }]],
    a: { hip: [110, 172], tor: -8, th: 100, sh: 95, ft: 0, foot2: [84, 222], kb2: -1, ft2: 180, hand2: [202, 226], hand: [192, 244], eb: 1 },
    b: { hip: [110, 172], tor: -8, th: 100, sh: 95, ft: 0, foot2: [84, 222], kb2: -1, ft2: 180, hand2: [202, 226], hand: [170, 178], eb: 1 },
    at: [{ w: 'dbSide', ang: 0 }], mus: { primary: ['lats'], secondary: ['upperBack', 'rearDelt', 'biceps'] }, grip: { k: 'neutral' },
    cues: ['Hand and knee on the bench', 'Pull the dumbbell to your hip', 'Elbow close to your side', 'Lower to a full stretch'] };
  M['straight-arm pulldown'] = { view: 'side', props: [FLOOR, ['pulley', { x: 252, y: 26 }]],
    a: { ankle: [140, 277], sh: 92, th: 80, tor: -70, ft: 0, hand: [230, 52], eb: -1 }, b: { ankle: [140, 277], sh: 92, th: 80, tor: -70, ft: 0, hand: [176, 170], eb: -1 },
    at: [{ cable: [247, 30] }, { w: 'handle' }], mus: { primary: ['lats'], secondary: ['triceps'] }, grip: { k: 'over', w: 'shoulder' },
    cues: ['Slight hinge, arms long', 'Sweep the bar to your thighs', 'Squeeze your lats', 'Let it rise slowly'] };
  M['face pull'] = { view: 'side', props: [FLOOR, ['pulley', { x: 252, y: 80 }]],
    a: { ankle: [130, 277], sh: 90, th: 92, tor: -95, ft: 0, hand: [200, 80], eb: -1 }, b: { ankle: [130, 277], sh: 90, th: 92, tor: -95, ft: 0, hand: [142, 64], eb: -1 },
    at: [{ cable: [246, 80] }, { w: 'grip' }], mus: { primary: ['rearDelt', 'upperBack'], secondary: ['traps'] }, grip: { k: 'rope' },
    cues: ['Rope at face height', 'Pull to your forehead', 'Elbows high, thumbs back', 'Return slowly'] };

  // ---------- Shoulders ----------
  M['overhead press'] = { view: 'side', props: [FLOOR], vb: '0 -26 300 316',
    a: S({ ua: 80, uaLen: 40, fa: -95, neck: 0 }), mid: S({ ua: 20, uaLen: 30, fa: -92, neck: -28 }), b: S({ ua: -94, uaLen: 44, fa: -88, neck: 0 }), at: [{ w: 'bar', plate: 15 }],
    mus: { primary: ['frontDelt'], secondary: ['sideDelt', 'triceps', 'upperBack'] }, grip: { k: 'over', w: 'shoulder' },
    cues: ['Bar on your front shoulders, elbows a bit forward', 'Head back, press straight up', 'Head through, bar over mid-foot', 'Lower to your collarbone'] };
  M['seated dumbbell shoulder press'] = { view: 'front',
    props: [FLOOR, ['rect', { x: 128, y: 112, w: 44, h: 96, r: 8 }], ['rect', { x: 102, y: 208, w: 96, h: 9 }], ['post', { x0: 150, y0: 217, x1: 150, y1: 282 }]],
    a: { hip: [150, 210], uaL: 170, faL: -90, thLen: 26, thL: 128, shL: 93 }, b: { hip: [150, 210], uaL: 260, faL: -85, thLen: 26, thL: 128, shL: 93 },
    at: [{ w: 'dbSide', at: 'HL', ang: 0 }, { w: 'dbSide', at: 'HR', ang: 0 }],
    mus: { primary: ['frontDelt', 'sideDelt'], secondary: ['traps'] }, grip: { k: 'dbForward' },
    cues: ['Back on the pad', 'Press up, not forward', 'Stop just short of lockout', 'Lower to ear height'] };
  M['dumbbell lateral raise'] = { view: 'front', props: [FLOOR],
    a: { hip: [150, 170], uaL: 100, faL: 95 }, b: { hip: [150, 170], uaL: 185, faL: 175 },
    at: [{ w: 'db', at: 'HL' }, { w: 'db', at: 'HR' }], mus: { primary: ['sideDelt'], secondary: ['traps'] }, grip: { k: 'dbOver' },
    tempo: [0.4, 1.0, 0.3, 1.8, 0.2], cues: ['Arms by your sides, soft elbows', 'Raise out to shoulder height', 'Pause at the top', 'Lower slowly'] };

  // ---------- Arms ----------
  M['barbell curl'] = { view: 'side', props: [FLOOR],
    a: S({ ua: 92, fa: 86 }), b: S({ ua: 84, fa: -70 }), at: [{ w: 'bar', plate: 17 }],
    mus: { primary: ['biceps'], secondary: ['forearms'] }, grip: { k: 'under', w: 'shoulder' },
    cues: ['Elbows by your sides', 'Curl up, elbows still', 'Squeeze at the top', 'Lower all the way'] };
  M['dumbbell curl'] = Object.assign({}, M['barbell curl'], { at: [{ w: 'db' }], grip: { k: 'dbUnder' },
    cues: ['Palms forward, elbows in', 'Curl up, elbows still', 'Squeeze at the top', 'Lower all the way'] });
  M['hammer curl'] = Object.assign({}, M['barbell curl'], { at: [{ w: 'dbSide', rel: 'fa', ang: 90 }], grip: { k: 'neutral' },
    mus: { primary: ['biceps', 'forearms'] }, cues: ['Thumbs up, elbows in', 'Curl up, elbows still', 'Squeeze at the top', 'Lower all the way'] });
  M['rope pushdown'] = { view: 'side', props: [FLOOR, ['pulley', { x: 196, y: 20 }]],
    a: { ankle: [140, 277], sh: 92, th: 92, tor: -84, ft: 0, ua: 96, fa: -40 }, b: { ankle: [140, 277], sh: 92, th: 92, tor: -84, ft: 0, ua: 96, fa: 86 },
    at: [{ cable: [194, 26] }, { w: 'grip' }], mus: { primary: ['triceps'] }, grip: { k: 'rope' },
    cues: ['Elbows pinned to your sides', 'Push down to straight arms', 'Spread the rope at the bottom', 'Let it up to chest height'] };
  M['overhead cable triceps extension'] = { view: 'side', props: [FLOOR, ['pulley', { x: 40, y: 60 }]], vb: '0 -20 300 310',
    a: { hip: [160, 170], foot: [180, 277], kb: -1, foot2: [112, 277], kb2: -1, ft2: 0, tor: -72, neck: 22, ua: -78, fa: 168 },
    b: { hip: [160, 170], foot: [180, 277], kb: -1, foot2: [112, 277], kb2: -1, ft2: 0, tor: -72, neck: 22, ua: -78, fa: -62 },
    at: [{ cable: [46, 62] }, { w: 'grip' }], mus: { primary: ['triceps'] }, grip: { k: 'rope' },
    cues: ['Face away, split stance, slight lean', 'Elbows up by your ears', 'Straighten forward and up', 'Bend back behind your head'] };
  M['skull crusher'] = { view: 'side', mirror: 1, props: [FLOOR, BENCH],
    a: L({ ua: -80, fa: -86 }), b: L({ ua: -80, fa: 58 }), at: [{ w: 'bar', plate: 14 }],
    mus: { primary: ['triceps'] }, grip: { k: 'ez' },
    cues: ['Arms straight over your face', 'Bend at the elbows only', 'Bar to your forehead', 'Straighten back up'] };

  // ---------- Legs ----------
  M['barbell back squat'] = { view: 'side', props: [FLOOR],
    a: S({ tor: -86, hand: [146, 80], eb: 1 }), b: S({ sh: 118, th: 8, tor: -48, hand: [168, 157], eb: 1 }),
    at: [{ w: 'bar', at: 'S', off: [-6, -7] }], mus: { primary: ['quads', 'glutes'], secondary: ['hams', 'lowerBack'] }, grip: { k: 'over', w: 'wide' },
    tempo: [0.4, 1.6, 0.3, 1.2, 0.4], cues: ['Brace, bar on upper back', 'Sit down and back', 'Thighs about level', 'Drive up through mid-foot'] };
  M['goblet squat'] = { view: 'side', props: [FLOOR],
    a: S({ tor: -88, ua: 95, fa: -75 }), b: S({ sh: 120, th: 5, tor: -66, ua: 118, fa: -52 }),
    at: [{ w: 'dbSide', ang: 90, off: [7, 0] }], mus: { primary: ['quads', 'glutes'], secondary: ['abs'] }, grip: { k: 'goblet' },
    tempo: [0.4, 1.6, 0.3, 1.2, 0.4], cues: ['Dumbbell at your chest', 'Sit down between your knees', 'Chest up at the bottom', 'Stand up tall'] };
  M['leg press'] = { view: 'side',
    props: [['pad', { x0: 104, y0: 216, x1: 48, y1: 150 }], ['rect', { x: 96, y: 210, w: 44, h: 9 }], ['post', { x0: 110, y0: 219, x1: 110, y1: 282 }], FLOOR],
    a: { hip: [110, 200], tor: -130, foot: [204, 146], kb: -1, ft: -118, ua: 100, fa: 20 }, b: { hip: [110, 200], tor: -130, foot: [172, 166], kb: -1, ft: -118, ua: 100, fa: 20 },
    at: [{ plat: true, at: 'A', ang: -28, len: 60, dx: 5, dy: -3 }], mus: { primary: ['quads', 'glutes'], secondary: ['hams'] }, grip: { k: 'feet', w: 'shoulder' },
    cues: ['Feet mid-plate, back flat', 'Lower until knees near chest', 'Keep your hips down', 'Press up, knees soft'] };
  M['bulgarian split squat'] = { view: 'side', props: [FLOOR, ['bench', { x: 40, y: 242, w: 66, legs: [52, 94] }]],
    a: { hip: [152, 178], foot: [200, 277], kb: -1, foot2: [78, 236], kb2: -1, ft2: 190, tor: -88, ua: 91, fa: 90 },
    b: { hip: [140, 228], foot: [200, 277], kb: -1, foot2: [78, 236], kb2: -1, ft2: 190, tor: -78, ua: 96, fa: 92 },
    at: [{ w: 'db' }], mus: { primary: ['quads', 'glutes'], secondary: ['adductors'] }, grip: { k: 'neutral' },
    tempo: [0.4, 1.6, 0.3, 1.2, 0.4], cues: ['Rear foot on the bench', 'Drop your back knee down', 'Front knee over your toes', 'Drive up through the front foot'] };
  M['walking lunge'] = { view: 'side', props: [FLOOR],
    a: { hip: [150, 182], foot: [205, 277], kb: -1, foot2: [92, 272], kb2: -1, ft2: 30, tor: -88, ua: 91, fa: 90 },
    b: { hip: [148, 226], foot: [205, 277], kb: -1, foot2: [92, 272], kb2: -1, ft2: 30, tor: -86, ua: 93, fa: 91 },
    at: [{ w: 'db' }], mus: { primary: ['quads', 'glutes'], secondary: ['adductors'] }, grip: { k: 'neutral' },
    tempo: [0.4, 1.4, 0.3, 1.2, 0.4], cues: ['Long step forward', 'Back knee just above the floor', 'Torso upright', 'Push through the front heel'] };
  M['leg extension'] = { view: 'side',
    props: [FLOOR, ['rect', { x: 96, y: 213, w: 104, h: 9 }], ['pad', { x0: 116, y0: 214, x1: 104, y1: 130 }], ['post', { x0: 140, y0: 222, x1: 140, y1: 282 }]],
    a: { hip: [130, 205], tor: -100, th: -2, sh: 95, ft: 10, ua: 95, fa: 30 }, b: { hip: [130, 205], tor: -100, th: -2, sh: 2, ft: -80, ua: 95, fa: 30 },
    at: [{ padN: -9, seg: ['K', 'A'], t: 0.85 }], mus: { primary: ['quads'] }, grip: { k: 'legpad', v: 'shin' },
    cues: ['Knee lined up with the pivot', 'Straighten your legs', 'Squeeze at the top', 'Lower slowly'] };
  M['lying leg curl'] = { view: 'side', props: [FLOOR, ['bench', { x: 60, y: 207, w: 190, legs: [80, 230] }]],
    a: { hip: [150, 200], tor: 0, th: 180, sh: 180, ft: 90, ua: 100, fa: 60 }, b: { hip: [150, 200], tor: 0, th: 180, sh: 280, ft: 190, ua: 100, fa: 60 },
    at: [{ padN: -9, seg: ['K', 'A'], t: 0.85 }], mus: { primary: ['hams'], secondary: ['calves'] }, grip: { k: 'legpad', v: 'heel' },
    cues: ['Hips pressed into the pad', 'Curl your heels up', 'Squeeze at the top', 'Lower slowly'] };
  M['seated leg curl'] = { view: 'side',
    props: [FLOOR, ['rect', { x: 86, y: 213, w: 96, h: 9 }], ['pad', { x0: 106, y0: 214, x1: 96, y1: 132 }], ['post', { x0: 130, y0: 222, x1: 130, y1: 282 }], ['roller', { x: 166, y: 194 }]],
    a: { hip: [120, 205], tor: -96, th: 0, sh: 5, ft: -80, ua: 95, fa: 30 }, b: { hip: [120, 205], tor: -96, th: 0, sh: 112, ft: 10, ua: 95, fa: 30 },
    at: [{ padN: 9, seg: ['K', 'A'], t: 0.85 }], mus: { primary: ['hams'], secondary: ['calves'] }, grip: { k: 'legpad', v: 'heel' },
    cues: ['Pad on top of your thighs', 'Curl your heels down and back', 'Squeeze', 'Let your legs out slowly'] };
  M['romanian deadlift'] = { view: 'side', props: [FLOOR],
    a: { ankle: [150, 277], sh: 92, th: 88, tor: -88, ft: 0, hand: [160, 168], eb: -1 }, b: { ankle: [150, 277], sh: 97, th: 55, tor: -10, ft: 0, hand: [172, 236], eb: -1 },
    at: [{ w: 'bar' }], mus: { primary: ['hams', 'glutes'], secondary: ['lowerBack'] }, grip: { k: 'over', w: 'shoulder' },
    tempo: [0.4, 1.8, 0.3, 1.2, 0.3], cues: ['Soft knees, bar on your thighs', 'Push your hips back', 'Flat back, bar close', 'Hips forward to stand'] };
  M['dumbbell romanian deadlift'] = Object.assign({}, M['romanian deadlift'], { at: [{ w: 'dbSide', ang: 0 }], grip: { k: 'dbOver' } });
  M['deadlift'] = { view: 'side', props: [FLOOR],
    a: { ankle: [150, 277], sh: 112, th: 15, tor: -22, ft: 0, hand: [163, 258], eb: -1 }, b: S({ hand: [156, 168], eb: -1 }),
    at: [{ w: 'bar' }], mus: { primary: ['hams', 'glutes', 'lowerBack'], secondary: ['quads', 'upperBack', 'forearms'] }, grip: { k: 'over', w: 'shoulder', note: 'Mixed grip only when heavy' },
    tempo: [0.4, 1.2, 0.4, 1.4, 0.4], cues: ['Bar over mid-foot, flat back', 'Push the floor away', 'Stand tall, hips through', 'Lower the same way'] };
  M['hip thrust'] = { view: 'side', props: [FLOOR, ['bench', { x: 40, y: 204, w: 72, legs: [54, 98] }]],
    a: { hip: [167, 246], tor: 215, foot: [232, 277], kb: -1, ft: 0, hand: [167, 230], eb: 1 }, b: { hip: [180, 208], tor: 190, foot: [232, 277], kb: -1, ft: 0, hand: [180, 192], eb: 1 },
    at: [{ w: 'bar', at: 'P', off: [0, -16] }], mus: { primary: ['glutes'], secondary: ['hams', 'quads'] }, grip: { k: 'feet', w: 'hip' },
    tempo: [0.4, 1.0, 0.6, 1.4, 0.2], cues: ['Upper back on the bench', 'Drive your hips up', 'Squeeze, ribs down', 'Lower with control'] };
  M['standing calf raise'] = { view: 'side', props: [FLOOR, ['rect', { x: 156, y: 277, w: 40, h: 6, r: 2 }]],
    a: { hip: [150, 167], tor: -90, th: 90, sh: 90, ft: 0, ua: 80, fa: -40 }, b: { hip: [150, 151], tor: -90, th: 90, sh: 90, ft: 37, ua: 80, fa: -40 },
    at: [{ pad: true, at: 'S', off: [0, -8], r: 9 }], mus: { primary: ['calves'] }, grip: { k: 'feet', w: 'hip', v: 'edge' },
    tempo: [0.5, 0.9, 0.6, 1.4, 0.3], cues: ['Balls of your feet on the edge', 'Rise up on your toes', 'Pause at the top', 'Lower to a deep stretch'] };

  // ---------- Core ----------
  M['plank'] = { view: 'side', props: [FLOOR],
    a: { hip: [140, 246], tor: -8, th: 172, sh: 172, ft: 100, ua: 90, fa: 0 }, b: { hip: [140, 244], tor: -8.5, th: 172.5, sh: 172, ft: 100, ua: 90, fa: 0 },
    mus: { primary: ['abs'], secondary: ['obliques', 'glutes'] }, grip: { k: 'forearms' },
    tempo: [1, 1.5, 1, 1.5, 0], cues: ['Elbows under shoulders', 'Squeeze glutes, brace', 'Straight line, head to heels', 'Breathe, don’t sag'] };
  M['hanging knee raise'] = { noFloor: 1, view: 'side', props: [['bar', { x0: 120, x1: 180, y: 36 }]],
    a: { hip: [150, 194], tor: -90, th: 92, sh: 95, ft: 60, hand: [150, 38], eb: 1 }, b: { hip: [152, 190], tor: -84, th: -12, sh: 95, ft: 30, hand: [150, 38], eb: 1 },
    mus: { primary: ['abs'], secondary: ['obliques'] }, grip: { k: 'over', w: 'shoulder' },
    cues: ['Hang still, no swing', 'Bring your knees up high', 'Curl your hips up', 'Lower slowly'] };
  M['cable crunch'] = { view: 'side', props: [FLOOR, ['pulley', { x: 176, y: 20 }]],
    a: { hip: [120, 220], tor: -80, th: 90, sh: 180, ft: 100, hand: [144, 120], eb: 1 }, b: { hip: [120, 220], tor: -12, th: 90, sh: 180, ft: 100, hand: [208, 196], eb: 1 },
    at: [{ cable: [176, 26] }, { w: 'grip' }], mus: { primary: ['abs'], secondary: ['obliques'] }, grip: { k: 'rope' },
    cues: ['Kneel, rope by your head', 'Curl your ribs to your hips', 'Squeeze your abs', 'Rise up slowly'] };

  // Names shown on the card (library names).
  Object.keys(M).forEach(k => { M[k].name = k.charAt(0).toUpperCase() + k.slice(1); });
  root.HowToMoves = M;
})(typeof window !== 'undefined' ? window : globalThis);
