// Most do natywnej części aplikacji Android (wtyczka OdoAlarm w android/app/src/main/java/pl/kdr/odo).
// W przeglądarce (testy, podgląd) wszystkie funkcje są bezpiecznymi atrapami – aplikacja działa jak PWA.
import { Capacitor, registerPlugin } from '@capacitor/core'

export const isNative = Capacitor.isNativePlatform()
const OdoAlarm = registerPlugin('OdoAlarm')

const safe = async (fn, fallback) => {
  if (!isNative) return fallback
  try {
    return await fn()
  } catch {
    return fallback
  }
}

/**
 * Lista alarmów kontroli planowanych przez Androida (AlarmManager.setAlarmClock – budzi tablet,
 * działa przy zgaszonym ekranie, w innej aplikacji i po zamknięciu programu).
 * Każde wywołanie zastępuje poprzednią listę.
 * @param {{id:number, at:number, title:string, body:string}[]} alarms
 */
export const scheduleAlarms = (alarms) => safe(() => OdoAlarm.schedule({ alarms }), null)

/** Wycisza i usuwa wyświetlone alarmy systemowe (po powrocie do aplikacji – dalej alarmuje sama aplikacja). */
export const clearDelivered = () => safe(() => OdoAlarm.clearDelivered(), null)

/** Ekran zawsze włączony (FLAG_KEEP_SCREEN_ON) – pewniejsze niż Wake Lock w WebView. */
export const keepScreenOn = (on) => safe(() => OdoAlarm.keepScreenOn({ on }), null)

/**
 * Stan uprawnień alarmów: { notifications: 'granted'|'denied'|'prompt', exact: bool, fullScreen: bool }.
 * exact – alarmy na dokładną godzinę; fullScreen – alarm otwiera aplikację na zablokowanym ekranie.
 */
export const alarmStatus = () => safe(() => OdoAlarm.status(), null)
export const requestNotificationPermission = () => safe(() => OdoAlarm.requestNotifications(), null)
/** Otwiera ustawienia Androida: 'notifications' | 'exact' | 'fullScreen' | 'battery'. */
export const openAlarmSettings = (which) => safe(() => OdoAlarm.openSettings({ which }), null)
/** Odtwarza sygnał alarmu przez kanał alarmowy Androida (głośność „Alarm”) – test z ustawień. */
export const testNativeAlarm = () => safe(() => OdoAlarm.test(), null)
