// Runs inside the app page: builds a made-up "Alex" profile with ~6 weeks of training and weigh-ins.
(() => {
  const days = JSON.parse(JSON.stringify(TEMPLATES.recomp5.days));
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const iso = d => d.toISOString().slice(0, 10);
  const start = new Date('2026-11-16T12:00:00Z');
  const startKg = { barbell: 60, db: 18, machine: 45, cable: 20, bw: 0, assist: 35, time: 0 };
  const sessions = {};
  let di = 0;
  for (let t = 0; t < 44; t++) {
    const d = new Date(start.getTime() + t * 86400000);
    if (iso(d) >= '2026-12-30') break;
    const wd = d.getUTCDay(); if (wd === 3 || wd === 0) continue; // rest Wed + Sun
    const day = days[di % days.length]; di++;
    const wk = Math.floor(t / 7);
    const ex = {};
    day.ex.forEach((e, k) => {
      const base = (startKg[e.load] != null ? startKg[e.load] : 30) * (e.kind === 'main' ? 1.3 : 1) * (0.85 + (k % 3) * 0.1);
      const step = e.load === 'db' ? 2 : 2.5;
      const sign = e.load === 'assist' ? -1 : 1;
      let w = e.load === 'bw' || e.load === 'time' ? 0 : Math.max(0, Math.round((base + sign * step * Math.floor(wk * 0.8)) / step) * step);
      const sets = [];
      for (let s = 0; s < (e.sets || 3); s++) {
        let r = e.load === 'time' ? Math.min(e.hi, e.lo + wk * 5) : Math.min(e.hi, e.lo + ((wk + s + Math.floor(rnd() * 2)) % (e.hi - e.lo + 1)));
        let ww = w;
        if (e.kind === 'main' && s > 0) { ww = Math.round(w * (1 - 0.1 * s) / step) * step; r = Math.min(e.hi + 3, r + 2 * s); }
        sets.push({ w: ww, r: r, u: 'kg', done: true });
      }
      ex[e.id] = { sets: sets };
    });
    const key = iso(d) + '_' + day.key;
    sessions[key] = { date: iso(d), day: day.key, deload: false, ex: ex, rating: ['solid', 'solid', 'easy', 'hard'][Math.floor(rnd() * 4)] };
  }
  const body = {};
  for (let t = 0; t < 44; t += 2 + Math.floor(rnd() * 2)) {
    const d = new Date(start.getTime() + t * 86400000); if (iso(d) > '2026-12-29') break;
    const w = +(82.4 - t * 0.065 + (rnd() - 0.5) * 0.5).toFixed(1);
    body[iso(d)] = { date: iso(d), weight: w, bf: t % 14 === 0 ? +(20 - t * 0.045).toFixed(1) : undefined, updatedAt: d.toISOString() };
  }
  const profile = {
    name: 'Alex', bodyUnit: 'kg', deloadEvery: 6,
    goal: { direction: 'lose', startWeight: 82.4, targetWeight: 78, startDate: '2026-11-16', targetDate: '2027-02-07', targetBf: 15 },
    routine: { template: 'recomp5', days: days }, settings: { inc: {}, units: {} }, createdAt: '2026-11-16T09:00:00Z'
  };
  localStorage.setItem('recomp-profile-v1', JSON.stringify({ profile, sessions, body }));
  ['intro', 'focus'].forEach(k => localStorage.setItem('recomp-tip-' + k, '1'));
  return Object.keys(sessions).length + ' sessions, ' + Object.keys(body).length + ' weigh-ins';
})();
