// How-to grip / setup close-ups: pictures only, the thumb in the theme colour. Labels are 2–3 word chips.
(function (root) {
  'use strict';
  const F = () => root.HowToFigure;
  const WIDTH = { narrow: ['Close grip', 24], shoulder: ['Shoulder width', 38], wide: ['Wider than shoulders', 62], hip: ['Hip width', 22] };
  const CHIPS = {
    over: ['Overhand', 'Thumb around'], under: ['Underhand', 'Thumb around'], neutral: ['Palms facing in', 'Thumb around'],
    dbForward: ['Palms forward', 'Thumb around'], dbUnder: ['Palms up', 'Thumb around'], dbOver: ['Palms down', 'Thumb around'],
    rope: ['Thumbs up', 'Hold the ends'], goblet: ['Cup the top end', 'Elbows in'], flat: ['Hands flat', 'Under shoulders'],
    forearms: ['Forearms flat', 'Elbows under shoulders'], feet: [], legpad: [],
    ez: ['Hands on the angled parts', 'Thumb around'], vhandle: ['Palms facing in', 'Hands side by side'], mixed: ['One palm up, one down', 'Thumbs around'],
    kbHandle: ['Fist round the handle', 'Thumb around'], kbTwo: ['Both hands on the handle', 'Thumbs around'], kbHorns: ['Hands on the horns', 'Bell upside down'], kbRack: ['Handle deep in your palm', 'Wrist straight'],
  };
  function chips(g) {
    const c = (CHIPS[g.k] || []).slice();
    if (g.k === 'feet') { c.push('Feet ' + (WIDTH[g.w || 'hip'][0]).toLowerCase()); c.push(g.v === 'edge' ? 'Heels off the edge' : g.v === 'band' ? 'Band stays tight' : 'Toes slightly out'); }
    else if (g.k === 'legpad') { c.push(g.v === 'heel' ? 'Pad above your heels' : 'Pad above your ankles'); c.push('Knee at the pivot'); }
    else if (g.k === 'flat' && g.w === 'wide') c[1] = 'Wider than shoulders';
    else if (g.w && WIDTH[g.w]) c.push(WIDTH[g.w][0]);
    if (g.note) c.push(g.note);
    return c;
  }

  function draw(svg, g, o) {
    const C = F().colours(o || {}), m = F().mk(svg), el = m.el, line = m.line;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute('viewBox', '0 0 300 210');
    const ink = C.ink, ac = C.ac, W = 4;
    const thumb = (p, q, w) => { line(p, q, w || 12, ac); line(p, q, (w || 12) - 7, C.bg); };
    const finger = (p, q, w) => { line(p, q, w || 11, ink); line(p, q, (w || 11) - 7, C.bg); };
    // Draw with fn, then move what it drew into a group with this transform (rotate or mirror a hand).
    const wrap = (transform, fn) => { const n0 = svg.childNodes.length; fn(); const gg = el('g', { transform: transform }); while (svg.childNodes.length - 1 > n0) gg.appendChild(svg.childNodes[n0]); };
    const plates = (x, y, vert) => vert ? [[x, y - 58], [x, y + 58]].forEach(c => el('rect', { x: c[0] - 26, y: c[1] - 10, width: 52, height: 20, rx: 6, fill: C.eq }))
      : [[x - 92, y], [x + 92, y]].forEach(c => el('rect', { x: c[0] - 10, y: c[1] - 28, width: 20, height: 56, rx: 6, fill: C.eq }));

    // Back of the hand, fingers over the top, thumb under and round onto the fingers (overhand on a bar).
    function backHand(cx, y) {
      [-18, -6, 6, 18].forEach(dx => finger([cx + dx, y + 10], [cx + dx, y - 12]));
      el('rect', { x: cx - 27, y: y + 4, width: 54, height: 40, rx: 14, fill: C.bg, stroke: ink, 'stroke-width': W });
      [-18, -6, 6, 18].forEach(dx => el('circle', { cx: cx + dx, cy: y + 12, r: 2.2, fill: ink }));
      line([cx - 14, y + 44], [cx - 12, y + 74], W, ink); line([cx + 14, y + 44], [cx + 12, y + 74], W, ink);
      thumb([cx - 30, y + 30], [cx - 10, y + 4]);
    }
    // Palm towards you, fingers draped over the top towards you, thumb round the other way across them (underhand).
    function palmHand(cx, y) {
      el('rect', { x: cx - 27, y: y + 6, width: 54, height: 42, rx: 14, fill: C.bg, stroke: ink, 'stroke-width': W });
      line([cx - 14, y + 48], [cx - 12, y + 76], W, ink); line([cx + 14, y + 48], [cx + 12, y + 76], W, ink);
      el('path', { d: 'M' + (cx - 16) + ' ' + (y + 30) + ' Q' + cx + ' ' + (y + 40) + ' ' + (cx + 16) + ' ' + (y + 26), fill: 'none', stroke: ink, 'stroke-width': 2 });
      [-18, -6, 6, 18].forEach(dx => { finger([cx + dx, y - 16], [cx + dx, y + 14]); el('rect', { x: cx + dx - 3, y: y + 8, width: 6, height: 6, rx: 2, fill: ink }); });
      thumb([cx + 32, y + 22], [cx + 2, y + 2]);
    }
    // Fist seen from the thumb side around a handle (neutral or palms down): finger bands, thumb across them.
    function fist(cx, cy, vert) {
      if (vert) {
        el('rect', { x: cx - 24, y: cy - 34, width: 48, height: 68, rx: 18, fill: C.bg, stroke: ink, 'stroke-width': W });
        [-21, -7, 7, 21].forEach(dy => line([cx - 2, cy + dy], [cx + 20, cy + dy], 3, ink));
        line([cx - 24, cy - 14], [cx - 92, cy - 10], W, ink); line([cx - 24, cy + 20], [cx - 92, cy + 24], W, ink);
        el('path', { d: 'M' + (cx - 20) + ' ' + (cy - 30) + ' Q' + (cx + 2) + ' ' + (cy - 18) + ' ' + (cx + 8) + ' ' + (cy + 2), fill: 'none', stroke: ac, 'stroke-width': 12, 'stroke-linecap': 'round' });
        el('path', { d: 'M' + (cx - 20) + ' ' + (cy - 30) + ' Q' + (cx + 2) + ' ' + (cy - 18) + ' ' + (cx + 8) + ' ' + (cy + 2), fill: 'none', stroke: C.bg, 'stroke-width': 5, 'stroke-linecap': 'round' });
      } else {
        el('rect', { x: cx - 34, y: cy - 30, width: 68, height: 48, rx: 18, fill: C.bg, stroke: ink, 'stroke-width': W });
        [-21, -7, 7, 21].forEach(dx => line([cx + dx, cy - 2], [cx + dx, cy + 16], 3, ink));
        line([cx - 8, cy - 30], [cx - 16, cy - 76], W, ink); line([cx + 22, cy - 28], [cx + 16, cy - 76], W, ink);
        el('path', { d: 'M' + (cx - 36) + ' ' + (cy - 14) + ' Q' + (cx - 20) + ' ' + (cy + 6) + ' ' + (cx + 4) + ' ' + (cy + 12), fill: 'none', stroke: ac, 'stroke-width': 12, 'stroke-linecap': 'round' });
        el('path', { d: 'M' + (cx - 36) + ' ' + (cy - 14) + ' Q' + (cx - 20) + ' ' + (cy + 6) + ' ' + (cx + 4) + ' ' + (cy + 12), fill: 'none', stroke: C.bg, 'stroke-width': 5, 'stroke-linecap': 'round' });
      }
    }
    // Where the hands go on the bar, against the shoulders (ghost upper body).
    function widthStrip(y, half) {
      const cx = 150;
      el('circle', { cx: cx, cy: y - 42, r: 10, fill: 'none', stroke: C.ghost, 'stroke-width': W });
      line([cx - 38, y - 26], [cx + 38, y - 26], W, C.ghost);
      [-38, 38].forEach(dx => line([cx + dx, y - 26], [cx + dx, y + 8], 1.5, C.eq, 1, '3 4'));
      line([40, y], [260, y], 6, C.eq);
      [-half, half].forEach(dx => { el('rect', { x: cx + dx - 9, y: y - 9, width: 18, height: 18, rx: 6, fill: C.bg, stroke: ink, 'stroke-width': 3 }); el('circle', { cx: cx + dx + (dx < 0 ? 7 : -7), cy: y + 5, r: 3.5, fill: ac }); });
    }

    const k = g.k;
    // Kettlebell: bell, handle, and the hands on it.
    function bell(cx, cy, up) {
      if (up) { el('circle', { cx: cx, cy: cy - 30, r: 34, fill: C.eq }); el('path', { d: 'M' + (cx - 30) + ' ' + (cy + 4) + ' Q' + cx + ' ' + (cy + 56) + ' ' + (cx + 30) + ' ' + (cy + 4), fill: 'none', stroke: C.eq, 'stroke-width': 9 }); }
      else { el('path', { d: 'M' + (cx - 30) + ' ' + (cy + 8) + ' Q' + cx + ' ' + (cy - 44) + ' ' + (cx + 30) + ' ' + (cy + 8), fill: 'none', stroke: C.eq, 'stroke-width': 9 }); el('circle', { cx: cx, cy: cy + 44, r: 36, fill: C.eq }); }
    }
    if (k === 'kbHandle' || k === 'kbTwo') {
      bell(150, 110, false);
      if (k === 'kbHandle') fist(150, 78, false); else { fist(122, 84, false); fist(178, 84, false); }
      return chips(g);
    }
    if (k === 'kbHorns') {
      bell(150, 120, true);
      [-1, 1].forEach(s2 => { el('rect', { x: 150 + s2 * 36 - 18, y: 104, width: 36, height: 48, rx: 14, fill: C.bg, stroke: ink, 'stroke-width': W }); thumb([150 + s2 * 20, 112], [150 + s2 * 30, 136], 11); line([150 + s2 * 38, 152], [150 + s2 * 46, 196], W, ink); });
      return chips(g);
    }
    if (k === 'kbRack') {
      line([96, 190], [150, 110], 6, ink); line([150, 110], [150, 38], 6, ink);
      el('circle', { cx: 122, cy: 96, r: 30, fill: C.eq });
      el('path', { d: 'M136 72 Q150 58 166 74', fill: 'none', stroke: C.eq, 'stroke-width': 8 });
      el('rect', { x: 136, y: 62, width: 30, height: 40, rx: 12, fill: C.bg, stroke: ink, 'stroke-width': W });
      thumb([140, 68], [158, 82], 10);
      line([150, 104], [150, 150], 1.5, C.eq, 1, '3 4');
      return chips(g);
    }
    if (k === 'ez') {
      // EZ bar: the hands sit on the angled bends, palms turned partly up, which is easier on the wrists.
      el('path', { d: 'M16 78 L78 78 L102 34 L126 78 L174 78 L198 34 L222 78 L284 78', fill: 'none', stroke: C.eq, 'stroke-width': 12, 'stroke-linejoin': 'round' });
      [[90, 56, -61], [210, 56, 61]].forEach(([x, y, a]) => wrap('rotate(' + a + ' ' + x + ' ' + y + ')', () => {
        el('rect', { x: x - 17, y: y - 4, width: 34, height: 34, rx: 12, fill: C.bg, stroke: ink, 'stroke-width': W });
        [-10, -3, 4, 11].forEach(dx => el('circle', { cx: x + dx, cy: y + 4, r: 2, fill: ink }));
        const s2 = a < 0 ? 1 : -1; thumb([x - s2 * 22, y + 22], [x - s2 * 6, y + 2], 11);
      }));
      widthStrip(188, WIDTH.narrow[1] + 14);
      return chips(g);
    }
    if (k === 'vhandle') {
      // V-handle: two handles close together, palms facing each other.
      el('rect', { x: 140, y: 10, width: 20, height: 18, rx: 4, fill: C.eq });
      el('path', { d: 'M150 28 L112 80 L112 170 M150 28 L188 80 L188 170', fill: 'none', stroke: C.eq, 'stroke-width': 10, 'stroke-linejoin': 'round' });
      fist(112, 128, true); wrap('translate(300 0) scale(-1 1)', () => fist(112, 128, true));
      return chips(g);
    }
    if (k === 'mixed') {
      line([30, 52], [270, 52], 14, C.eq); plates(150, 52, false);
      backHand(112, 52); palmHand(188, 52);
      widthStrip(188, WIDTH.shoulder[1]);
      return chips(g);
    }
    if (k === 'over' || k === 'under') {
      line([30, 52], [190, 52], 14, C.eq);
      (k === 'over' ? backHand : palmHand)(110, 52);
      widthStrip(188, (WIDTH[g.w || 'shoulder'] || WIDTH.shoulder)[1]);
      // Side cross-section: which way the fingers and thumb wrap.
      const c = [248, 52];
      el('circle', { cx: c[0], cy: c[1], r: 10, fill: C.eq });
      const arc = (R, a0, a1, col, w) => { const p = a => [c[0] + R * Math.cos(a * Math.PI / 180), c[1] + R * Math.sin(a * Math.PI / 180)], s = p(a0), e = p(a1); el('path', { d: 'M' + s[0] + ' ' + s[1] + 'A' + R + ' ' + R + ' 0 ' + (Math.abs(a1 - a0) > 180 ? 1 : 0) + ' 1 ' + e[0] + ' ' + e[1], fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round' }); };
      arc(18, 170, 400, ink, 5); arc(18, 95, 150, ac, 6); line([c[0] - 16, c[1] + 10], [c[0] - 36, c[1] + 40], W, ink);
    } else if (k === 'neutral') {
      line([150, 14], [150, 190], 10, C.eq); plates(150, 102, true); fist(150, 102, true);
    } else if (k === 'dbOver') {
      line([46, 96], [254, 96], 10, C.eq); plates(150, 96, false); fist(150, 96, false);
    } else if (k === 'dbForward' || k === 'dbUnder') {
      line([46, 80], [254, 80], 10, C.eq); plates(150, 80, false); palmHand(150, 80);
    } else if (k === 'rope') {
      el('rect', { x: 140, y: 14, width: 20, height: 16, rx: 4, fill: C.eq });
      [[-1, 96], [1, 204]].forEach(([s, x]) => {
        el('path', { d: 'M' + (150 + s * 4) + ' 30 Q' + (150 + s * 30) + ' 70 ' + x + ' 110', fill: 'none', stroke: C.eq, 'stroke-width': 8, 'stroke-linecap': 'round' });
        el('circle', { cx: x, cy: 178, r: 9, fill: C.eq });
        el('rect', { x: x - 22, y: 108, width: 44, height: 60, rx: 16, fill: C.bg, stroke: ink, 'stroke-width': W });
        [-15, -5, 5, 15].forEach(dy => line([x - s * 4, 142 + dy], [x + s * 18, 142 + dy], 3, ink));
        thumb([x - s * 16, 112], [x + s * 2, 124], 12);
      });
    } else if (k === 'goblet') {
      line([150, 50], [150, 170], 10, C.eq);
      el('rect', { x: 110, y: 34, width: 80, height: 22, rx: 7, fill: C.eq }); el('rect', { x: 118, y: 166, width: 64, height: 18, rx: 6, fill: C.eq });
      [-1, 1].forEach(s => {
        el('rect', { x: 150 + s * 30 - 22, y: 58, width: 44, height: 34, rx: 14, fill: C.bg, stroke: ink, 'stroke-width': W, transform: 'rotate(' + (s * 18) + ' ' + (150 + s * 30) + ' 75)' });
        line([150 + s * 40, 90], [150 + s * 52, 140], W, ink);
        thumb([150 + s * 24, 90], [150 + s * 6, 70], 11);
      });
    } else if (k === 'flat' || k === 'forearms') {
      el('circle', { cx: 150, cy: 30, r: 11, fill: 'none', stroke: C.ghost, 'stroke-width': W });
      line([108, 52], [192, 52], W, C.ghost);
      [-1, 1].forEach(s => {
        const x = 150 + s * (k === 'flat' ? (g.w === 'wide' ? 72 : 48) : 42);
        line([150 + s * 42, 52], [150 + s * 42, 190], 1.5, C.eq, 1, '3 4');
        if (k === 'flat') {
          el('rect', { x: x - 20, y: 120, width: 40, height: 40, rx: 12, fill: C.bg, stroke: ink, 'stroke-width': W });
          [-14, -5, 4, 13].forEach(dx => finger([x + dx * s * -1, 122], [x + dx * s * -1, 96], 10));
          thumb([x - s * 18, 140], [x - s * 32, 124], 11);
        } else {
          el('rect', { x: x - 14, y: 96, width: 28, height: 96, rx: 14, fill: C.bg, stroke: ink, 'stroke-width': W });
          el('circle', { cx: x, cy: 178, r: 5, fill: ac });
          el('rect', { x: x - 15, y: 70, width: 30, height: 30, rx: 12, fill: C.bg, stroke: ink, 'stroke-width': W });
        }
      });
    } else if (k === 'feet') {
      const half = (WIDTH[g.w || 'hip'] || WIDTH.hip)[1];
      if (g.v === 'edge') { el('rect', { x: 40, y: 104, width: 220, height: 70, rx: 6, fill: C.pad }); }
      el('circle', { cx: 150, cy: 24, r: 10, fill: 'none', stroke: C.ghost, 'stroke-width': W });
      line([150 - half, 46], [150 + half, 46], W, C.ghost);
      [-1, 1].forEach(s => {
        const x = 150 + s * half, ang = g.v === 'edge' ? 0 : s * 10;
        line([x, 46], [x, 190], 1.5, C.eq, 1, '3 4');
        const gg = el('g', { transform: 'rotate(' + ang + ' ' + x + ' 130)' });
        el('rect', { x: x - 15, y: 80, width: 30, height: 96, rx: 15, fill: C.bg, stroke: ink, 'stroke-width': W }, gg);
        el('circle', { cx: x, cy: 92, r: 5, fill: ac }, gg);
      });
      if (g.v === 'band') line([150 - half, 160], [150 + half, 160], 5, ac, 0.6);
    } else if (k === 'legpad') {
      const heel = g.v === 'heel';
      el('circle', { cx: 92, cy: 60, r: 7, fill: ac });
      line([92, 60], [120, 168], 6, ink); line([120, 168], [150, 172], 6, ink);
      line([40, 50], [92, 60], 6, ink);
      const t = 0.82, p = [92 + (120 - 92) * t, 60 + (168 - 60) * t];
      el('circle', { cx: p[0] + (heel ? -14 : 14), cy: p[1] - (heel ? -3 : 3), r: 12, fill: C.pad });
      line([92, 60], [p[0] + (heel ? -14 : 14), p[1] - (heel ? -3 : 3)], 1.5, C.eq, 1, '3 4');
    }
    return chips(g);
  }
  root.HowToGrip = { draw, chips };
})(typeof window !== 'undefined' ? window : globalThis);
