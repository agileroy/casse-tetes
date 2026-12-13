"""Parcours du casse-tête des mulets : python3 dev/e2e-mulets.py [base]"""
import sys
import time

from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:5173/"
failures = 0


def check(cond, label):
    global failures
    print(("OK   " if cond else "ÉCHEC ") + label)
    failures += 0 if cond else 1


def at(page, x, y):
    return page.evaluate("""([x, y]) => { const svg = document.querySelector('.mule-table svg'), pt = svg.createSVGPoint(); pt.x = x; pt.y = y;
      const p = pt.matrixTransform(svg.getScreenCTM()); return [p.x, p.y]; }""", [x, y])


def drag(page, a, b):
    ax, ay = at(page, *a)
    bx, by = at(page, *b)
    page.mouse.move(ax, ay)
    page.mouse.down()
    page.mouse.move(bx, by, steps=10)
    page.mouse.up()
    time.sleep(0.2)


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width": 1300, "height": 950})
    errors, firebase = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: firebase.append(r.url) if ("firebase" in r.url and "localhost" not in r.url) or "googleapis.com/identitytoolkit" in r.url else None)
    page.goto(BASE + "#/")
    page.get_by_role("link", name="Les mulets de Sam Loyd").click()
    page.locator(".mule-table svg").wait_for()
    page.screenshot(path="/tmp/mulets-1.png")
    check(page.locator("[data-piece]").count() == 3, "3 cartes sur la table")

    # Mauvaise tentative : les deux cartes dans le même sens, côte à côte
    drag(page, (70, 112), (70, 92))
    check(page.locator(".success-card").count() == 0, "pas de victoire avec les deux cartes dans le même sens")

    # Indice
    page.get_by_role("button", name="Un indice").click()
    check(page.locator("ol.rules-list li").count() == 1, "un indice affiché")

    # Tourner la carte du bas d'un demi-tour (sélection + touche E deux fois)
    x, y = at(page, 70, 92)
    page.mouse.click(x, y)
    time.sleep(0.2)
    # Demi-tour à la main : la poignée tourne autour du centre de la carte, lâchée à 4° du demi-tour
    import math
    hb = page.locator('circle[data-handle="muleB"]').bounding_box()
    hx, hy = hb["x"] + hb["width"] / 2, hb["y"] + hb["height"] / 2
    radius = math.hypot(hx - x, hy - y)
    a0 = math.atan2(hy - y, hx - x)
    page.mouse.move(hx, hy)
    page.mouse.down()
    for i in range(1, 25):
        a = a0 + math.radians(176) * i / 24
        page.mouse.move(x + radius * math.cos(a), y + radius * math.sin(a))
    page.mouse.up()
    time.sleep(0.2)
    rot = page.evaluate("""() => document.querySelector('[data-piece="muleB"]').getAttribute('transform')""")
    check("rotate(90)" in rot, f"rotation à la main, alignée sur l’angle droit ({rot})")
    # Les deux cartes l'une au-dessus de l'autre, par leur grand côté
    drag(page, (70, 92), (120, 45))
    drag(page, (40, 42), (91.5, 96))  # lâchée un peu à côté : aimantage
    # La bande : un quart de tour (double clic), puis sur la jonction
    rx, ry = at(page, 185, 78)
    page.mouse.dblclick(rx, ry)
    time.sleep(0.2)
    drag(page, (205, 78), (141, 71))
    page.get_by_text("Bravo, les deux cavaliers").wait_for(timeout=3000)
    time.sleep(0.8)
    check(True, "victoire : les deux cavaliers sont en selle")
    page.screenshot(path="/tmp/mulets-2.png")

    page.get_by_role("button", name="Recommencer").first.click()
    time.sleep(0.2)
    check(page.locator(".success-card").count() == 0, "recommencer remet les cartes au départ")
    check(page.get_by_role("button", name="Voir la solution").count() == 0, "pas de solution avant les indices")
    for _ in range(4):
        page.get_by_role("button", name="indice").click()
    page.get_by_role("button", name="Voir la solution").click()
    page.get_by_text("Voici la solution").wait_for(timeout=3000)
    check(True, "voir la solution")
    time.sleep(0.8)
    page.screenshot(path="/tmp/mulets-3.png")

    check(not firebase, f"aucune requête Firebase ({len(firebase)})")
    check(not errors, f"aucune erreur JavaScript {errors}")
    browser.close()

print("ÉCHECS :", failures)
sys.exit(1 if failures else 0)
