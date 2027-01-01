// Recomp Log: bridge between the web app and Android.
// In a plain browser this still marks the page as the standalone app (on-device storage, backups),
// and every native call quietly does nothing.
(function () {
  'use strict';
  var C = window.Capacitor;
  var native = !!(C && typeof C.isNativePlatform === 'function' && C.isNativePlatform());
  document.documentElement.classList.add('standalone');
  if (native) document.documentElement.classList.add('native');

  function noop() {}
  function reg(name) {
    try { return native && C.isPluginAvailable(name) ? C.registerPlugin(name) : null; } catch (e) { return null; }
  }
  var LN = reg('LocalNotifications'), FS = reg('Filesystem'), SH = reg('Share'), RT = reg('RestTimer'), APP = reg('App');
  var AUTH = reg('FirebaseAuthentication'), DB = reg('FirebaseFirestore');
  var BARS = reg('SystemBars');
  var HEALTH = reg('Health'), CRASH = reg('FirebaseCrashlytics'), WIDGET = reg('HomeWidget');

  // ---- Firestore, shaped like the small database API the app already uses (doc/collection, set/delete/onSnapshot) ----
  function normErr(e) {
    var code = String((e && (e.code || e.errorCode)) || '').toLowerCase().replace(/^firestore\//, '').replace(/-/g, '_');
    var err = new Error((e && e.message) || 'Sync error'); err.code = code || 'unknown'; return err;
  }
  function makeDb() {
    return {
      doc: function (path) {
        return {
          // Firestore keeps writes on the phone and sends them when there's signal, but only reports success
          // once the server has them. A gym with no signal shouldn't block the next save, so after a moment
          // the write counts as done; a real failure (such as a permission error) still surfaces.
          set: function (data) {
            var p = DB.setDocument({ reference: path, data: data });
            p.catch(function (e) { window.dispatchEvent(new CustomEvent('cloud-write-error', { detail: normErr(e) })); });
            return Promise.race([p, new Promise(function (r) { setTimeout(r, 1500); })]);
          },
          delete: function () {
            var p = DB.deleteDocument({ reference: path });
            p.catch(function (e) { window.dispatchEvent(new CustomEvent('cloud-write-error', { detail: normErr(e) })); });
            return Promise.race([p, new Promise(function (r) { setTimeout(r, 1500); })]);
          },
          onSnapshot: function (cb, onErr) {
            DB.addDocumentSnapshotListener({ reference: path }, function (ev, e) {
              if (e || !ev) { if (onErr) onErr(normErr(e)); return; }
              var s = ev.snapshot || {};
              cb({ exists: s.data != null, data: function () { return s.data; }, metadata: { fromCache: !!(s.metadata && s.metadata.fromCache) } });
            });
          },
        };
      },
      collection: function (path) {
        return {
          onSnapshot: function (cb, onErr) {
            DB.addCollectionSnapshotListener({ reference: path }, function (ev, e) {
              if (e || !ev) { if (onErr) onErr(normErr(e)); return; }
              cb({ docs: (ev.snapshots || []).map(function (s) { return { id: s.id, exists: s.data != null, data: function () { return s.data; } }; }), metadata: { fromCache: false } });
            });
          },
        };
      },
    };
  }

  var END_ID = 4101;          // the "rest done" alert
  var ASKED = 'recomp-asked-notify';
  var rest = null;            // { end: ms, next: text } while a rest is running
  var active = true;          // app in the foreground
  var channelReady = false;

  async function makeChannel() {
    if (channelReady || !LN) return;
    channelReady = true;
    try {
      await LN.createChannel({ id: 'rest_done', name: 'Rest finished', description: 'Alert when your rest between sets is over', importance: 5, visibility: 1, vibration: true });
    } catch (e) {}
  }
  async function canNotify(ask) {
    if (!LN) return false;
    try {
      var p = await LN.checkPermissions();
      if (p.display === 'granted') return true;
      var already = false;
      try { already = localStorage.getItem(ASKED) === '1'; } catch (e) {}
      if (ask && !already) {
        try { localStorage.setItem(ASKED, '1'); } catch (e) {}
        p = await LN.requestPermissions();
        return p.display === 'granted';
      }
    } catch (e) {}
    return false;
  }
  async function exactOk() {
    try { var r = await LN.checkExactNotificationSetting(); return r.exact_alarm === 'granted'; } catch (e) { return true; }
  }
  async function cancelEnd() {
    if (!LN) return;
    try { await LN.cancel({ notifications: [{ id: END_ID }] }); } catch (e) {}
  }
  // The end-of-rest alert is only needed when the app isn't on screen; in the app the page beeps itself.
  async function scheduleEnd() {
    if (!LN || !rest || rest.end <= Date.now() + 1500) return;
    if (!(await canNotify(false))) return;
    await makeChannel();
    var exact = await exactOk();   // never ask for exact alarms here: asking opens a settings screen
    await cancelEnd();
    if (!rest) return;
    try {
      await LN.schedule({ notifications: [{
        id: END_ID, title: 'Rest done, go', body: rest.next ? 'Next: ' + rest.next : 'Time for your next set',
        channelId: 'rest_done', smallIcon: 'ic_stat_timer', autoCancel: true,
        schedule: { at: new Date(rest.end), allowWhileIdle: true }, isExactNotification: exact,
      }] });
    } catch (e) {}
  }
  if (APP) {
    APP.addListener('appStateChange', function (s) {
      active = !!(s && s.isActive);
      if (active) cancelEnd();
      else { scheduleEnd(); postCountdown(); }   // re-post as the phone locks, so it's fresh on the lock screen
    });
  }

  // The lock-screen countdown. Its outcome is kept for the "Test lock-screen timer" button to report.
  function watchOn() { try { return localStorage.getItem('recomp-watch') !== '0'; } catch (e) { return true; } }
  // +15 s / Skip tapped on the notification (phone lock screen or watch).
  if (RT) { try { RT.addListener('restAction', function (e) { try { if (window.NativeApp.onRestAction) window.NativeApp.onRestAction(e && e.action); } catch (x) {} }); } catch (e) {} }
  function postCountdown() {
    if (!RT) { window.NativeApp.countdown = 'unavailable'; return Promise.resolve(); }
    if (!rest) return Promise.resolve();
    return RT.start({ end: rest.end, title: 'Rest', text: rest.next ? 'Next: ' + rest.next : '', watch: watchOn() })
      .then(function (r) { window.NativeApp.countdown = r && r.shown ? 'shown' : (r && r.reason === 'ended' ? 'error: end time not read' : 'not-allowed'); })
      .catch(function (e) { window.NativeApp.countdown = 'error: ' + ((e && e.message) || e); });
  }

  window.NativeApp = {
    countdown: '',
    standalone: true,
    native: native,
    // A rest started or changed: countdown on the lock screen, screen kept on.
    restStart: function (end, next) {
      rest = { end: end, next: next || '' };
      if (!RT) window.NativeApp.countdown = 'unavailable';
      if (RT) {
        RT.keepAwake({ on: true }).catch(noop);
        canNotify(true).then(function (ok) {
          if (ok) postCountdown(); else window.NativeApp.countdown = 'not-allowed';
        });
      }
      if (!active) scheduleEnd();
    },
    // Intervals: the lock screen counts down to the end of the session, and an alert marks every switch
    // between work and easy (so it works with the screen off). phases: [{ at: ms, title, body }].
    intervalStart: async function (end, label, phases) {
      if (RT) {
        RT.keepAwake({ on: true }).catch(noop);
        if (await canNotify(true)) RT.start({ end: end, title: 'Intervals', text: label || '', watch: watchOn(), actions: false }).catch(noop);
      }
      await window.NativeApp.intervalAlerts(phases || []);
    },
    intervalAlerts: async function (phases) {
      if (!LN) return;
      try {
        var pend = await LN.getPending();
        var old = ((pend && pend.notifications) || []).filter(function (n) { return n.id >= 7100 && n.id < 7300; }).map(function (n) { return { id: n.id }; });
        if (old.length) await LN.cancel({ notifications: old });
      } catch (e) {}
      var list = (phases || []).filter(function (p) { return p.at > Date.now() + 800; }).slice(0, 190);
      if (!list.length || !(await canNotify(false))) return;
      await makeChannel();
      var exact = await exactOk();
      try {
        await LN.schedule({ notifications: list.map(function (p, i) { return {
          id: 7100 + i, title: p.title, body: p.body || '', channelId: 'rest_done', smallIcon: 'ic_stat_timer', autoCancel: true,
          schedule: { at: new Date(p.at), allowWhileIdle: true }, isExactNotification: exact,
        }; }) });
      } catch (e) {}
    },
    intervalStop: function () {
      if (RT) { RT.stop().catch(noop); RT.keepAwake({ on: false }).catch(noop); }
      return window.NativeApp.intervalAlerts([]);
    },
    restStop: function () {
      rest = null;
      if (RT) { RT.stop().catch(noop); RT.keepAwake({ on: false }).catch(noop); }
      cancelEnd();
    },
    // { notify: bool, exact: bool } or null in a browser.
    alertStatus: async function () {
      if (!LN) return null;
      var n = false;
      try { n = (await LN.checkPermissions()).display === 'granted'; } catch (e) {}
      return { notify: n, exact: n ? await exactOk() : false };
    },
    fixAlerts: async function () {
      var st = await window.NativeApp.alertStatus();
      if (!st) return;
      if (!st.notify) {
        var p = { display: 'denied' };
        try { p = await LN.requestPermissions(); } catch (e) {}
        if (p.display !== 'granted' && RT) RT.openSettings().catch(noop);
        return;
      }
      if (!st.exact) { try { await LN.changeExactNotificationSetting(); } catch (e) {} }
    },
    // ---- System back button: the app decides what back means; at the top level it closes the app ----
    onBack: function (fn) {
      if (!APP) return;
      try { APP.addListener('backButton', function () { var handled = false; try { handled = fn(); } catch (e) {} if (!handled) APP.exitApp(); }); } catch (e) {}
    },
    // ---- Home-screen widget ----
    setWidget: function (d) { if (!WIDGET) return Promise.resolve(false); return WIDGET.setData(d || {}).then(function () { return true; }, function () { return false; }); },
    // ---- Crash reports (Firebase Crashlytics) ----
    crashReports: !!CRASH,
    setCrashReports: function (on) { if (!CRASH) return Promise.resolve(false); return CRASH.setEnabled({ enabled: !!on }).then(function () { return true; }, function () { return false; }); },
    recordError: function (message, extra) {
      if (!CRASH) return;
      try { CRASH.recordException({ message: String(message || 'Error').slice(0, 500), keysAndValues: extra ? Object.keys(extra).map(function (k) { return { key: k, value: String(extra[k]).slice(0, 500), type: 'string' }; }) : undefined }).catch(noop); } catch (e) {}
    },
    // ---- Health Connect (weigh-ins) ----
    health: !!HEALTH,
    healthAvailable: function () {
      if (!HEALTH) return Promise.resolve({ available: false, reason: 'unavailable' });
      return HEALTH.isAvailable().catch(function (e) { return { available: false, reason: (e && e.message) || 'error' }; });
    },
    healthConnect: function () {
      if (!HEALTH) return Promise.resolve(false);
      return HEALTH.requestAuthorization({ read: ['weight', 'bodyFat'], write: [] }).then(function (r) {
        var ok = r && (r.readAuthorized || []); return ok.indexOf('weight') !== -1 || ok.indexOf('bodyFat') !== -1;
      }, function () { return false; });
    },
    healthCheck: function () {
      if (!HEALTH) return Promise.resolve(false);
      return HEALTH.checkAuthorization({ read: ['weight', 'bodyFat'], write: [] }).then(function (r) {
        var ok = r && (r.readAuthorized || []); return ok.indexOf('weight') !== -1 || ok.indexOf('bodyFat') !== -1;
      }, function () { return false; });
    },
    // Weight (kg) and body fat (%) samples since `sinceIso`.
    healthRead: function (sinceIso) {
      if (!HEALTH) return Promise.resolve({ weight: [], bodyFat: [] });
      var end = new Date().toISOString();
      var rd = function (t) { return HEALTH.readSamples({ dataType: t, startDate: sinceIso, endDate: end, limit: 500 }).then(function (r) { return (r && r.samples) || []; }, function () { return []; }); };
      return Promise.all([rd('weight'), rd('bodyFat')]).then(function (x) { return { weight: x[0], bodyFat: x[1] }; });
    },
    // Heart rate: asked for separately, so weigh-ins keep working if someone allows only those.
    healthHrConnect: function () {
      if (!HEALTH) return Promise.resolve(false);
      return HEALTH.requestAuthorization({ read: ['heartRate'], write: [] }).then(function (r) {
        return ((r && r.readAuthorized) || []).indexOf('heartRate') !== -1;
      }, function () { return false; });
    },
    healthHrCheck: function () {
      if (!HEALTH) return Promise.resolve(false);
      return HEALTH.checkAuthorization({ read: ['heartRate'], write: [] }).then(function (r) {
        return ((r && r.readAuthorized) || []).indexOf('heartRate') !== -1;
      }, function () { return false; });
    },
    // Heart-rate samples between two times (ms) as [{ t: ms, bpm }].
    healthHr: function (startMs, endMs) {
      if (!HEALTH) return Promise.resolve([]);
      return HEALTH.readSamples({ dataType: 'heartRate', startDate: new Date(startMs).toISOString(), endDate: new Date(endMs).toISOString(), limit: 5000 }).then(function (r) {
        return ((r && r.samples) || []).map(function (x) { return { t: Date.parse(x.startDate || x.endDate), bpm: +x.value }; }).filter(function (x) { return x.t > 0 && x.bpm > 0; });
      }, function () { return []; });
    },
    healthSettings: function () { if (HEALTH && HEALTH.openHealthConnectSettings) HEALTH.openHealthConnectSettings().catch(noop); },
    // Weekly reminders. list: [{ id, title, body, weekday (1 = Sunday … 7 = Saturday), hour, minute }].
    // Replaces every reminder set before. Returns 'ok', 'denied' or 'unavailable'.
    setReminders: async function (list, ask) {
      if (!LN) return 'unavailable';
      try {
        var pend = await LN.getPending();
        var old = ((pend && pend.notifications) || []).filter(function (n) { return n.id >= 3000 && n.id < 3100; }).map(function (n) { return { id: n.id }; });
        if (old.length) await LN.cancel({ notifications: old });
      } catch (e) {}
      if (!list || !list.length) return 'ok';
      var granted = false;
      try {
        var p = await LN.checkPermissions(); granted = p.display === 'granted';
        if (!granted && ask) { p = await LN.requestPermissions(); granted = p.display === 'granted'; }
      } catch (e) {}
      if (!granted) return 'denied';
      try { await LN.createChannel({ id: 'reminders', name: 'Reminders', description: 'Training-day and weigh-in reminders you turned on', importance: 3, visibility: 1 }); } catch (e) {}
      try {
        await LN.schedule({ notifications: list.map(function (r) { return {
          id: r.id, title: r.title, body: r.body, channelId: 'reminders', smallIcon: 'ic_stat_timer', autoCancel: true,
          schedule: { on: { weekday: r.weekday, hour: r.hour, minute: r.minute }, allowWhileIdle: true },
        }; }) });
      } catch (e) { return 'error'; }
      return 'ok';
    },
    // Hand a text file to Android's share sheet (Drive, Gmail, Files…).
    shareFile: async function (name, text, title) {
      var r = await FS.writeFile({ path: name, data: text, directory: 'CACHE', encoding: 'utf8' });
      await SH.share({ title: title || 'Recomp Log backup', files: [r.uri], dialogTitle: title ? 'Save ' + title : 'Save your backup' });
    },
    openUrl: function (url) { window.open(url, '_blank'); },
    // Status bar icons: light icons on the dark theme, dark icons on the light one, or follow the phone.
    setBars: function (theme) {
      if (!BARS) return;
      BARS.setStyle({ style: theme === 'dark' ? 'DARK' : theme === 'light' ? 'LIGHT' : 'DEFAULT' }).catch(noop);
    },

    // ---- Google account ----
    cloud: !!(AUTH && DB),
    makeDb: makeDb,
    currentUser: async function () {
      var r = await AUTH.getCurrentUser();
      return r && r.user ? r.user : null;
    },
    // Resolves with the user, or null if the person closed the Google sheet.
    signInGoogle: async function () {
      try {
        var r = await AUTH.signInWithGoogle();
        return r && r.user ? r.user : null;
      } catch (e) {
        var m = String((e && (e.message || e.code)) || '');
        if (/cancel/i.test(m)) return null;
        throw e;
      }
    },
    signOut: async function () {
      try { await DB.removeAllListeners(); } catch (e) {}
      await AUTH.signOut();
    },
    stopSync: async function () { try { await DB.removeAllListeners(); } catch (e) {} },
    deleteDocs: async function (paths) {
      for (var i = 0; i < paths.length; i++) {
        await Promise.race([DB.deleteDocument({ reference: paths[i] }), new Promise(function (r) { setTimeout(r, 4000); })]);
      }
    },
    // Deleting an account can need a fresh sign-in; this signs in again once and retries.
    deleteAccount: async function () {
      try { await AUTH.deleteUser(); }
      catch (e) {
        if (!/recent|reauth/i.test(String((e && (e.message || e.code)) || ''))) throw e;
        var u = await window.NativeApp.signInGoogle();
        if (!u) throw new Error('cancelled');
        await AUTH.deleteUser();
      }
      try { await DB.removeAllListeners(); } catch (e) {}
      try { await AUTH.signOut(); } catch (e) {}
    },
  };
})();
