# ODO KDR – aplikacja Android

Sam moduł **Kontrola rot ODO** (zarządzanie powietrzem wg WSZP) z Asystenta KDR, jako aplikacja Android (APK).
Kod ODO pochodzi z [asystent-kdr](https://github.com/jureckislawomir-ctrl/asystent-kdr) (wersja 0.4.0, Krok 2 + 2B);
tamto repozytorium rozwija się dalej osobno.

## Co daje wersja APK ponad PWA
- **Alarm kontroli planuje Android** (`AlarmManager.setAlarmClock`) – dzwoni przy zgaszonym ekranie, w innej aplikacji,
  po zamknięciu ODO i po restarcie tabletu. Dźwięk głośnością „Alarm”, powtarzany do reakcji; otwiera ODO na zablokowanym ekranie.
- Ekran zawsze włączony (flaga okna Androida), przycisk „Wstecz” nie zamyka aplikacji.
- **Przekazanie kontroli**: kod QR (jak w Kroku 2B, ten sam format `KDR1` – zgodny z PWA) albo plikiem
  („Wyślij plikiem” → Quick Share / Bluetooth / kabel; „Wczytaj z pliku” na tablecie przejmującym).

## Instalacja na tablecie
Najnowsza wersja: **Releases → ODO-KDR.apk** (`/releases/latest/download/ODO-KDR.apk`).
Otwórz plik na tablecie, zezwól na instalację z tego źródła. Kolejne wersje instalują się na poprzednią – dane zostają.
Po pierwszym uruchomieniu: ODO → Ustawienia → sekcja alarmów – wszystkie wiersze powinny mieć ✓.

## Budowa
Push do `main` → GitHub Actions (`.github/workflows/apk.yml`): testy logiki WSZP i QR → `vite build` → `cap sync` → Gradle → wydanie.
Podpis: sekret `KEYSTORE_PASSWORD` (ustala właściciel repo); klucz powstaje przy pierwszej budowie, w repo tylko zaszyfrowany
(`android/keystore/odo-kdr.jks.enc`). Utrata hasła = kolejne wersje trzeba instalować po odinstalowaniu starej (utrata danych).

Lokalnie (bez Androida): `npm run dev` / `npm run verify` – aplikacja działa w przeglądarce, część natywna to atrapy.
Kod natywny: `android/app/src/main/java/pl/kdr/odo/` (wtyczka `OdoAlarm`), most JS: `src/native/`.
