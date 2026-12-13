"""Parcours complet à 7 navigateurs sur le faux serveur (npm run fake-server + npm run dev:fake).

python3 dev/e2e.py  → captures dans /tmp/e2e-*.png
"""
import json
import sys
import time

from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:5173/jeu-5-carres/"

# Centres de gravité des pièces dans leur carré (repris de src/geometry/pieces.ts)
OUTLINES = {
    "1a": [(0, 0), (6, 0), (0, 6)], "1b": [(6, 6), (12, 6), (12, 12), (6, 12)],
    "1c": [(6, 0), (12, 0), (12, 6), (6, 6), (6, 12), (0, 12), (0, 6)],
    "2a": [(0, 0), (6, 0), (6, 6), (0, 12)], "2b": [(6, 0), (12, 0), (12, 12), (6, 6)], "2c": [(0, 12), (6, 6), (12, 12)],
    "3a": [(0, 0), (12, 0), (0, 12)], "3b": [(12, 0), (12, 6), (6, 12), (0, 12)], "3c": [(12, 6), (12, 12), (6, 12)],
    "4a": [(0, 0), (6, 0), (0, 6)], "4b": [(12, 6), (12, 12), (6, 12)], "4c": [(6, 0), (12, 0), (12, 6), (6, 12), (0, 12), (0, 6)],
    "5a": [(0, 0), (6, 0), (0, 12)], "5b": [(6, 0), (6, 12), (0, 12)], "5c": [(6, 0), (12, 0), (12, 12), (6, 12)],
}


def centroid(p):
    a = cx = cy = 0
    for i in range(len(p)):
        x1, y1 = p[i]
        x2, y2 = p[(i + 1) % len(p)]
        f = x1 * y2 - x2 * y1
        a += f
        cx += (x1 + x2) * f
        cy += (y1 + y2) * f
    a /= 2
    return cx / (6 * a), cy / (6 * a)


def admin(page, op, path, value=None):
    msg = {"op": op, "path": path}
    if value is not None or op == "admin-set":
        msg["value"] = value
    return page.evaluate("m => window.__fake.call(m)", msg)


def zone_to_client(page, x, y, k=0):
    """Point (x, y) d'une zone (k = 0 : sa propre zone) → coordonnées écran."""
    return page.evaluate(
        """([x, y, k]) => {
          const svg = document.querySelector('.table-wrap svg');
          const r = svg.querySelector(`rect[data-k="${k}"]`);
          const s = r.width.baseVal.value / 54;
          const pt = svg.createSVGPoint();
          pt.x = r.x.baseVal.value + x * s; pt.y = r.y.baseVal.value + y * s;
          const p = pt.matrixTransform(svg.getScreenCTM());
          return [p.x, p.y];
        }""",
        [x, y, k],
    )


def center_client(page):
    """Centre de la table (le trou de l'anneau, ou le vide entre les vignettes et sa zone)."""
    return page.evaluate(
        """() => {
          const svg = document.querySelector('.table-wrap svg');
          const h = svg.querySelector('ellipse.table-hole');
          const pt = svg.createSVGPoint();
          if (h) { pt.x = h.cx.baseVal.value; pt.y = h.cy.baseVal.value; }
          else { const r = svg.querySelector('rect[data-k="0"]'); pt.x = r.x.baseVal.value + 2; pt.y = r.y.baseVal.value - 5; }
          const p = pt.matrixTransform(svg.getScreenCTM());
          return [p.x, p.y];
        }"""
    )


def check(cond, label):
    print(("OK   " if cond else "ÉCHEC ") + label)
    if not cond:
        global failures
        failures += 1


