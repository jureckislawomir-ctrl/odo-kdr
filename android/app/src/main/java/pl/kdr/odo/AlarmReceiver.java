package pl.kdr.odo;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Termin kontroli ciśnienia – dzwonek systemowy, chyba że aplikacja jest właśnie na ekranie. */
public class AlarmReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context ctx, Intent intent) {
        int id = intent.getIntExtra("id", 0);
        AlarmScheduler.markFired(ctx, id);
        if (MainActivity.inForeground) return; // alarm na ekranie prowadzi aplikacja
        AlarmNotifier.show(ctx, id, intent.getStringExtra("title"), intent.getStringExtra("body"));
    }
}
