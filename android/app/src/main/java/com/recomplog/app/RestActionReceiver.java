package com.recomplog.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** +15 s and Skip on the rest notification (on the phone or a paired watch). */
public class RestActionReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || intent.getAction() == null) return;
        RestTimerPlugin.fire(context, intent.getAction());
    }
}
