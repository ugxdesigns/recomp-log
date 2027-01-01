// How-to figure: a faceless line figure (clean movement) with the worked muscles shaded in the theme colour.
// Poses are joint angles, so limbs keep their length while moving. Side view faces right; angles in degrees,
// 0 = forward (right), 90 = down, 180 = back, 270 / -90 = up. No images or video: everything is drawn here.
(function (root) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const LEN = { tor: 80, head: 25, ua: 44, fa: 40, th: 56, sh: 54, ft: 20 };
  const FLEN = { tor: 78, sw: 26, hw: 12, ua: 40, fa: 36, th: 52, sh: 52 };
  const rad = d => d * Math.PI / 180;
  const dir = d => [Math.cos(rad(d)), Math.sin(rad(d))];
  const add = (p, d, l) => [p[0] + d[0] * l, p[1] + d[1] * l];
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

  // Two-bone IK: the middle joint for a limb from p to target q. s = 1 bends clockwise on screen, -1 the other way.
  function ik(p, q, L1, L2, s) {
    const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.max(Math.abs(L1 - L2) + 0.5, Math.min(Math.hypot(dx, dy), L1 + L2 - 0.5));
    const th = Math.atan2(dy, dx), a = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
    const m = [p[0] + L1 * Math.cos(th + s * a), p[1] + L1 * Math.sin(th + s * a)];
    const h = Math.atan2(q[1] - m[1], q[0] - m[0]);
    return [m, [m[0] + L2 * Math.cos(h), m[1] + L2 * Math.sin(h)]];
  }
  function mixPose(a, b, t) {
    const o = {};
    Object.keys(a).forEach(k => {
      const v = a[k], w = b[k] == null ? v : b[k];
      o[k] = Array.isArray(v) ? [lerp(v[0], w[0], t), lerp(v[1], w[1], t)] : typeof v === 'number' ? lerp(v, w, t) : v;
    });
    return o;
  }

  // Side view joints from a pose. root 'hip' (default) places the hip; root 'ankle' keeps the foot planted.
  // Targets (hand, hand2, foot, foot2) use IK; otherwise angles. eb / eb2 / kb / kb2 pick the bend side.
  function sideJoints(p) {
    const j = {};
    if (p.ankle) { j.A = p.ankle; j.K = add(j.A, dir(p.sh), -LEN.sh); j.P = add(j.K, dir(p.th), -LEN.th); }
    else if (p.foot) { j.P = p.hip; const r = ik(j.P, p.foot, LEN.th, LEN.sh, p.kb || -1); j.K = r[0]; j.A = r[1]; }
    else { j.P = p.hip; j.K = add(j.P, dir(p.th), LEN.th); j.A = add(j.K, dir(p.sh), LEN.sh); }
    j.T = add(j.A, dir(p.ft == null ? 0 : p.ft), LEN.ft);
    j.S = add(j.P, dir(p.tor), LEN.tor);
    j.Hd = add(j.S, dir(p.tor + (p.neck || 0)), LEN.head);
    const ual = p.uaLen || LEN.ua;   // shorter when the upper arm points out of the picture (pressing from the side)
    if (p.hand && p.faVert) { j.H = p.hand; j.E = [p.hand[0], p.hand[1] + LEN.fa]; }   // forearm straight under the hand (pulldowns)
    else if (p.hand) { const r = ik(j.S, p.hand, ual, LEN.fa, p.eb || 1); j.E = r[0]; j.H = r[1]; }
    else { j.E = add(j.S, dir(p.ua), ual); j.H = add(j.E, dir(p.fa), LEN.fa); }
    if (p.foot2) { const r = ik(j.P, p.foot2, LEN.th, LEN.sh, p.kb2 || -1); j.K2 = r[0]; j.A2 = r[1]; j.T2 = add(j.A2, dir(p.ft2 == null ? 0 : p.ft2), LEN.ft); }
    else if (p.th2 != null) { j.K2 = add(j.P, dir(p.th2), LEN.th); j.A2 = add(j.K2, dir(p.sh2), LEN.sh); j.T2 = add(j.A2, dir(p.ft2 == null ? 0 : p.ft2), LEN.ft); }
    if (p.hand2) { const r = ik(j.S, p.hand2, LEN.ua, LEN.fa, p.eb2 || 1); j.E2 = r[0]; j.H2 = r[1]; }
    else if (p.ua2 != null) { j.E2 = add(j.S, dir(p.ua2), LEN.ua); j.H2 = add(j.E2, dir(p.fa2), LEN.fa); }
    j.fa = Math.atan2(j.H[1] - j.E[1], j.H[0] - j.E[0]) * 180 / Math.PI;
    return j;
  }
  // Front view: arms and legs on both sides; torso upright unless p.tor says otherwise.
  function frontJoints(p) {
    const j = {}, P = p.hip, tor = p.tor == null ? -90 : p.tor;
    const N = add(P, dir(tor), FLEN.tor);
    j.P = P; j.N = N; j.Hd = add(N, dir(tor), 24);
    j.SL = [N[0] - FLEN.sw, N[1]]; j.SR = [N[0] + FLEN.sw, N[1]];
    j.PL = [P[0] - FLEN.hw, P[1]]; j.PR = [P[0] + FLEN.hw, P[1]];
    j.EL = add(j.SL, dir(p.uaL), FLEN.ua); j.HL = add(j.EL, dir(p.faL), FLEN.fa);
    const uaR = p.uaR != null ? p.uaR : 180 - p.uaL, faR = p.faR != null ? p.faR : 180 - p.faL;
    j.ER = add(j.SR, dir(uaR), FLEN.ua); j.HR = add(j.ER, dir(faR), FLEN.fa);
    const thL = p.thL == null ? 92 : p.thL, shL = p.shL == null ? 91 : p.shL;
    const thR = p.thR != null ? p.thR : 180 - thL, shR = p.shR != null ? p.shR : 180 - shL;
    const tl = p.thLen || FLEN.th;
    j.KL = add(j.PL, dir(thL), tl); j.AL = add(j.KL, dir(shL), FLEN.sh);
    j.KR = add(j.PR, dir(thR), tl); j.AR = add(j.KR, dir(shR), FLEN.sh);
    return j;
  }

  function colours(o) {
    const dark = !!o.dark;
    return {
      ac: o.accent || (dark ? '#7ea4ff' : '#1f56c3'),
      ink: dark ? '#e8e8e8' : '#2b2f36', ghost: dark ? '#3b3b3b' : '#dcdcdc',
      eq: dark ? '#767676' : '#9d9d9d', pad: dark ? '#4a4a4a' : '#cfcfcf', bg: o.bg || (dark ? '#1f1f1f' : '#ffffff'),
    };
  }
  function mk(svg) {
    const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; };
    const line = (p, q, w, c, o, dash) => el('line', Object.assign({ x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, o != null && o !== 1 ? { opacity: o } : {}, dash ? { 'stroke-dasharray': dash } : {}));
    return { el, line };
  }

  // ---- Muscles: soft capsules along a limb, on its front or back side ----
  // Offsets use the segment's normal; for each segment the sign that means "front of the body part" is fixed
  // (torso: +, upper arm: - for biceps, thigh: - for quads, shin: + for calves).
  function along(p, q, t0, t1, off) {
    const d = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(d[0], d[1]) || 1, n = [-d[1] / L, d[0] / L];
    const a = [p[0] + d[0] * t0 + n[0] * off, p[1] + d[1] * t0 + n[1] * off], b = [p[0] + d[0] * t1 + n[0] * off, p[1] + d[1] * t1 + n[1] * off];
    return [a, b];
  }
  const SIDE_M = {
    chest: j => ['seg', j.P, j.S, 0.64, 0.93, 9, 15],
    abs: j => ['seg', j.P, j.S, 0.12, 0.6, 8, 12],
    obliques: j => ['seg', j.P, j.S, 0.15, 0.55, 2, 12],
    lats: j => ['seg', j.P, j.S, 0.34, 0.86, -8, 15],
    upperBack: j => ['seg', j.P, j.S, 0.74, 0.99, -7, 13],
    lowerBack: j => ['seg', j.P, j.S, 0.04, 0.38, -6, 11],
    traps: j => ['seg', j.S, j.Hd, 0.0, 0.42, -4, 10],
    frontDelt: j => ['dot', along(j.S, j.E, 0.08, 0.08, -4)[0], 8],
    sideDelt: j => ['dot', along(j.S, j.E, 0.1, 0.1, 0)[0], 9],
    rearDelt: j => ['dot', along(j.S, j.E, 0.08, 0.08, 4)[0], 8],
    biceps: j => ['seg', j.S, j.E, 0.2, 0.85, -3, 10],
    triceps: j => ['seg', j.S, j.E, 0.15, 0.85, 3, 10],
    forearms: j => ['seg', j.E, j.H, 0.1, 0.65, 0, 8],
    glutes: j => ['dot', along(j.P, j.K, 0.08, 0.08, 7)[0], 11],
    quads: j => ['seg', j.P, j.K, 0.12, 0.88, -4, 14],
    hams: j => ['seg', j.P, j.K, 0.15, 0.88, 4, 12],
    adductors: j => ['seg', j.P, j.K, 0.1, 0.6, 0, 10],
    calves: j => ['seg', j.K, j.A, 0.08, 0.55, 4, 11],
  };
  const FRONT_M = {
    sideDelt: j => [['dot', j.SL, 9], ['dot', j.SR, 9]],
    frontDelt: j => [['dot', j.SL, 8], ['dot', j.SR, 8]],
    traps: j => [['seg', [j.N[0] - 4, j.N[1] - 2], [j.SL[0] + 8, j.SL[1]], 0, 1, 0, 8], ['seg', [j.N[0] + 4, j.N[1] - 2], [j.SR[0] - 8, j.SR[1]], 0, 1, 0, 8]],
    chest: j => [['seg', [j.N[0] - 4, j.N[1] + 14], [j.SL[0] + 6, j.SL[1] + 12], 0, 1, 0, 14], ['seg', [j.N[0] + 4, j.N[1] + 14], [j.SR[0] - 6, j.SR[1] + 12], 0, 1, 0, 14]],
    lats: j => [['seg', [j.SL[0] + 4, j.SL[1] + 14], [j.P[0] - 10, j.P[1] - 24], 0, 1, 0, 11], ['seg', [j.SR[0] - 4, j.SR[1] + 14], [j.P[0] + 10, j.P[1] - 24], 0, 1, 0, 11]],
    abs: j => [['seg', [j.N[0], j.N[1] + 30], [j.P[0], j.P[1] - 8], 0, 1, 0, 14]],
    biceps: j => [['seg', j.SL, j.EL, 0.2, 0.85, 0, 9], ['seg', j.SR, j.ER, 0.2, 0.85, 0, 9]],
    triceps: j => [['seg', j.SL, j.EL, 0.2, 0.85, 0, 9], ['seg', j.SR, j.ER, 0.2, 0.85, 0, 9]],
    forearms: j => [['seg', j.EL, j.HL, 0.1, 0.6, 0, 7], ['seg', j.ER, j.HR, 0.1, 0.6, 0, 7]],
    quads: j => [['seg', j.PL, j.KL, 0.15, 0.88, 0, 12], ['seg', j.PR, j.KR, 0.15, 0.88, 0, 12]],
    glutes: j => [['dot', j.PL, 10], ['dot', j.PR, 10]],
    calves: j => [['seg', j.KL, j.AL, 0.1, 0.55, 0, 9], ['seg', j.KR, j.AR, 0.1, 0.55, 0, 9]],
  };
  function drawMuscles(g, j, m, front, C) {
    const map = front ? FRONT_M : SIDE_M;
    [['primary', 0.34], ['secondary', 0.16]].forEach(([k, op]) => (m[k] || []).forEach(name => {
      const f = map[name]; if (!f) return;
      const list = front ? f(j) : [f(j)];
      list.forEach(s => {
        if (s[0] === 'dot') g.el('circle', { cx: s[1][0], cy: s[1][1], r: s[2], fill: C.ac, opacity: op });
        else { const ab = along(s[1], s[2], s[3], s[4], s[5]); g.line(ab[0], ab[1], s[6], C.ac, op); }
      });
    }));
  }

  // ---- Equipment and props ----
  function weight(g, at, kind, C, o) {
    o = o || {};
    if (kind === 'bar') { g.el('circle', { cx: at[0], cy: at[1], r: o.plate || 22, fill: 'none', stroke: C.eq, 'stroke-width': 3 }); g.el('circle', { cx: at[0], cy: at[1], r: 4, fill: C.eq }); }
    else if (kind === 'barLight') { g.el('circle', { cx: at[0], cy: at[1], r: o.plate || 14, fill: 'none', stroke: C.eq, 'stroke-width': 3 }); g.el('circle', { cx: at[0], cy: at[1], r: 3.5, fill: C.eq }); }
    else if (kind === 'db') { g.el('circle', { cx: at[0], cy: at[1], r: 9, fill: 'none', stroke: C.eq, 'stroke-width': 3 }); g.el('circle', { cx: at[0], cy: at[1], r: 3, fill: C.eq }); }
    else if (kind === 'dbSide') { const a = rad(o.ang || 0), c = Math.cos(a), s = Math.sin(a); g.line([at[0] - c * 11, at[1] - s * 11], [at[0] + c * 11, at[1] + s * 11], 4, C.eq); [-1, 1].forEach(k => g.line([at[0] + k * c * 12 - s * 7, at[1] + k * s * 12 + c * 7], [at[0] + k * c * 12 + s * 7, at[1] + k * s * 12 - c * 7], 7, C.eq)); }
    else if (kind === 'handle') { g.line([at[0] - 8, at[1]], [at[0] + 8, at[1]], 4, C.eq); }
    else if (kind === 'grip') { g.el('circle', { cx: at[0], cy: at[1], r: 4, fill: 'none', stroke: C.eq, 'stroke-width': 2.5 }); }
  }
  const PROPS = {
    floor: (g, C, a) => g.line([a.x0 || 60, 283], [a.x1 || 240, 283], 4, C.eq),
    bench: (g, C, a) => { g.el('rect', { x: a.x, y: a.y, width: a.w, height: 9, rx: 4, fill: C.pad }); (a.legs || [a.x + 10, a.x + a.w - 10]).forEach(x => g.line([x, a.y + 9], [x, 282], 4, C.eq)); },
    incline: (g, C, a) => { g.el('rect', { x: a.x, y: a.y, width: a.w, height: 9, rx: 4, fill: C.pad, transform: 'rotate(' + a.ang + ' ' + a.x + ' ' + a.y + ')' }); g.el('rect', { x: a.sx, y: a.sy, width: a.sw, height: 9, rx: 4, fill: C.pad }); g.line([a.sx + a.sw / 2, a.sy + 9], [a.sx + a.sw / 2, 282], 4, C.eq); g.line([a.sx - 10, 283], [a.sx + a.sw + 40, 283], 4, C.eq); },
    rect: (g, C, a) => g.el('rect', { x: a.x, y: a.y, width: a.w, height: a.h, rx: a.r == null ? 4 : a.r, fill: C.pad, transform: a.ang ? 'rotate(' + a.ang + ' ' + (a.cx == null ? a.x : a.cx) + ' ' + (a.cy == null ? a.y : a.cy) + ')' : '' }),
    post: (g, C, a) => g.line([a.x0, a.y0], [a.x1, a.y1], a.w || 4, C.eq),
    pad: (g, C, a) => g.line([a.x0, a.y0], [a.x1, a.y1], a.w || 9, C.pad),
    roller: (g, C, a) => g.el('circle', { cx: a.x, cy: a.y, r: a.r || 8, fill: C.pad }),
    pulley: (g, C, a) => g.el('circle', { cx: a.x, cy: a.y, r: 6, fill: 'none', stroke: C.eq, 'stroke-width': 2.5 }),
    bar: (g, C, a) => { g.line([a.x0, a.y], [a.x1, a.y], 5, C.eq); },
  };
  // Cable from a pulley to a joint (set per exercise).
  function cable(g, from, to, C) { g.line(from, to, 1.5, C.eq); }
  function drawAttached(g, at, C, pts, j) {
    (at || []).forEach(a => {
      if (a.cable) { const to = pts(a.to || 'H', j); cable(g, a.cable, to, C); }
      if (a.w) { const p = pts(a.at || 'H', j), off = a.off || [0, 0]; weight(g, [p[0] + off[0], p[1] + off[1]], a.w, C, a.rel ? Object.assign({}, a, { ang: j[a.rel] + (a.ang || 0) }) : a); }
      if (a.padN) { const p0 = j[a.seg[0]], p1 = j[a.seg[1]], ab = along(p0, p1, a.t, a.t, a.padN); g.el('circle', { cx: ab[0][0], cy: ab[0][1], r: a.r || 8, fill: C.pad }); }
      if (a.pad) { const p = pts(a.at, j), off = a.off || [0, 0]; g.el('circle', { cx: p[0] + off[0], cy: p[1] + off[1], r: a.r || 8, fill: C.pad }); }
      if (a.plat) { const p = pts(a.at, j), ang = a.ang || 0, L = a.len || 50, d = dir(ang + 90); g.line([p[0] - d[0] * L / 2 + (a.dx || 0), p[1] - d[1] * L / 2 + (a.dy || 0)], [p[0] + d[0] * L / 2 + (a.dx || 0), p[1] + d[1] * L / 2 + (a.dy || 0)], 7, C.eq); }
    });
  }
  const pick = (name, j) => j[name] || j.H;

  // ---- The figure ----
  function drawSide(g, j, C, ghost, m) {
    const c = ghost ? C.ghost : C.ink, w = 4;
    if (!ghost && m) drawMuscles(g, j, m, false, C);
    if (j.K2) { g.line(j.P, j.K2, w, c, ghost ? 1 : 0.45); g.line(j.K2, j.A2, w, c, ghost ? 1 : 0.45); g.line(j.A2, j.T2, w, c, ghost ? 1 : 0.45); }
    if (j.E2) { g.line(j.S, j.E2, w, c, ghost ? 1 : 0.45); g.line(j.E2, j.H2, w, c, ghost ? 1 : 0.45); }
    g.line(j.P, j.K, w, c); g.line(j.K, j.A, w, c); g.line(j.A, j.T, w, c);
    g.line(j.P, j.S, w, c); g.line(j.S, j.E, w, c); g.line(j.E, j.H, w, c);
    g.el('circle', { cx: j.Hd[0], cy: j.Hd[1], r: 12, fill: C.bg, stroke: c, 'stroke-width': w });
    if (!ghost) [j.P, j.K, j.S, j.E, j.H, j.A].forEach(p => g.el('circle', { cx: p[0], cy: p[1], r: 4.5, fill: C.ac }));
  }
  function drawFront(g, j, C, ghost, m) {
    const c = ghost ? C.ghost : C.ink, w = 4;
    if (!ghost && m) drawMuscles(g, j, m, true, C);
    if (!ghost) {
      g.line(j.SL, j.SR, w, c); g.line(j.N, j.P, w, c); g.line(j.PL, j.PR, w, c);
      g.line(j.PL, j.KL, w, c); g.line(j.KL, j.AL, w, c); g.line(j.PR, j.KR, w, c); g.line(j.KR, j.AR, w, c);
      g.line(j.AL, [j.AL[0] - 12, j.AL[1] + 3], w, c); g.line(j.AR, [j.AR[0] + 12, j.AR[1] + 3], w, c);
      g.el('circle', { cx: j.Hd[0], cy: j.Hd[1], r: 13, fill: C.bg, stroke: c, 'stroke-width': w });
    }
    g.line(j.SL, j.EL, w, c); g.line(j.EL, j.HL, w, c); g.line(j.SR, j.ER, w, c); g.line(j.ER, j.HR, w, c);
    if (!ghost) [j.SL, j.SR, j.EL, j.ER, j.HL, j.HR, j.KL, j.KR, j.PL, j.PR].forEach(p => g.el('circle', { cx: p[0], cy: p[1], r: 4.5, fill: C.ac }));
  }

  // t: 0 = start, 1 = end of the rep. o: { accent, dark, ghosts }
  function render(svg, mv, t, o) {
    o = o || {};
    // Crop to the movement (both end positions, props) once per move, so lying moves don't float in empty space.
    if (!mv._fit && !o._fitting && svg.getBBox && svg.isConnected) {
      render(svg, mv, 0, Object.assign({}, o, { ghosts: true, _fitting: true }));
      try { const b = svg.getBBox(); if (!(b.height > 0)) throw 0; const h = Math.max(170, b.height + 28), cy = b.y + b.height / 2; mv._fit = '0 ' + Math.round(cy - h / 2) + ' 300 ' + Math.round(h); } catch (e) { mv._fit = mv.vb || '0 0 300 290'; }
    }
    const C = colours(o), g = mk(svg);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute('viewBox', (!o._fitting && mv._fit) || mv.vb || '0 0 300 290');
    const front = mv.view === 'front', J = front ? frontJoints : sideJoints;
    const P = mixPose(mv.a, mv.b, t), j = J(P), j0 = J(mv.a), j1 = J(mv.b);
    (mv.props || []).forEach(p => PROPS[p[0]] && PROPS[p[0]](g, C, p[1] || {}));
    if (o.ghosts !== false) {
      [j0, j1].forEach(q => { drawAttached(g, mv.at, Object.assign({}, C, { eq: C.ghost, pad: C.ghost }), pick, q); (front ? drawFront : drawSide)(g, q, C, true); });
    }
    drawAttached(g, (mv.at || []).filter(a => a.cable), C, pick, j);
    (front ? drawFront : drawSide)(g, j, C, false, mv.mus);
    drawAttached(g, (mv.at || []).filter(a => !a.cable), C, pick, j);
  }

  // Tempo: hold at the start, move, hold at the end, return, hold. Seconds.
  const TEMPO = [0.4, 1.0, 0.4, 1.6, 0.2];
  function phaseAt(mv, s) {
    const tp = mv.tempo || TEMPO, T = tp.reduce((a, b) => a + b, 0), x = s % T, c = mv.cues || [];
    let acc = 0;
    if (x < (acc += tp[0])) return [0, c[0] || ''];
    if (x < acc + tp[1]) return [ease((x - acc) / tp[1]), c[1] || '']; acc += tp[1];
    if (x < (acc += tp[2])) return [1, c[2] || c[1] || ''];
    if (x < acc + tp[3]) return [1 - ease((x - acc) / tp[3]), c[3] || '']; acc += tp[3];
    return [0, c[0] || ''];
  }
  // Plays a move in an <svg>; returns stop(). onCue(text) when the cue changes.
  function play(svg, mv, o, onCue) {
    const reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, last = null; const t0 = performance.now();
    if (reduce) { render(svg, mv, 1, o); if (onCue) onCue(mv.cues && mv.cues[1] || ''); return () => {}; }
    const f = now => { const r = phaseAt(mv, (now - t0) / 1000); render(svg, mv, r[0], o); if (onCue && r[1] !== last) { last = r[1]; onCue(r[1]); } raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }

  const MUSCLE_NAMES = { chest: 'Chest', abs: 'Abs', obliques: 'Obliques', lats: 'Lats', upperBack: 'Upper back', lowerBack: 'Lower back', traps: 'Traps',
    frontDelt: 'Front shoulders', sideDelt: 'Side shoulders', rearDelt: 'Rear shoulders', biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms',
    glutes: 'Glutes', quads: 'Quads', hams: 'Hamstrings', adductors: 'Inner thighs', calves: 'Calves' };
  root.HowToFigure = { MUSCLE_NAMES, render, play, phaseAt, sideJoints, frontJoints, colours, mk };
})(typeof window !== 'undefined' ? window : globalThis);