failures = 0

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    ctx = browser.new_context(viewport={"width": 1400, "height": 950})
    anim = ctx.new_page()
    errors = []
    anim.on("pageerror", lambda e: errors.append(str(e)))
    anim.goto(BASE + "?uid=anim#/carres")
    anim.get_by_role("button", name="Créer une salle").click()
    anim.wait_for_url("**#/a/*")
    code = anim.url.split("#/a/")[1]
    print("Salle", code)

    players = []
    for i in range(6):
        p = ctx.new_page()
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.goto(BASE + f"?uid=p{i}#/r/{code}")
        p.get_by_label("Il sera visible").fill(f"Joueur {i}")
        p.get_by_role("button", name="Entrer dans la salle").click()
        p.get_by_text("Bienvenue").wait_for()
        players.append(p)

    # Pseudo déjà pris
    dup = ctx.new_page()
    dup.goto(BASE + f"?uid=dup#/r/{code}")
    dup.get_by_label("Il sera visible").fill("joueur 0")
    dup.get_by_role("button", name="Entrer dans la salle").click()
    check(dup.get_by_text("Ce pseudo est déjà pris").is_visible(), "pseudo déjà pris refusé")
    dup.close()

    anim.get_by_role("button", name="Former les équipes").click()
    anim.get_by_text("Équipe 1").first.wait_for()
    anim.screenshot(path="/tmp/e2e-1-lobby.png", full_page=True)
    room = admin(anim, "admin-get", f"fsRooms/{code}")["value"]
    team = room["teams"]["t0"]
    check(len(team["seats"]) == 5 and len(team["observers"]) == 1, "1 équipe de 5 et 1 observateur")
    seat_of = {uid: s for uid, s in team["members"].items()}
    obs_uid = list(team["observers"].keys())[0]

    anim.get_by_role("button", name="Démarrer la partie").click()
    for p in players:
        p.locator(".table-wrap svg").wait_for()
    time.sleep(0.5)
    pieces = admin(anim, "admin-get", f"fsBoards/{code}/t0/pieces")["value"]
    check(len(pieces) == 15, "15 pièces distribuées")
    hands = {}
    for pid, st in pieces.items():
        hands.setdefault(st["owner"], []).append(pid)
    check(all(len(h) == 3 for h in hands.values()), "3 pièces par joueur")

    # Joueur assis à la place 0
    uid0 = team["seats"]["0"]
    p0 = players[int(uid0[1:])]
    p0.screenshot(path="/tmp/e2e-2-table.png")
    check(p0.locator(".piece.mine").count() == 3, "le joueur peut saisir ses 3 pièces, pas les autres")

    # Déplacer une pièce
    pid = hands[0][0]
    st = pieces[pid]
    sx, sy = zone_to_client(p0, st["x"], st["y"])
    tx, ty = zone_to_client(p0, 27, 15)
    p0.mouse.move(sx, sy)
    p0.mouse.down()
    p0.mouse.move((sx + tx) / 2, (sy + ty) / 2, steps=5)
    p0.mouse.move(tx, ty, steps=5)
    p0.mouse.up()
    time.sleep(0.6)
    moved = admin(anim, "admin-get", f"fsBoards/{code}/t0/pieces/{pid}")["value"]
    check(abs(moved["x"] - 27) < 1.5 and abs(moved["y"] - 15) < 1.5, f"déplacement enregistré ({moved['x']:.1f}, {moved['y']:.1f})")

    # Pivoter de 45° et retourner avec les boutons
    rot0 = moved["rot"]
    p0.get_by_role("button", name="↻ 45°").click()
    p0.get_by_role("button", name="Retourner").click()
    time.sleep(0.5)
    turned = admin(anim, "admin-get", f"fsBoards/{code}/t0/pieces/{pid}")["value"]
    check(abs(((turned["rot"] - rot0) % 360) - 45) < 1e-6 and turned["flip"] != moved["flip"], "rotation de 45° et retournement")

    # Le joueur suivant (place 1) voit le mouvement dans la zone de p0 ; il ne peut pas toucher la pièce
    uid1 = team["seats"]["1"]
    p1 = players[int(uid1[1:])]
    check(p1.locator(".piece.mine").count() == 3, "le coéquipier n'a la main que sur ses pièces")

    # Don : glisser la pièce sur la zone de gauche (place 1 vue depuis la place 0)
    sx, sy = zone_to_client(p0, turned["x"], turned["y"])
    gx, gy = zone_to_client(p0, 27, 15, k=1)
    p0.mouse.move(sx, sy)
    p0.mouse.down()
    p0.mouse.move(gx, gy, steps=12)
    p0.screenshot(path="/tmp/e2e-3-don.png")
    p0.mouse.up()
    time.sleep(0.8)
    given = admin(anim, "admin-get", f"fsBoards/{code}/t0")["value"]
    check(given["pieces"][pid]["owner"] == 1, "la pièce donnée appartient à la place 1")
    evs = list((given.get("events") or {}).values())
    check(any(e["type"] == "give" and e["seat"] == 0 and e["to"] == 1 for e in evs), "événement de don enregistré")
    check(p0.locator(".piece.mine").count() == 2 and p1.locator(".piece.mine").count() == 4, "le donneur a 2 pièces, le receveur 4")

    # Lâcher dans le vide : retour à la place
    pid2 = hands[0][1]
    st2 = admin(anim, "admin-get", f"fsBoards/{code}/t0/pieces/{pid2}")["value"]
    sx, sy = zone_to_client(p0, st2["x"], st2["y"])
    vx, vy = center_client(p0)  # centre vide de la table
    p0.mouse.move(sx, sy)
    p0.mouse.down()
    p0.mouse.move(vx, vy, steps=8)
    p0.mouse.up()
    time.sleep(0.6)
    back = admin(anim, "admin-get", f"fsBoards/{code}/t0/pieces/{pid2}")["value"]
    check(abs(back["x"] - st2["x"]) < 1e-6 and abs(back["y"] - st2["y"]) < 1e-6 and back["owner"] == 0, "pièce lâchée au centre : retour à sa place")

    # Observateur : aucune pièce saisissable
    pobs = players[int(obs_uid[1:])]
    check(pobs.locator(".piece.mine").count() == 0, "l'observateur ne peut rien saisir")
    check(pobs.get_by_text("Observateur").is_visible(), "l'observateur est signalé comme tel")

    # Pause
    anim.get_by_role("button", name="Pause").click()
    time.sleep(0.4)
    check(p0.locator(".overlay", has_text="Pause").is_visible(), "bandeau Pause chez les joueurs")
    anim.get_by_role("button", name="Reprendre").click()
    time.sleep(0.4)

    # 4 carrés justes sur 5 : rien ne doit apparaître chez les joueurs
    solved = {}
    for s in range(5):
        for pid_ in [k for k in OUTLINES if k.startswith(str(s + 1))]:
            hx, hy = centroid(OUTLINES[pid_])
            solved[pid_] = {"owner": s, "x": 27 + hx - 6, "y": 15 + hy - 6, "rot": 0, "flip": False,
                            "shade": pieces[pid_]["shade"], "z": 1}
    almost = json.loads(json.dumps(solved))
    almost["5c"]["x"] += 3  # le carré de la place 4 n'est pas fini
    admin(anim, "admin-set", f"fsBoards/{code}/t0/pieces", almost)
    time.sleep(2)
    p0.screenshot(path="/tmp/e2e-4-presque.png")
    check(p0.locator(".overlay").count() == 0, "4 carrés sur 5 : aucun message chez les joueurs")
    check(p0.locator(".zone.status-ok").count() == 0, "4 carrés sur 5 : aucun contour vert chez les joueurs")
    room = admin(anim, "admin-get", f"fsRooms/{code}")["value"]
    check("doneMs" not in room["teams"]["t0"], "pas de victoire déclarée")
    evs = list((admin(anim, "admin-get", f"fsBoards/{code}/t0/events")["value"] or {}).values())
    check(sum(1 for e in evs if e["type"] == "valid") >= 3, f"carrés justes notés pour le débrief ({sum(1 for e in evs if e['type'] == 'valid')})")

    # Animateur : option d'affichage de l'état des carrés
    anim.get_by_label("Afficher l’état des carrés").check()
    time.sleep(0.3)
    check(anim.locator(".zone.status-ok").count() == 4, "l'animateur voit 4 carrés justes avec l'option")
    anim.screenshot(path="/tmp/e2e-5-animateur.png", full_page=True)

    # Le dernier carré par un vrai glisser du joueur de la place 4 (aimantage bord à bord)
    uid4 = team["seats"]["4"]
    p4 = players[int(uid4[1:])]
    cur = admin(anim, "admin-get", f"fsBoards/{code}/t0/pieces/5c")["value"]
    sx, sy = zone_to_client(p4, cur["x"], cur["y"])
    tx, ty = zone_to_client(p4, cur["x"] - 3 + 0.5, cur["y"] - 0.4)  # lâché à peu près au bon endroit
    p4.mouse.move(sx, sy)
    p4.mouse.down()
    p4.mouse.move(tx, ty, steps=10)
    p4.mouse.up()
    p0.locator(".overlay", has_text="Bravo").wait_for(timeout=5000)
    check(True, "victoire affichée à toute l'équipe après l'aimantage du dernier carré")
    p0.screenshot(path="/tmp/e2e-6-victoire.png")
    room = admin(anim, "admin-get", f"fsRooms/{code}")["value"]
    check("doneMs" in room["teams"]["t0"], f"victoire enregistrée ({room['teams']['t0'].get('doneMs')} ms)")

    anim.get_by_role("button", name="Terminer la partie").click()
    players[0].get_by_role("heading", name="Débrief").wait_for()
    players[0].screenshot(path="/tmp/e2e-7-debrief.png", full_page=True)
    check(players[0].get_by_text("Réussi").first.is_visible(), "débrief visible des joueurs")

    denied = admin(anim, "admin-get", "")["denied"]
    print("Écritures refusées par les règles :", denied)
    print("Erreurs JavaScript :", errors or "aucune")
    browser.close()

print("ÉCHECS :", failures)
sys.exit(1 if failures else 0)
