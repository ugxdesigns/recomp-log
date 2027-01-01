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
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import com.getcapacitor.JSArray;
import org.json.JSONObject;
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
 */
@CapacitorPlugin(name = "RestTimer")
public class RestTimerPlugin extends Plugin {

    // Normal importance with no sound: Android treats LOW-importance notifications as "silent" and
    // hides them from the lock screen by default (Samsung included), which hid the countdown.
    private static final String CHANNEL = "rest_countdown";
    private static final String OLD_CHANNEL = "rest_live";
    private static final int NOTIFICATION_ID = 7101;

    // Alerts ("Rest done, go", each interval switch, each warm-up move) while the app is in the background.
    // Fired by the app itself on time, with the CPU kept awake only until the last one (no exact-alarm
    // permission needed, so they don't arrive late). One notification that replaces itself and clears
    // after 30 s, so they don't pile up in the notification shade.
    private static final String ALERT_CHANNEL = "workout_alerts";
    private static final int ALERT_ID = 7102;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final java.util.List<Runnable> pending = new java.util.ArrayList<>();
    private PowerManager.WakeLock wake;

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
            .setShowWhen(false)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setCategory(NotificationCompat.CATEGORY_STOPWATCH)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setTimeoutAfter(left);
        if (text != null && !text.isEmpty()) b.setContentText(text);
        if (tap != null) b.setContentIntent(tap);
        manager().notify(NOTIFICATION_ID, b.build());
        ret.put("shown", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        manager().cancel(NOTIFICATION_ID);
        call.resolve();
    }

    private void ensureAlertChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel ch = new NotificationChannel(ALERT_CHANNEL, "Workout alerts", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("Sound and buzz when your rest is over, at each interval switch and each warm-up move");
            ch.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION),
                new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION_EVENT).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            ch.enableVibration(true);
            ch.setVibrationPattern(new long[] { 0, 400, 150, 400 });
            ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            ch.setShowBadge(false);
            manager().createNotificationChannel(ch);
        }
    }

    private void clearPending() {
        for (Runnable r : pending) handler.removeCallbacks(r);
        pending.clear();
        if (wake != null && wake.isHeld()) { try { wake.release(); } catch (Exception e) { } }
        wake = null;
    }

    private void fireAlert(String title, String text) {
        if (!allowed()) return;
        ensureAlertChannel();
        Context ctx = getContext();
        Intent open = ctx.getPackageManager().getLaunchIntentForPackage(ctx.getPackageName());
        PendingIntent tap = null;
        if (open != null) {
            open.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            tap = PendingIntent.getActivity(ctx, 1, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        }
        NotificationCompat.Builder b = new NotificationCompat.Builder(ctx, ALERT_CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_timer)
            .setContentTitle(title)
            .setAutoCancel(true)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setDefaults(NotificationCompat.DEFAULT_SOUND | NotificationCompat.DEFAULT_VIBRATE)
            .setVibrate(new long[] { 0, 400, 150, 400 })
            .setTimeoutAfter(30000);
        if (text != null && !text.isEmpty()) b.setContentText(text);
        if (tap != null) b.setContentIntent(tap);
        manager().notify(ALERT_ID, b.build());
    }

    /** alerts: [{ at: ms, title, text }]. Replaces any alerts set before. */
    @PluginMethod
    public void alerts(PluginCall call) {
        JSArray list = call.getArray("list");
        clearPending();
        long now = System.currentTimeMillis(), last = 0;
        if (list != null) {
            for (int i = 0; i < list.length() && i < 200; i++) {
                JSONObject a = list.optJSONObject(i);
                if (a == null) continue;
                long at = a.optLong("at", 0);
                if (at <= now) continue;
                final String t = a.optString("title", "Time’s up"), x = a.optString("text", "");
                Runnable r = () -> fireAlert(t, x);
                pending.add(r);
                handler.postDelayed(r, at - now);
                last = Math.max(last, at);
            }
        }
        if (last > 0) {
            // Keep the CPU awake (screen can be off) until the last alert, at most an hour.
            PowerManager pm = (PowerManager) getContext().getSystemService(Context.POWER_SERVICE);
            wake = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "RecompLog:alerts");
            wake.setReferenceCounted(false);
            wake.acquire(Math.min(last - now + 5000, 3600000L));
            Runnable done = this::clearPending;
            pending.add(done);
            handler.postDelayed(done, last - now + 4000);
        }
        call.resolve();
    }

    /** Cancels alerts still to come, and clears the last one shown (e.g. the app came back on screen). */
    @PluginMethod
    public void alertsCancel(PluginCall call) {
        clearPending();
        if (!Boolean.FALSE.equals(call.getBoolean("clear", true))) manager().cancel(ALERT_ID);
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
