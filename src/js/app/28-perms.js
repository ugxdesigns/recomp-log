// ---------- 1.8.0 · Permissions step: notifications and Health Connect, asked once with a reason each ----------
// The last step of sign-up, and once for people updating from an older version. Skippable; the same switches
// live in Profile → Connections, and a refusal is never asked about again here.
const PERMS_KEY = 'recomp-perms-v1';
function permsSeen() { try { return localStorage.getItem(PERMS_KEY) === '1'; } catch (e) { return true; } }
function permsDone() { try { localStorage.setItem(PERMS_KEY, '1'); } catch (e) {} }
const perm = { notif: null, hc: null, busy: '' };
function permsAvailable() { return !!(NA && NA.native && (NA.alertStatus || NA.health)); }

function permsHtml() {
  const row = (k, title, why, state, btn) => '<div class="perm-row"><div><b>' + title + '</b><small>' + why + '</small></div>'
    + (state === 'on' ? '<span class="perm-ok">✓ On</span>' : state === 'no' ? '<span class="muted small">Not now</span>'
      : '<button type="button" class="btn" data-perm="' + k + '"' + (perm.busy === k ? ' disabled' : '') + '>' + (perm.busy === k ? 'Opening…' : btn) + '</button>') + '</div>';
  return '<div class="perm-card" role="dialog" aria-modal="true" aria-labelledby="perm-h">'
    + '<h2 id="perm-h">Two things that help</h2><p class="muted">Both are optional. You can change them any time in Profile → Connections.</p>'
    + (NA.alertStatus ? row('notif', 'Notifications', 'A sound and buzz when your rest is over, even with the phone locked. Reminders only if you turn them on.', perm.notif, 'Turn on') : '')
    + (NA.health ? row('hc', 'Health Connect', 'Weigh-ins from your scale, steps, a recovery check from your sleep and heart rate, and your workouts saved for other apps.', perm.hc, 'Connect') : '')
    + '<button type="button" class="btn big" data-perm="done">Continue</button></div>';
}
function renderPerms() { const el = $('#perm-screen'); if (el) el.innerHTML = permsHtml(); }
async function showPerms() {
  if (permsSeen() || !permsAvailable() || $('#perm-screen')) return;
  try { const st = NA.alertStatus ? await NA.alertStatus() : null; if (st && st.notify) perm.notif = 'on'; } catch (e) {}
  if (typeof hcOn === 'function' && hcOn()) perm.hc = 'on';
  if ((perm.notif === 'on' || !NA.alertStatus) && (perm.hc === 'on' || !NA.health)) { permsDone(); return; }
  const el = document.createElement('div'); el.id = 'perm-screen'; el.className = 'perm-screen';
  document.body.appendChild(el); renderPerms();
  const b = el.querySelector('.btn'); if (b) b.focus();
}
function closePerms() { permsDone(); const el = $('#perm-screen'); if (el) el.remove(); renderProfile(); maybeTour(); }
function bindPerms() {
  document.addEventListener('click', async e => {
    const b = e.target.closest('#perm-screen [data-perm]'); if (!b) return;
    const k = b.dataset.perm;
    if (k === 'done') { closePerms(); return; }
    perm.busy = k; renderPerms();
    if (k === 'notif') { try { await NA.fixAlerts(); } catch (er) {} const st = await NA.alertStatus(); perm.notif = st && st.notify ? 'on' : 'no'; }
    else if (k === 'hc') { const ok = await hcConnect(); perm.hc = ok ? 'on' : 'no'; }
    perm.busy = ''; renderPerms();
  });
  // People updating from before 1.8.0 see it once, after the app has loaded.
  const t = setInterval(() => { if (state.profile && state.role) { clearInterval(t); if (!permsSeen()) setTimeout(showPerms, 1200); } }, 1000);
}
