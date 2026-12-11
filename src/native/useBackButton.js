import { useEffect, useRef } from 'react'
import { App } from '@capacitor/app'
import { isNative } from './odoNative'

// Przycisk „Wstecz” Androida: nigdy nie zamyka aplikacji w trakcie pracy.
// Przy blokadzie dotyku nic nie robi; bez blokady wraca w historii albo chowa aplikację w tło
// (alarmy kontroli i tak przyjdą – planuje je Android).
export function useBackButton(locked) {
  const lockedRef = useRef(locked)
  lockedRef.current = locked
  useEffect(() => {
    if (!isNative) return
    const sub = App.addListener('backButton', ({ canGoBack }) => {
      if (lockedRef.current) return
      if (canGoBack) window.history.back()
      else App.minimizeApp()
    })
    return () => {
      sub.then((s) => s.remove())
    }
  }, [])
}
