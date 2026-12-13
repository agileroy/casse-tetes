## 1. Accueil

- [x] 1.1 `src/ui/Hub.tsx` (accueil commun), `#/carres` pour l'ancien accueil, liens de retour, marque « Casse-têtes ». Vérification : scénarios de la spec `accueil-casse-tetes`.

## 2. Écran de jeu

- [x] 2.1 `src/game/layout.ts` : dispositions bande, anneau et anneau égal ; conversions entre zone et table. Vérification : 6 tests verts (zones sans chevauchement ni avec le trou, zones et pseudos dans la vue, sa zone la plus grande, aller-retour des conversions).
- [x] 2.2 `src/ui/Table.tsx` : choix de la disposition selon la largeur, rendu, glisser, don, retour au centre, barre d'outils compacte. Vérification : `dev/e2e.py` à 1400 px (anneau, 23 vérifications, aucune écriture refusée) et `dev/e2e-test-mode.py` à 1400 px et 390 px (anneau et bande, table visible sans défiler).
- [x] 2.3 Mode test : pastilles 1 à 5 ; ligne de titre compacte. Vérification : capture à 390 px, table visible sans défiler.

## 3. Thème

- [x] 3.1 `src/styles.css` et polices (Kalam, Nunito et JetBrains Mono embarquées avec @fontsource, plus de dépendance à Google Fonts) : thème Atelier papier sur le jeu, l'animateur, le débrief et les mulets. Vérification : captures relues sur téléphone et ordinateur.

## 4. Publication

- [x] 4.1 Boîte à outils : la carte unique devient « Casse-têtes · seul ou en équipe » et ouvre l'accueil commun. Vérification : rendu de la page, compteurs inchangés.

## 5. Retours après la refonte

- [x] 5.1 Renommer le dépôt en `casse-tetes` (adresse https://agileroy.github.io/casse-tetes/, sans redirection) et mettre à jour les liens : `vite.config.ts`, README, kit PDF, config OpenSpec, parcours de test, `wip-limit-game`, boîte à outils. Vérification : site publié à la nouvelle adresse.
- [x] 5.2 Mulets : les cartes ne sont plus déplacées après la réussite (bug reproduit : remise « à l'endroit » au centre) ; ombre des cartes calculée hors rotation. Vérification : capture avant et après la réussite, `dev/e2e-mulets.py` vert.
- [x] 5.3 Fête de fin (`src/ui/celebrate.tsx`) : confettis de papier, air de victoire synthétisé, bouton son mémorisé, respect de « réduire les animations ». Vérification : 70 confettis puis plus aucun après 4 s, choix du son mémorisé, aucune erreur ; parcours `dev/e2e.py` et `dev/e2e-mulets.py` verts.
- [x] 5.4 Rappel des règles en pastilles sur l'écran de jeu (partie et mode test) ; suppression du trou et de la mention « rien au centre ». Vérification : captures à 390 et 1400 px, table visible sans défiler, `dev/e2e.py` et `dev/e2e-test-mode.py` verts.
