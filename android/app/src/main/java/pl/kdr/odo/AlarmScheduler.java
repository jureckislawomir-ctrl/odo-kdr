package pl.kdr.odo;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Planowanie alarmów kontroli przez AlarmManager.setAlarmClock – budzi tablet z uśpienia (Doze)
 * i nie podlega limitom alarmów w tle. Lista alarmów jest w SharedPreferences, żeby przetrwała
 * zamknięcie aplikacji i restart tabletu.
 */
public final class AlarmScheduler {

    private static final String PREFS = "odo_alarms";
    private static final String KEY = "list";

    private AlarmScheduler() {}

    /** Zastępuje całą listę alarmów. Wpis: {id, at, title, body}. */
    public static synchronized void replaceAll(Context ctx, JSONArray alarms) {
        cancelStored(ctx);
        prefs(ctx).edit().putString(KEY, alarms.toString()).apply();
        for (int i = 0; i < alarms.length(); i++) {
            JSONObject a = alarms.optJSONObject(i);
            if (a != null) set(ctx, a, 0);
        }
    }

    /** Ponowne zaplanowanie zapisanej listy (restart tabletu, wyjście z aplikacji). Zaległe – za minDelayMs. */
    public static synchronized void rescheduleAll(Context ctx, long minDelayMs) {
        JSONArray list = stored(ctx);
        for (int i = 0; i < list.length(); i++) {
            JSONObject a = list.optJSONObject(i);
            if (a != null) set(ctx, a, minDelayMs);
        }
    }

    /** Usuwa alarm z listy po zadzwonieniu (żeby nie dzwonił drugi raz po restarcie). */
    public static synchronized void markFired(Context ctx, int id) {
        JSONArray list = stored(ctx);
        JSONArray left = new JSONArray();
        for (int i = 0; i < list.length(); i++) {
            JSONObject a = list.optJSONObject(i);
            if (a != null && a.optInt("id") != id) left.put(a);
        }
        prefs(ctx).edit().putString(KEY, left.toString()).apply();
    }

    public static boolean canExact(Context ctx) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return true;
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        return am != null && am.canScheduleExactAlarms();
    }

    private static void set(Context ctx, JSONObject a, long minDelayMs) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        int id = a.optInt("id");
        long at = a.optLong("at");
        long now = System.currentTimeMillis();
        if (minDelayMs > 0 && at < now + minDelayMs) at = now + minDelayMs;
        else if (at < now + 1_000) at = now + 1_000;

        PendingIntent fire = firePending(ctx, id, a.optString("title"), a.optString("body"));
        if (canExact(ctx)) {
            PendingIntent show = PendingIntent.getActivity(ctx, 0, new Intent(ctx, MainActivity.class),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, show), fire);
        } else {
            // bez zgody na dokładne alarmy – Android może przesunąć alarm (ostrzeżenie w ustawieniach ODO)
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, fire);
        }
    }

    private static void cancelStored(Context ctx) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        JSONArray list = stored(ctx);
        for (int i = 0; i < list.length(); i++) {
            JSONObject a = list.optJSONObject(i);
            if (a == null || am == null) continue;
            am.cancel(firePending(ctx, a.optInt("id"), "", ""));
        }
    }

    private static PendingIntent firePending(Context ctx, int id, String title, String body) {
        Intent i = new Intent(ctx, AlarmReceiver.class);
        i.setAction("pl.kdr.odo.ALARM");
        i.putExtra("id", id);
        i.putExtra("title", title);
        i.putExtra("body", body);
        return PendingIntent.getBroadcast(ctx, id, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static JSONArray stored(Context ctx) {
        try {
            return new JSONArray(prefs(ctx).getString(KEY, "[]"));
        } catch (Exception e) {
            return new JSONArray();
        }
    }

    private static SharedPreferences prefs(Context ctx) {
        return ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }
}
