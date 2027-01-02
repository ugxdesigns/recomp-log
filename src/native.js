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
  function proFrom(ci) {
    var e = ci && ci.entitlements && ci.entitlements.active && ci.entitlements.active.pro;
    if (!e) return { active: false };
    return { active: !!e.isActive, product: e.productIdentifier || '', expires: e.expirationDate || null, willRenew: !!e.willRenew, period: e.periodType || '', store: e.store || '' };
  }
  function reg(name) {
    try { return native && C.isPluginAvailable(name) ? C.registerPlugin(name) : null; } catch (e) { return null; }
  }
  var LN = reg('LocalNotifications'), FS = reg('Filesystem'), SH = reg('Share'), RT = reg('RestTimer'), APP = reg('App');
  var AUTH = reg('FirebaseAuthentication'), DB = reg('FirebaseFirestore');
  var BARS = reg('SystemBars');
  var HEALTH = reg('Health'), HX = reg('HealthExtra'), RC = reg('Purchases'), CRASH = reg('FirebaseCrashlytics'), WIDGET = reg('HomeWidget');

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
  // Alerts while the app is in the background: rest done, interval switches, warm-up moves. The app fires them
  // itself on time (RestTimer.alerts), as one notification that replaces itself and clears after 30 s.
  // In the app, the page beeps and buzzes instead, so nothing is set while it's on screen.
  var ivPhases = [];           // interval or warm-up alerts still to come: [{ at, title, body }]
  function armAlerts() {
    if (!RT || active) return;
    var list = [];
    if (rest && rest.end > Date.now() + 1500) list.push({ at: rest.end, title: 'Rest done, go', text: rest.next ? 'Next: ' + rest.next : 'Time for your next set' });
    ivPhases.forEach(function (p) { if (p.at > Date.now() + 800) list.push({ at: p.at, title: p.title, text: p.body || '' }); });
    canNotify(false).then(function (ok) { if (ok && !active) RT.alerts({ list: list }).catch(noop); });
  }
  function disarmAlerts(clear) { if (RT) RT.alertsCancel({ clear: clear !== false }).catch(noop); }
  async function cancelEnd() { disarmAlerts(false); }
  async function scheduleEnd() { armAlerts(); }
  // Older builds scheduled these through Local Notifications, one per alert: clear any left over.
  (async function () {
    if (!LN) return;
    var ids = [{ id: END_ID }]; for (var i = 7100; i < 7300; i++) ids.push({ id: i });
    try { await LN.cancel({ notifications: ids }); } catch (e) {}
    try { await LN.removeDeliveredNotifications({ notifications: ids }); } catch (e) {}
  })();
  if (APP) {
    APP.addListener('appStateChange', function (s) {
      active = !!(s && s.isActive);
      if (active) disarmAlerts(true);
      else { armAlerts(); postCountdown(); }   // re-post as the phone locks, so it's fresh on the lock screen
    });
  }

  // The lock-screen countdown. Its outcome is kept for the "Test lock-screen timer" button to report.
  function postCountdown() {
    if (!RT) { window.NativeApp.countdown = 'unavailable'; return Promise.resolve(); }
    if (!rest) return Promise.resolve();
    return RT.start({ end: rest.end, title: 'Rest', text: rest.next ? 'Next: ' + rest.next : '' })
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
        if (await canNotify(true)) RT.start({ end: end, title: 'Intervals', text: label || '' }).catch(noop);
      }
      await window.NativeApp.intervalAlerts(phases || []);
    },
    intervalAlerts: async function (phases) {
      ivPhases = (phases || []).filter(function (p) { return p.at > Date.now() + 800; }).slice(0, 190);
      if (!ivPhases.length) { if (!rest) disarmAlerts(false); else armAlerts(); return; }
      armAlerts();
    },
    intervalStop: function () {
      if (RT) { RT.stop().catch(noop); RT.keepAwake({ on: false }).catch(noop); }
      return window.NativeApp.intervalAlerts([]);
    },
    restStop: function () {
      rest = null;
      if (RT) { RT.stop().catch(noop); RT.keepAwake({ on: false }).catch(noop); }
      if (ivPhases.length) armAlerts(); else cancelEnd();
    },
    // { notify: bool, exact: bool } or null in a browser.
    alertStatus: async function () {
      if (!LN) return null;
      var n = false;
      try { n = (await LN.checkPermissions()).display === 'granted'; } catch (e) {}
      return { notify: n, exact: n };   // alerts no longer need exact alarms (the app fires them itself)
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
    // ---- Pro (RevenueCat) ----
    // Entitlement 'pro' = an active subscription or the lifetime purchase. info(): { active, product, expires, willRenew, period, store }.
    pro: !!RC,
    proConfigure: function (apiKey, userId) {
      if (!RC || !apiKey) return Promise.resolve(false);
      return RC.configure({ apiKey: apiKey, appUserID: userId || null }).then(function () { return true; }, function () { return false; });
    },
    proInfo: function () {
      if (!RC) return Promise.resolve(null);
      return RC.getCustomerInfo().then(function (r) { return proFrom(r && r.customerInfo); }, function () { return null; });
    },
    // Packages in the default offering: [{ id, type: 'MONTHLY' | 'ANNUAL' | 'LIFETIME', price, priceString, perMonth, trialDays }].
    proOfferings: function () {
      if (!RC) return Promise.resolve([]);
      return RC.getOfferings().then(function (o) {
        var cur = o && o.current; if (!cur) return [];
        return (cur.availablePackages || []).map(function (p) {
          var pr = p.product || {}, intro = pr.introPrice, opt = pr.defaultOption, trial = opt && opt.freePhase ? opt.freePhase.billingPeriod : null;
          var days = trial && trial.unit ? (trial.unit === 'DAY' ? trial.value : trial.unit === 'WEEK' ? trial.value * 7 : trial.unit === 'MONTH' ? trial.value * 30 : 0) : (intro && intro.price === 0 ? (intro.periodNumberOfUnits || 0) * (intro.periodUnit === 'WEEK' ? 7 : intro.periodUnit === 'MONTH' ? 30 : 1) : 0);
          return { id: p.identifier, type: p.packageType, price: pr.price, priceString: pr.priceString, currency: pr.currencyCode, perMonth: pr.pricePerMonthString || null, trialDays: days || 0, _pkg: p };
        });
      }, function () { return []; });
    },
    proBuy: function (pkg) {
      if (!RC) return Promise.resolve({ ok: false, cancelled: false });
      return RC.purchasePackage({ aPackage: pkg._pkg || pkg }).then(function (r) { return { ok: true, info: proFrom(r && r.customerInfo) }; },
        function (e) { return { ok: false, cancelled: !!(e && (e.userCancelled || e.code === '1' || e.code === 1)), message: (e && e.message) || '' }; });
    },
    proRestore: function () {
      if (!RC) return Promise.resolve(null);
      return RC.restorePurchases().then(function (r) { return proFrom(r && r.customerInfo); }, function () { return null; });
    },
    proLogIn: function (uid) { if (!RC || !uid) return Promise.resolve(null); return RC.logIn({ appUserID: uid }).then(function (r) { return proFrom(r && r.customerInfo); }, function () { return null; }); },
    proLogOut: function () { if (!RC) return Promise.resolve(); return RC.logOut().catch(noop); },
    proOnChange: function (fn) { if (RC) RC.addCustomerInfoUpdateListener(function (ci) { fn(proFrom(ci)); }).catch(noop); },
    proManage: function () { window.open('https://play.google.com/store/account/subscriptions?package=com.recomplog.app', '_blank'); },
    // ---- Health Connect, everything at once (1.8.0) ----
    // Names: weight, bodyFat, heartRate, steps, sleep, restingHeartRate, heartRateVariability, workouts (read); saveWorkouts (write).
    // { available, granted: [names] }. Older app builds without HealthExtra fall back to the Health plugin (read types only).
    healthStatus: function () {
      if (!HEALTH) return Promise.resolve({ available: false, granted: [] });
      if (HX) return HX.status().catch(function () { return { available: false, granted: [] }; });
      var rd = ['weight', 'bodyFat', 'heartRate', 'steps', 'sleep', 'restingHeartRate', 'heartRateVariability'];
      return HEALTH.checkAuthorization({ read: rd.concat(['workouts']), write: [] }).then(function (r) { return { available: true, granted: (r && r.readAuthorized) || [] }; }, function () { return { available: false, granted: [] }; });
    },
    // One Health Connect screen for every type. Same result shape as healthStatus.
    healthConnectAll: function () {
      if (!HEALTH) return Promise.resolve({ available: false, granted: [] });
      if (HX) return HX.requestAll().catch(function () { return { available: true, granted: [] }; });
      var rd = ['weight', 'bodyFat', 'heartRate', 'steps', 'sleep', 'restingHeartRate', 'heartRateVariability'];
      return HEALTH.requestAuthorization({ read: rd.concat(['workouts']), write: [] }).then(function (r) { return { available: true, granted: (r && r.readAuthorized) || [] }; }, function () { return { available: true, granted: [] }; });
    },
    // Daily totals: [{ date: 'YYYY-MM-DD' (local), value }]. type: 'steps'.
    healthDaily: function (type, sinceIso) {
      if (!HEALTH) return Promise.resolve([]);
      return HEALTH.queryAggregated({ dataType: type, startDate: sinceIso, endDate: new Date().toISOString(), bucket: 'day', aggregation: 'sum' }).then(function (r) {
        return ((r && (r.samples || r.results)) || []).map(function (x) { return { start: x.startDate, value: +(x.value != null ? x.value : (x.values && x.values.sum)) || 0 }; });
      }, function () { return []; });
    },
    // Raw samples of any type since sinceIso: [{ value, start, end, source, stages }].
    healthSamples: function (type, sinceIso) {
      if (!HEALTH) return Promise.resolve([]);
      return HEALTH.readSamples({ dataType: type, startDate: sinceIso, endDate: new Date().toISOString(), limit: 1000 }).then(function (r) {
        return ((r && r.samples) || []).map(function (x) { return { value: +x.value, start: x.startDate, end: x.endDate, source: x.sourceId || x.sourceName || '', stages: x.stages || null }; });
      }, function () { return []; });
    },
    // Workouts logged by other apps since sinceIso: [{ id, type, start, end, mins, kcal, km, source }]. Recomp Log's own are left out.
    healthWorkouts: function (sinceIso) {
      if (!HEALTH || !HEALTH.queryWorkouts) return Promise.resolve([]);
      return HEALTH.queryWorkouts({ startDate: sinceIso, endDate: new Date().toISOString(), limit: 200 }).then(function (r) {
        return ((r && r.workouts) || []).filter(function (w) { return (w.sourceId || w.sourceName) !== 'com.recomplog.app'; }).map(function (w) {
          var st = Date.parse(w.startDate), en = Date.parse(w.endDate);
          return { id: w.platformId || (w.startDate + '|' + (w.sourceId || '')), type: w.workoutType || 'other', start: w.startDate, end: w.endDate,
            mins: Math.round(((w.duration ? w.duration : (en - st) / 1000) || 0) / 60), kcal: w.totalEnergyBurned ? Math.round(w.totalEnergyBurned) : null,
            km: w.totalDistance ? Math.round(w.totalDistance / 10) / 100 : null, source: w.sourceName || w.sourceId || '' };
        });
      }, function () { return []; });
    },
    // Save a finished workout: { id, start, end (ms), title, kind }. Resolves true when saved.
    healthSaveWorkout: function (w) {
      if (!HX) return Promise.resolve(false);
      return HX.saveWorkout(w).then(function () { return true; }, function () { return false; });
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
