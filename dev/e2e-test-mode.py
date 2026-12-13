"""Parcours du mode test, sur le site construit (npm run build && npx vite preview).

python3 dev/e2e-test-mode.py [http://localhost:4173/jeu-5-carres/]
"""
import sys
import time

from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:4173/jeu-5-carres/"
WIDTH = int(sys.argv[2]) if len(sys.argv) > 2 else 1400
failures = 0


def check(cond, label):
    global failures
    print(("OK   " if cond else "ÉCHEC ") + label)
    if not cond:
        failures += 1


def mine(page):
    return page.locator(".piece.mine").count()


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width": WIDTH, "height": 1000 if WIDTH > 800 else 844})
    firebase_calls = []
    page.on("request", lambda r: firebase_calls.append(r.url) if any(h in r.url for h in ("firebase", "googleapis.com/identitytoolkit", "securetoken")) else None)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))

    page.goto(BASE + "#/test")
    page.locator(".table-wrap svg").wait_for()
    check(page.locator(".seat-pills").is_visible(), "pastilles des joueurs visibles")
    layout = page.locator(".table-wrap svg").get_attribute("data-layout")
    check(layout == ("ring" if WIDTH >= 820 else "band"), f"disposition {layout} pour {WIDTH} px")
    check(page.locator(".piece").count() == 15 and mine(page) == 3, "15 pièces, 3 manipulables pour le Joueur 1")
    check(page.get_by_role("button", name="Joueur 1").get_attribute("aria-pressed") == "true", "vue depuis le Joueur 1")

    # Don : lâcher une pièce du Joueur 1 sur la zone de gauche (Joueur 2)
    piece = page.locator(".piece.mine").first
    box = piece.bounding_box()
    sx, sy = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    # centre de la piece : on vise le centre de gravité via le SVG
    cx, cy = page.evaluate("""() => {
      const el = document.querySelector('.piece.mine');
      const pts = el.getAttribute('points').trim().split(' ').map(p => p.split(',').map(Number));
      let a = 0, x = 0, y = 0;
      for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; const f = x1 * y2 - x2 * y1; a += f; x += (x1 + x2) * f; y += (y1 + y2) * f; }
      const svg = el.ownerSVGElement, pt = svg.createSVGPoint(); pt.x = x / (3 * a); pt.y = y / (3 * a);
      const p = pt.matrixTransform(svg.getScreenCTM()); return [p.x, p.y];
    }""")
    gx, gy = page.evaluate("""() => { const svg = document.querySelector('.table-wrap svg'), r = svg.querySelector('rect[data-k="1"]'), pt = svg.createSVGPoint();
      pt.x = r.x.baseVal.value + r.width.baseVal.value / 2; pt.y = r.y.baseVal.value + r.height.baseVal.value / 2; const p = pt.matrixTransform(svg.getScreenCTM()); return [p.x, p.y]; }""")
    page.mouse.move(cx, cy)
    page.mouse.down()
    page.mouse.move(gx, gy, steps=12)
    page.mouse.up()
    time.sleep(0.3)
    check(mine(page) == 2, "après le don, le Joueur 1 a 2 pièces")
    check("4 pièces" in page.get_by_role("button", name="Joueur 2").get_attribute("aria-label"), "le compteur du Joueur 2 passe à 4")

    page.keyboard.press("2")
    time.sleep(0.2)
    check(page.get_by_role("button", name="Joueur 2").get_attribute("aria-pressed") == "true", "touche 2 : vue depuis le Joueur 2")
    check(mine(page) == 4, "le Joueur 2 a 4 pièces manipulables")
    check(page.locator(".zone-label", has_text="Joueur 2 (vous)").count() == 1, "la zone du Joueur 2 est en bas")
    page.screenshot(path=f"/tmp/test-mode-1-{WIDTH}.png")
    box = page.locator(".table-wrap").bounding_box()
    check(box["y"] + box["height"] <= page.viewport_size["height"], "table visible sans défiler")

    # Rien ne trahit un carré juste sans l'option
    check(page.locator(".zone.status-ok").count() == 0, "état des carrés masqué par défaut")

    page.get_by_role("button", name="Placer la solution").click()
    page.locator(".overlay", has_text="Bravo").wait_for(timeout=3000)
    check(True, "victoire après « Placer la solution »")
    page.screenshot(path="/tmp/test-mode-2.png")
    page.get_by_role("button", name="Voir le débrief").click()
    check(page.get_by_text("Débrief de la partie de test").is_visible(), "débrief affiché")
    check(page.get_by_role("cell", name="Joueur 1").is_visible(), "tableau des dons par joueur")
    page.screenshot(path="/tmp/test-mode-3.png", full_page=True)

    page.get_by_role("button", name="Nouvelle partie de test").click()
    time.sleep(0.2)
    check(mine(page) == 3 and page.locator(".overlay").count() == 0, "nouvelle partie : 3 pièces, pas de victoire")

    check(not firebase_calls, f"aucune requête Firebase ({len(firebase_calls)})")
    check(not errors, f"aucune erreur JavaScript {errors}")
    browser.close()

print("ÉCHECS :", failures)
sys.exit(1 if failures else 0)
