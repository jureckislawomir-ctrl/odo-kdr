package pl.kdr.odo;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ContentResolver;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

/**
 * Powiadomienie alarmu kontroli: kanał alarmowy (głośność „Alarm”, nie multimediów),
 * dźwięk powtarzany do reakcji (FLAG_INSISTENT), wibracja, otwarcie aplikacji na pełnym ekranie.
 */
public final class AlarmNotifier {

    static final String CHANNEL = "odo_alarm_v1";
    static final String EXTRA_FROM_ALARM = "pl.kdr.odo.FROM_ALARM";
    private static final long[] VIBRATION = {0, 500, 150, 500, 150, 500, 600};

    private AlarmNotifier() {}

    static Uri soundUri(Context ctx) {
        return Uri.parse(ContentResolver.SCHEME_ANDROID_RESOURCE + "://" + ctx.getPackageName() + "/" + R.raw.odo_alarm);
    }

    public static void ensureChannel(Context ctx) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = ctx.getSystemService(NotificationManager.class);
        if (nm == null || nm.getNotificationChannel(CHANNEL) != null) return;
        NotificationChannel ch = new NotificationChannel(CHANNEL, "Alarmy kontroli ciśnienia ODO", NotificationManager.IMPORTANCE_HIGH);
        ch.setDescription("Termin kontroli ciśnienia roty w strefie. Nie wyłączaj.");
        ch.setSound(soundUri(ctx), new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build());
        ch.enableVibration(true);
        ch.setVibrationPattern(VIBRATION);
        ch.enableLights(true);
        ch.setBypassDnd(true);
        ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(ch);
    }

    public static void show(Context ctx, int id, String title, String body) {
        ensureChannel(ctx);
        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        open.putExtra(EXTRA_FROM_ALARM, true);
        PendingIntent pi = PendingIntent.getActivity(ctx, id, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        NotificationCompat.Builder b = new NotificationCompat.Builder(ctx, CHANNEL)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle(title == null || title.isEmpty() ? "KONTROLA CIŚNIENIA" : title)
            .setContentText(body)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setSound(soundUri(ctx), android.media.AudioManager.STREAM_ALARM)
            .setVibrate(VIBRATION)
            .setContentIntent(pi)
            .setFullScreenIntent(pi, true)
            .setAutoCancel(true)
            .setOngoing(true);
        Notification n = b.build();
        n.flags |= Notification.FLAG_INSISTENT; // dzwoni do skutku
        try {
            NotificationManagerCompat.from(ctx).notify(id, n);
        } catch (SecurityException e) {
            // brak zgody na powiadomienia – ostrzeżenie widać w aplikacji (przycisk „Alarmy”)
        }
    }

    public static void clearAll(Context ctx) {
        NotificationManagerCompat.from(ctx).cancelAll();
    }
}
