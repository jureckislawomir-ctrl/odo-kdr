package pl.kdr.odo;

import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    /** Czy aplikacja jest na ekranie – wtedy alarm prowadzi sama aplikacja (bez dzwonka systemowego). */
    static volatile boolean inForeground = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(OdoAlarmPlugin.class);
        super.onCreate(savedInstanceState);
        AlarmNotifier.ensureChannel(this);
        showOverLockIfAlarm(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        showOverLockIfAlarm(intent);
    }

    @Override
    public void onResume() {
        super.onResume();
        inForeground = true;
    }

    @Override
    public void onPause() {
        inForeground = false;
        // kontrola zaległa w chwili wyjścia z aplikacji – Android zadzwoni za chwilę
        AlarmScheduler.rescheduleAll(this, 5_000);
        super.onPause();
    }

    /** Otwarcie z alarmu: aplikacja pokazuje się na zablokowanym ekranie i włącza ekran. */
    private void showOverLockIfAlarm(Intent intent) {
        if (intent == null || !intent.getBooleanExtra(AlarmNotifier.EXTRA_FROM_ALARM, false)) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true);
            setTurnScreenOn(true);
        }
    }
}
