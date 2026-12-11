import { useCallback, useEffect, useState } from 'react'
import { BellOff } from 'lucide-react'
import { Btn } from '../components/ui'
import { alarmStatus, requestNotificationPermission, openAlarmSettings, testNativeAlarm } from './odoNative'

// Uprawnienia alarmów w wersji APK. Prośba o zgodę tylko świadomie, przyciskiem – nigdy w trakcie wpisu roty.
export function useAlarmStatus() {
  const [st, setSt] = useState(null)
  const refresh = useCallback(async () => setSt(await alarmStatus()), [])
  useEffect(() => {
    refresh()
    // po powrocie z ustawień Androida
    const onVisible = () => document.visibilityState === 'visible' && refresh()
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [refresh])
  return [st, refresh]
}

const alarmsOk = (st) => st && st.notifications === 'granted' && st.exact

/** Przycisk w pasku ODO – tylko gdy alarmy w tle nie zadziałają. */
export function NativeAlarmHint() {
  const [st, refresh] = useAlarmStatus()
  if (!st || alarmsOk(st)) return null
  const fix = async () => {
    if (st.notifications !== 'granted') {
      if (st.notifications === 'denied') await openAlarmSettings('notifications')
      else await requestNotificationPermission()
    } else if (!st.exact) await openAlarmSettings('exact')
    refresh()
  }
  return (
    <Btn variant="warn" onClick={fix} aria-label="Włącz alarmy" title="Alarmy w tle wyłączone – gdy aplikacja jest w tle, alarm kontroli nie dotrze.">
      <BellOff size={22} /> <span className="hidden xl:inline">Alarmy</span>
    </Btn>
  )
}

/** Sekcja w ustawieniach ODO: stan każdego uprawnienia i przycisk naprawy. */
export function NativeAlarmSettings() {
  const [st, refresh] = useAlarmStatus()
  if (!st) return null
  const rows = [
    {
      ok: st.notifications === 'granted',
      okText: 'Powiadomienia alarmów: włączone.',
      badText: 'Powiadomienia alarmów: WYŁĄCZONE – w tle alarm nie dotrze.',
      btn: st.notifications === 'denied' ? 'Otwórz ustawienia' : 'Włącz',
      fix: () => (st.notifications === 'denied' ? openAlarmSettings('notifications') : requestNotificationPermission()),
    },
    {
      ok: st.exact,
      okText: 'Alarmy na dokładną godzinę: włączone.',
      badText: 'Alarmy na dokładną godzinę: WYŁĄCZONE – alarm może się spóźnić.',
      btn: 'Otwórz ustawienia',
      fix: () => openAlarmSettings('exact'),
    },
    {
      ok: st.fullScreen,
      okText: 'Alarm na zablokowanym ekranie: włączony (otwiera aplikację).',
      badText: 'Alarm na zablokowanym ekranie: wyłączony – będzie tylko dźwięk i powiadomienie.',
      btn: 'Otwórz ustawienia',
      fix: () => openAlarmSettings('fullScreen'),
    },
    {
      ok: st.batteryUnrestricted,
      okText: 'Oszczędzanie baterii: bez ograniczeń dla ODO.',
      badText: 'Oszczędzanie baterii może usypiać ODO – ustaw „Bez ograniczeń”.',
      btn: 'Otwórz ustawienia',
      fix: () => openAlarmSettings('battery'),
    },
  ]
  return (
    <div className="flex flex-col gap-2 border-t-2 border-line pt-3" data-alarmy-natywne>
      {rows.map((r, i) => (
        <div key={i} className="flex flex-wrap items-center gap-3">
          <span className={`mr-auto text-sm font-bold ${r.ok ? 'text-ok' : 'text-warn'}`}>{r.ok ? `✓ ${r.okText}` : `! ${r.badText}`}</span>
          {!r.ok && <Btn onClick={async () => (await r.fix(), refresh())}>{r.btn}</Btn>}
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <Btn onClick={testNativeAlarm}>Test alarmu Androida</Btn>
        <span className="text-sm text-muted">Gra głośnością „Alarm” Androida, nawet przy wyciszonym tablecie. Zatrzymaj, stukając powiadomienie.</span>
      </div>
    </div>
  )
}
