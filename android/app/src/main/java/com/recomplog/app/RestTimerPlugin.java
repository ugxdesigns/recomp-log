package com.recomplog.app;

import android.Manifest;
import android.app.Activity;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.SystemClock;
import android.provider.Settings;
import android.widget.RemoteViews;
import android.view.WindowManager;
import androidx.core.app.NotificationCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Rest timer on the lock screen: an ongoing notification whose clock counts down to the end of the rest.
 * The clock is drawn by Android itself, so it stays right even when the app is in the background.
 * The "rest done" alert with sound is scheduled separately (Local Notifications plugin).
 *
 * Watch: Android doesn't pass ongoing notifications to a paired watch, so with "watch" on the countdown is a
 * normal (dismissible) notification with a countdown clock, which Wear OS shows. +15 s and Skip buttons work
 * on the watch and on the phone's lock screen.
 */
@CapacitorPlugin(name = "RestTimer")
public class RestTimerPlugin extends Plugin {

    // Normal importance with no sound: Android treats LOW-importance notifications as "silent" and
    // hides them from the lock screen by default (Samsung included), which hid the countdown.
    private static final String CHANNEL = "rest_countdown";
    private static final String OLD_CHANNEL = "rest_live";
    static final int NOTIFICATION_ID = 7101;
    static final String ACTION_PLUS = "com.recomplog.app.REST_PLUS";
    static final String ACTION_SKIP = "com.recomplog.app.REST_SKIP";
    private static RestTimerPlugin instance;
    // The last countdown, so +15 s can move it even before the app wakes up.
    private static long lastEnd = 0L;
    private static String lastTitle = "Rest", lastText = "";
    private static boolean lastWatch = true, lastActions = true;

    @Override
    public void load() { instance = this; }

    /** A button on the notification (phone or watch) was tapped. */
    static void fire(Context ctx, String action) {
        boolean plus = ACTION_PLUS.equals(action);
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (plus && lastEnd > 0) { lastEnd = Math.max(System.currentTimeMillis() + 1000, lastEnd + 15000); if (instance != null) instance.post(lastEnd, lastTitle, lastText, lastWatch, lastActions); }
        else if (!plus) nm.cancel(NOTIFICATION_ID);
        if (instance != null) {
            JSObject d = new JSObject();
            d.put("action", plus ? "plus" : "skip");
            instance.notifyListeners("restAction", d, true);
        }
    }

    private NotificationManager manager() {
        return (NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE);
    }

    private void ensureChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            manager().deleteNotificationChannel(OLD_CHANNEL);
            NotificationChannel ch = new NotificationChannel(CHANNEL, "Rest countdown", NotificationManager.IMPORTANCE_DEFAULT);
            ch.setSound(null, null);
            ch.enableVibration(false);
            ch.setDescription("Shows the time left in your rest between sets, including on the lock screen");
            ch.setShowBadge(false);
            ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            manager().createNotificationChannel(ch);
        }
    }

    private boolean allowed() {
        if (Build.VERSION.SDK_INT >= 33) {
            return getContext().checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
        }
        return manager().areNotificationsEnabled();
    }

    @PluginMethod
    public void start(PluginCall call) {
        // The end time is a millisecond timestamp. JSON turns a number that large into a Long, which
        // PluginCall.getDouble() doesn't accept (it returned null and the countdown never showed), so read it raw.
        Object endRaw = call.getData().opt("end");
        long end = endRaw instanceof Number ? ((Number) endRaw).longValue() : 0L;
        String title = call.getString("title", "Rest");
        String text = call.getString("text", "");
        long left = end - System.currentTimeMillis();
        JSObject ret = new JSObject();
        if (left <= 0 || !allowed()) {
            manager().cancel(NOTIFICATION_ID);
            ret.put("shown", false);
            ret.put("reason", left <= 0 ? "ended" : "blocked");
            call.resolve(ret);
            return;
        }
        boolean watch = !Boolean.FALSE.equals(call.getBoolean("watch", true));
        boolean actions = !Boolean.FALSE.equals(call.getBoolean("actions", true));
        lastEnd = end; lastTitle = title; lastText = text == null ? "" : text; lastWatch = watch; lastActions = actions;
        post(end, title, lastText, watch, actions);
        ret.put("shown", true);
        call.resolve(ret);
    }

    private PendingIntent action(Context ctx, String a, int code) {
        Intent i = new Intent(ctx, RestActionReceiver.class).setAction(a);
        return PendingIntent.getBroadcast(ctx, code, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    void post(long end, String title, String text, boolean watch, boolean actions) {
        long left = end - System.currentTimeMillis();
        if (left <= 0) { manager().cancel(NOTIFICATION_ID); return; }
        ensureChannel();
        Context ctx = getContext();
        Intent open = ctx.getPackageManager().getLaunchIntentForPackage(ctx.getPackageName());
        PendingIntent tap = null;
        if (open != null) {
            open.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            tap = PendingIntent.getActivity(ctx, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        }
        // Big countdown: a Chronometer counts down to (now + time left) on Android's own clock,
        // so it keeps ticking on the lock screen with the app in the background.
        RemoteViews big = new RemoteViews(ctx.getPackageName(), R.layout.notif_rest);
        big.setChronometer(R.id.rest_clock, SystemClock.elapsedRealtime() + left, null, true);
        big.setChronometerCountDown(R.id.rest_clock, true);
        big.setTextViewText(R.id.rest_title, title);
        big.setTextViewText(R.id.rest_text, text == null ? "" : text);
        NotificationCompat.Builder b = new NotificationCompat.Builder(ctx, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_timer)
            .setContentTitle(title)
            .setCustomContentView(big)
            .setCustomBigContentView(big)
            .setCustomHeadsUpContentView(big)
            .setStyle(new NotificationCompat.DecoratedCustomViewStyle())
            .setOnlyAlertOnce(true)
            .setCategory(NotificationCompat.CATEGORY_STOPWATCH)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setTimeoutAfter(left);
        if (actions) b.addAction(0, "+15 s", action(ctx, ACTION_PLUS, 71)).addAction(0, "Skip", action(ctx, ACTION_SKIP, 72));
        if (watch) {
            // A watch shows the standard layout: title, text and a countdown to the end time.
            b.setOngoing(false).setAutoCancel(false).setShowWhen(true).setWhen(end).setUsesChronometer(true).setChronometerCountDown(true);
        } else {
            b.setOngoing(true).setShowWhen(false).setLocalOnly(true);
        }
        if (text != null && !text.isEmpty()) b.setContentText(text);
        if (tap != null) b.setContentIntent(tap);
        manager().notify(NOTIFICATION_ID, b.build());
    }

    @PluginMethod
    public void stop(PluginCall call) {
        lastEnd = 0L;
        manager().cancel(NOTIFICATION_ID);
        call.resolve();
    }

    @PluginMethod
    public void keepAwake(PluginCall call) {
        final boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        final Activity activity = getActivity();
        if (activity == null) {
            call.resolve();
            return;
        }
        activity.runOnUiThread(() -> {
            if (on) activity.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else activity.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        });
        call.resolve();
    }

    /** Opens this app's notification settings (for when notifications were turned off). */
    @PluginMethod
    public void openSettings(PluginCall call) {
        Context ctx = getContext();
        Intent i;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
            i.putExtra(Settings.EXTRA_APP_PACKAGE, ctx.getPackageName());
        } else {
            i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, android.net.Uri.parse("package:" + ctx.getPackageName()));
        }
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        ctx.startActivity(i);
        call.resolve();
    }
}
