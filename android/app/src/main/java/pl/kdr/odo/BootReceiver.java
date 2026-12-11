package pl.kdr.odo;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Po restarcie tabletu lub aktualizacji aplikacji Android kasuje alarmy – planujemy je od nowa. */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context ctx, Intent intent) {
        AlarmScheduler.rescheduleAll(ctx, 5_000);
    }
}
