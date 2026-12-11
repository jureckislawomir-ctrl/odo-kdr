"""Tryb ćwiczeń w APK (zgłoszenie użytkownika 11.12, 1.0.2): przy ćwiczeniu tablica ODO (3 roty + RA) mieści się
na ekranie bez przewijania – znacznik ĆWICZENIE w nagłówku zamiast osobnego paska; „Zakończ” usuwa dane ćwiczenia.
Uruchom: python3 tools/check_exercise.py URL [katalog_zrzutów]"""
from e2e_common import *

SIZES = [(1280, 800), (1280, 720), (1280, 680), (800, 1280), (800, 1180)]

with sync_playwright() as p:
    b, ctx, page, errors = launch(p)
    page.goto(URL)
    fresh_odo(page)
    page.get_by_role("button", name="Rozpocznij ćwiczenie").click()
    wait_ok(lambda: page.locator("[data-cwiczenie]").count() == 1, "znacznik ĆWICZENIE w nagłówku")
    ok("ĆWICZENIE" in page.locator("header").first.inner_text(), "znacznik ma tekst, nie tylko kolor")
    page.get_by_role("button", name="Wyznacz RA", exact=True).click()
    dlg(page).get_by_placeholder("Ratownik 1").fill("Adam")
    dlg(page).get_by_placeholder("Ratownik 2").fill("Ola")
    dlg(page).get_by_role("button", name="WYZNACZ RA").click()
    page.get_by_role("dialog").wait_for(state="detached")
    for i, names in enumerate([["Michał", "Paweł"], ["Kuba", "Tomek"], ["Ewa", "Jan"]]):
        new_rota(page, names, [300, 290 - 10 * i])

    for w, h in SIZES:
        page.set_viewport_size({"width": w, "height": h})
        page.wait_for_timeout(300)
        bad = no_scroll(page)
        ok(not bad, f"ćwiczenie: tablica {w}×{h} bez przewijania {bad}")
        hb = page.locator("header").first.bounding_box()
        ok(hb and hb["height"] < 100, f"ćwiczenie: nagłówek w jednej linii {w}×{h} ({hb and round(hb['height'])} px)")
        page.screenshot(path=f"{OUT}/cwiczenie-{w}x{h}.png")

    page.set_viewport_size({"width": 1280, "height": 800})
    page.get_by_role("button", name="Zakończ").click()
    dlg(page).get_by_role("button", name=re.compile("ZAKOŃCZ I USUŃ DANE ĆWICZENIA")).click()
    wait_ok(lambda: page.locator("article[data-rota]").count() == 0 and page.locator("[data-cwiczenie]").count() == 0,
            "po zakończeniu ćwiczenia: brak rot i znacznika")
    ok(not errors, f"brak błędów JS {errors}")
    b.close()
finish()
