import { useEffect } from 'react'
import { useOdo } from '../modules/odo/OdoContext'
import { nextCheckDue } from '../modules/odo/logic'
import { isNative, scheduleAlarms, clearDelivered } from './odoNative'

// Alarmy kontroli ciśnienia planowane przez Androida.
// Po każdej zmianie rot (kontrola, PRACA, wyjście, „Odłóż 1 min”, przejęcie) lista jest wysyłana od nowa,
// więc Android zna zawsze aktualny termin kolejnej kontroli każdej roty – nawet gdy aplikacja
// jest w tle, ekran zgaszony albo program zamknięty. Alarm na ekranie aplikacji (AlarmHost) działa dalej.
export default function NativeAlarmSync() {
  const { action, rotas, settings } = useOdo()

  useEffect(() => {
    if (!isNative) return
    const title = action?.exercise ? 'ĆWICZENIE – KONTROLA CIŚNIENIA' : 'KONTROLA CIŚNIENIA'
    const alarms = rotas
      .map((r) => ({ rota: r, at: nextCheckDue(r, settings.intervalMin) }))
      .filter((x) => x.at !== null)
      .map(({ rota, at }) => ({
        id: Number(rota.id) || hash(String(rota.id)),
        at,
        title,
        body: `${rota.label}${rota.members?.filter(Boolean).length ? ` (${rota.members.filter(Boolean).join(', ')})` : ''} – czas na kontrolę ciśnienia`,
      }))
    scheduleAlarms(alarms)
  }, [action, rotas, settings.intervalMin])

  // Po powrocie do aplikacji alarm prowadzi sama aplikacja – systemowy dzwonek milknie
  useEffect(() => {
    if (!isNative) return
    const onVisible = () => {
      if (document.visibilityState === 'visible') clearDelivered()
    }
    onVisible()
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [])

  return null
}

function hash(s) {
  let h = 0
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0
  return Math.abs(h)
}
