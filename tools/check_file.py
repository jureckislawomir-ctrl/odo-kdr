"""APK: przekazanie kontroli ODO PLIKIEM (zapas dla QR) między dwoma tabletami.
A: 2 roty + RA → „Przekaż kontrolę” → „Wyślij plikiem” (w przeglądarce: pobranie pliku).
B (bez aparatu, tryb samolotowy): „Przejmij” → „Wczytaj z pliku” → PRZEJMIJ → te same roty, NAJNIŻSZE, WYCOFAJ.
Uruchom: python3 tools/check_file.py URL [katalog_zrzutów]"""
import tempfile
from e2e_common import *

TMP = tempfile.mkdtemp(prefix="kdr-plik-")


def board(page):
    return sorted(card_vals(page, l) + (l,) for l in page.locator("article[data-rota]").evaluate_all("els => els.map(e => e.dataset.rota)"))


with sync_playwright() as p:
    bA, ctxA, A, errA = launch(p)
    A.goto(URL)
    fresh_odo(A)
    new_rota(A, ["Michał", "Paweł"], [300, 290])
    new_rota(A, ["Jan", "Ola"], [280, 300])
    before = board(A)
    ok(len(before) == 2, f"A: 2 roty na tablicy ({before})")

    A.get_by_role("button", name="Przekaż kontrolę", exact=True).click()
    with A.expect_download() as dl:
        dlg(A).get_by_role("button", name="Wyślij plikiem").click()
    path = f"{TMP}/{dl.value.suggested_filename}"
    dl.value.save_as(path)
    ok(dl.value.suggested_filename.startswith("ODO-przekazanie-") and path.endswith(".txt"), f"A: plik przekazania ({dl.value.suggested_filename})")
    lines = [l for l in open(path, encoding="utf-8").read().splitlines() if l]
    ok(lines and all(l.startswith("KDR1:") for l in lines), f"A: plik zawiera kody KDR1 ({len(lines)})")

    # B – bez aparatu (np. pęknięta szybka), tryb samolotowy
    bB, ctxB, B, errB = launch(p)
    B.goto(URL)
    fresh_odo(B)
    ctxB.set_offline(True)
    B.get_by_role("button", name="Przejmij kontrolę z innego tabletu (QR)").click()
    B.locator("[data-plik-przekazania]").set_input_files(path)
    wait_ok(lambda: dlg(B).locator("[data-przejecie-podsumowanie]").count() == 1, "B: plik odczytany – podsumowanie przed przejęciem", 8000)
    dlg(B).get_by_role("button", name="PRZEJMIJ").click()
    B.get_by_role("dialog").wait_for(state="detached", timeout=10000)
    wait_ok(lambda: board(B) == before, f"B: roty identyczne jak na A\n     A={before}", 8000)

    # obcy plik – czytelny komunikat, bez przejęcia
    bad = f"{TMP}/obcy.txt"
    open(bad, "w").write("to nie jest plik ODO\n")
    bC, ctxC, C, errC = launch(p)
    C.goto(URL)
    fresh_odo(C)
    C.get_by_role("button", name="Przejmij kontrolę z innego tabletu (QR)").click()
    C.locator("[data-plik-przekazania]").set_input_files(bad)
    wait_ok(lambda: "Nie udało się odczytać pliku" in dlg(C).inner_text(), "C: obcy plik odrzucony z komunikatem")
    ok(C.locator("article[data-rota]").count() == 0, "C: nic nie przejęto")

    ok(not errA and not errB and not errC, f"brak błędów JS ({errA + errB + errC})")
    for b in (bA, bB, bC):
        b.close()
finish()
