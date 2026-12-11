// Wersja APK: cała aplikacja jest w paczce instalacyjnej – zawsze działa bez sieci.
// Aktualizacja = instalacja nowego APK (dane zostają). Service Worker niepotrzebny.
export function usePwa() {
  return {
    devMode: false,
    swSupported: true,
    offlineReady: true,
    needRefresh: false,
    applyUpdate: () => {},
    postponeUpdate: () => {},
  }
}
