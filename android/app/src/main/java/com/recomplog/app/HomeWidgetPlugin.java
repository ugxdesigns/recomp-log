package com.recomplog.app;

import android.content.Context;
import android.content.SharedPreferences;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Lets the web app update the home-screen widget's text. */
@CapacitorPlugin(name = "HomeWidget")
public class HomeWidgetPlugin extends Plugin {

    @PluginMethod
    public void setData(PluginCall call) {
        Context ctx = getContext();
        SharedPreferences.Editor e = ctx.getSharedPreferences(TodayWidgetProvider.PREFS, Context.MODE_PRIVATE).edit();
        for (String k : new String[] { "eyebrow", "title", "sub", "week", "streak", "action" }) {
            String v = call.getString(k);
            e.putString(k, v == null ? "" : v);
        }
        e.apply();
        TodayWidgetProvider.refreshAll(ctx);
        JSObject r = new JSObject();
        r.put("ok", true);
        call.resolve(r);
    }
}
