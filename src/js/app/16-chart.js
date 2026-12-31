// ---------- chart ----------
function fmtTick(v, step) { return step < 1 ? v.toFixed(step < 0.5 ? 2 : 1) : String(Math.round(v * 100) / 100); }
// Columns, one per week: rounded tops on a zero baseline, a dashed goal line, a tooltip per column.
function barChart(host, cfg) {
  host.innerHTML = '';
  const W = Math.max(280, Math.floor(host.clientWidth || 600)), H = cfg.height || 170;
  const m = { l: 26, r: 8, t: 16, b: 24 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b, n = cfg.bars.length;
  const vals = cfg.bars.map(b => b.value || 0);
  const top = Math.max(1, cfg.goal || 0, Math.max.apply(null, vals));
  const step = top <= 7 ? (top <= 5 ? 1 : 2) : niceStep(top / 4);
  const hi = Math.ceil(top / step) * step;
  const Y = v => m.t + ih - v / hi * ih;
  const slot = iw / n, bw = Math.max(6, Math.min(26, slot - 6));
  const X = i => m.l + i * slot + (slot - bw) / 2;
  let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(cfg.aria) + '"><g class="axis">';
  for (let v = 0; v <= hi + 1e-9; v += step) { const y = Y(v).toFixed(1); svg += '<line class="gridline" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y + '" y2="' + y + '"/><text x="' + (m.l - 8) + '" y="' + (+y + 4) + '" text-anchor="end">' + v + '</text>'; }
  cfg.bars.forEach((b, i) => { svg += '<text x="' + (X(i) + bw / 2).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle"' + (b.cur ? ' class="cur"' : '') + '>' + esc(b.label) + (b.deload ? 'D' : '') + '</text>'; });
  svg += '</g>';
  cfg.bars.forEach((b, i) => {
    if (b.value == null) { svg += '<rect class="bar-future" x="' + X(i).toFixed(1) + '" y="' + (Y(0) - 2).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="2" rx="1"/>'; return; }
    if (!(b.value > 0)) return;
    const x = X(i), y = Y(b.value), y0 = Y(0), r = Math.min(4, (y0 - y) / 2, bw / 2);
    svg += '<path class="bar' + (b.cur ? ' cur' : '') + '" d="M' + x.toFixed(1) + ',' + y0.toFixed(1) + 'L' + x.toFixed(1) + ',' + (y + r).toFixed(1) + 'Q' + x.toFixed(1) + ',' + y.toFixed(1) + ' ' + (x + r).toFixed(1) + ',' + y.toFixed(1) + 'L' + (x + bw - r).toFixed(1) + ',' + y.toFixed(1) + 'Q' + (x + bw).toFixed(1) + ',' + y.toFixed(1) + ' ' + (x + bw).toFixed(1) + ',' + (y + r).toFixed(1) + 'L' + (x + bw).toFixed(1) + ',' + y0.toFixed(1) + 'Z"/>';
  });
  if (cfg.goal) { const gy = Y(cfg.goal).toFixed(1); svg += '<line class="goal" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + gy + '" y2="' + gy + '"/><text class="reflabel" x="' + (W - m.r) + '" y="' + (+gy - 5) + '" text-anchor="end">Goal ' + cfg.goal + '</text>'; }
  svg += '</svg>';
  host.innerHTML = svg; host.tabIndex = 0;
  const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true; host.appendChild(tip);
  let cur = -1;
  const show = i => {
    cur = i; const b = cfg.bars[i];
    tip.innerHTML = '<div class="t-date">' + esc(b.tip) + '</div><div class="t-row"><b>' + (b.value == null ? 'Not yet' : esc(cfg.fmt(b.value))) + (b.cur && b.value != null ? '</b><span class="muted">so far</span>' : '</b>') + '</div>';
    tip.hidden = false;
    const scale = host.getBoundingClientRect().width / W || 1, px = (X(i) + bw / 2) * scale, tw = tip.offsetWidth;
    let left = px + 10; if (left + tw > host.clientWidth) left = px - tw - 10;
    tip.style.left = Math.max(0, left) + 'px'; tip.style.top = '0px';
  };
  const hide = () => { cur = -1; tip.hidden = true; };
  host.onpointermove = e => { const r = host.getBoundingClientRect(); const px = (e.clientX - r.left) * (W / r.width); show(Math.max(0, Math.min(n - 1, Math.floor((px - m.l) / slot)))); };
  host.onpointerleave = hide; host.onblur = hide;
  host.onkeydown = e => {
    if (e.key === 'ArrowRight') { show(Math.min(n - 1, cur + 1)); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { show(cur <= 0 ? 0 : cur - 1); e.preventDefault(); }
    else if (e.key === 'Escape') hide();
  };
}
function lineChart(host, cfg) {
  host.innerHTML = '';
  const W = Math.max(280, Math.floor(host.clientWidth || 600)), H = cfg.height || 240;
  const m = { l: 40, r: 64, t: 12, b: 26 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const x0 = parseDate(cfg.xMin).getTime(), x1 = parseDate(cfg.xMax).getTime();
  const span = Math.max(86400000, x1 - x0);
  const X = d => m.l + (parseDate(d).getTime() - x0) / span * iw;
  const ys = [];
  cfg.series.forEach(s => s.points.forEach(p => { if (p.y != null) ys.push(p.y); }));
  (cfg.refs || []).forEach(r => ys.push(r.y));
  (cfg.yInclude || []).forEach(v => ys.push(v));
  let lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys);
  if (!isFinite(lo)) { lo = 0; hi = 1; }
  if (lo === hi) { lo -= 1; hi += 1; }
  const pad = (hi - lo) * 0.06; lo -= pad; hi += pad;
  const step = niceStep((hi - lo) / 4);
  lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
  if (hi - lo < step) hi = lo + step;
  const Y = v => m.t + (hi - v) / (hi - lo) * ih;
  let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(cfg.aria) + '"><g class="axis">';
  for (let v = lo; v <= hi + 1e-9; v += step) {
    const y = Y(v).toFixed(1);
    svg += '<line class="gridline" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y + '" y2="' + y + '"/><text x="' + (m.l - 8) + '" y="' + (+y + 4) + '" text-anchor="end">' + (cfg.yFmt ? cfg.yFmt(v, step) : fmtTick(v, step)) + '</text>';
  }
  const days = Math.round(span / 86400000);
  const xstep = days <= 10 ? Math.max(1, Math.ceil(days / 4)) : days <= 28 ? 7 : days <= 70 ? 14 : 28;
  const ticks = [];
  if (days > 70) {
    let d = cfg.xMin.slice(0, 8) + '01'; if (d < cfg.xMin) { const p = parseDate(d); p.setUTCMonth(p.getUTCMonth() + 1); d = p.toISOString().slice(0, 10); }
    while (d <= cfg.xMax) { ticks.push(d); const p = parseDate(d); p.setUTCMonth(p.getUTCMonth() + 1); d = p.toISOString().slice(0, 10); }
  } else for (let d = cfg.xMin; d <= cfg.xMax; d = addDays(d, xstep)) ticks.push(d);
  ticks.forEach(d => { svg += '<text x="' + X(d).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">' + fmtDate(d) + '</text>'; });
  svg += '</g>';
  (cfg.refs || []).forEach(r => {
    const y = Y(r.y).toFixed(1);
    svg += '<line class="ref" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y + '" y2="' + y + '"/><text class="reflabel" x="' + (m.l + 4) + '" y="' + (+y - 5) + '">' + esc(r.label) + '</text>';
  });
  cfg.series.forEach(s => {
    const pts = s.points.filter(p => p.y != null).slice().sort((a, b) => (a.x < b.x ? -1 : 1));
    if (!pts.length) return;
    if (s.line && pts.length > 1) svg += '<path class="ln ' + s.cls + '" d="' + pts.map((p, i) => (i ? 'L' : 'M') + X(p.x).toFixed(1) + ',' + Y(p.y).toFixed(1)).join('') + '"/>';
    if (s.dots) pts.forEach(p => { svg += '<circle class="dot ' + s.cls + '" cx="' + X(p.x).toFixed(1) + '" cy="' + Y(p.y).toFixed(1) + '" r="4"/>'; });
    else if (s.endLabel) { const p = pts[pts.length - 1]; svg += '<circle class="dot ' + s.cls + '" cx="' + X(p.x).toFixed(1) + '" cy="' + Y(p.y).toFixed(1) + '" r="4"/>'; }
    if (s.endLabel) { const p = pts[pts.length - 1]; svg += '<text class="endlabel" x="' + (X(p.x) + 8).toFixed(1) + '" y="' + (Y(p.y) + 4).toFixed(1) + '">' + esc(s.fmt(p.y)) + '</text>'; }
  });
  svg += '<line class="xhair" x1="0" x2="0" y1="' + m.t + '" y2="' + (H - m.b) + '" style="display:none"/></svg>';
  host.innerHTML = svg;
  host.tabIndex = 0;
  const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true; host.appendChild(tip);
  const xh = host.querySelector('.xhair');
  const dateSet = {};
  cfg.series.forEach(s => { if (!s.interp) s.points.forEach(p => { if (p.y != null) dateSet[p.x] = 1; }); });
  const dates = Object.keys(dateSet).sort();
  if (!dates.length) return;
  let cur = -1;
  function show(i) {
    cur = i; const d = dates[i]; const x = X(d);
    xh.setAttribute('x1', x); xh.setAttribute('x2', x); xh.style.display = '';
    tip.textContent = '';
    const hd = document.createElement('div'); hd.className = 't-date'; hd.textContent = fmtDate(d, true); tip.appendChild(hd);
    cfg.series.slice().reverse().forEach(s => {
      const p = s.points.find(q => q.x === d);
      const val = p ? p.y : (s.interp ? s.interp(d) : null);
      if (val == null) return;
      const row = document.createElement('div'); row.className = 't-row';
      const key = document.createElement('i'); key.className = (s.dots && !s.line ? 'key-dot' : 'key-line') + ' bg-' + s.cls;
      const b = document.createElement('b'); b.textContent = s.fmt(val);
      const nm = document.createElement('span'); nm.className = 'muted'; nm.textContent = s.name;
      row.appendChild(key); row.appendChild(b); row.appendChild(nm); tip.appendChild(row);
    });
    tip.hidden = false;
    const scale = host.getBoundingClientRect().width / W || 1;
    const px = x * scale, tw = tip.offsetWidth;
    let left = px + 12; if (left + tw > host.clientWidth) left = px - tw - 12;
    tip.style.left = Math.max(0, left) + 'px'; tip.style.top = (m.t * scale + 4) + 'px';
  }
  function hide() { cur = -1; tip.hidden = true; xh.style.display = 'none'; }
  host.onpointermove = e => {
    const r = host.getBoundingClientRect(); const px = (e.clientX - r.left) * (W / r.width);
    let best = 0, bd = Infinity;
    dates.forEach((d, i) => { const dd = Math.abs(X(d) - px); if (dd < bd) { bd = dd; best = i; } });
    show(best);
  };
  host.onpointerleave = hide;
  host.onblur = hide;
  host.onkeydown = e => {
    if (e.key === 'ArrowRight') { show(Math.min(dates.length - 1, cur + 1)); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { show(cur <= 0 ? 0 : cur - 1); e.preventDefault(); }
    else if (e.key === 'Escape') hide();
  };
}
