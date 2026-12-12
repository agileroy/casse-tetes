## 1. Socle

- [x] 1.1 Initialiser le projet Vite, React 18, TypeScript et Vitest, sur le modèle de `wip-limit-game` (scripts `dev`, `dev:emu`, `emulators`, `build`, `test`, `base` Vite `/jeu-5-carres/`). Vérification : `npm test` et `npm run build` passent sur le projet vide.
- [x] 1.2 Ajouter le workflow GitHub Actions : tests, build, publication GitHub Pages. Vérification : premier déploiement visible à l'adresse du jeu.

## 2. Géométrie (code pur)

- [x] 2.1 `src/geometry/pieces.ts` : les 15 pièces du tableau du design. Vérification : test « chaque carré d'origine a une aire de 144 et ses pièces ne se recouvrent pas ».
- [x] 2.2 `src/geometry/transform.ts` : polygone d'une pièce selon `x`, `y`, `rot`, `flip`. Vérification : tests de rotation, de miroir et d'aire conservée.
- [x] 2.3 `src/geometry/validate.ts` : reconnaissance d'un carré (aire, recouvrement, rectangle englobant minimal, remplissage) avec seuils centralisés. Vérification : un test par scénario de la spec `fin-de-partie`, plus les 5 carrés d'origine tournés de 0 à 359° par pas de 7°, avec et sans miroir.
- [x] 2.4 `src/geometry/deal.ts` : tirage des mains (3 pièces, jamais de carré) et des teintes (6 à 9 de chaque). Vérification : 1 000 tirages simulés selon la spec `table-de-jeu`.

## 3. Firebase

- [x] 3.1 Dans `wip-limit-game` : section `fsRooms` de `database.rules.json` selon le design, et tests de règles (écriture sur la pièce d'un autre refusée, don vers une autre équipe refusé, déplacement en pause refusé, changement de teinte refusé, tirage par un non-animateur refusé, sections `rooms` et `csRooms` inchangées). Vérification : tests verts dans `wip-limit-game` avant publication.
- [x] 3.2 `src/firebase.ts` et `src/room.ts` : connexion anonyme, émulateur, création de salle, présence, tirage des équipes, démarrage, pause, fin, déplacement limité à 10 écritures par seconde, don par transaction, événements, victoire par transaction. Vérification : parcours complet à 7 navigateurs (`dev/e2e.py`) sur le faux serveur, qui applique les vraies règles : 23 vérifications, aucune écriture refusée.

## 4. Interface

- [x] 4.1 Accueil (créer, rejoindre par code, télécharger le kit), choix du pseudo, salle d'attente, tirage des équipes. Vérification : scénarios de la spec `salle-et-equipes`.
- [x] 4.2 Table de jeu : 5 zones sans centre, pièces SVG, sélection, déplacement, poignée de rotation, boutons et touches (Q, E, F), gestes tactiles, don par glisser-lâcher, retour à la place, bandeau de pause, aucun curseur ni indicateur d'activité. Vérification : scénarios de la spec `table-de-jeu`, sur souris et sur tablette.
- [x] 4.3 Vue observateur en lecture seule. Vérification : aucun glisser possible.
- [x] 4.4 Vue animateur : miniatures de toutes les tables, chrono, démarrer, pause, reprendre, terminer, valider une équipe à la main, option « Afficher l'état des carrés » désactivée par défaut, remplacement d'un joueur absent. Vérification : scénarios correspondants.
- [x] 4.5 Fin de partie discrète et message de victoire. Vérification : essai automatisé qui vérifie qu'aucun élément de la zone ne change quand un carré devient juste avant les autres.
- [x] 4.6 Débrief : métriques (`src/game/metrics.ts`, testé) et questions. Vérification : scénarios de la spec `debrief-metriques`.

## 5. Kit présentiel

- [x] 5.1 `scripts/generate-kit.ts` avec `pdf-lib`, appelé au build, produisant `public/kit-5-carres.pdf`. Vérification : carré mesuré à 130 mm dans le PDF, marge basse de 11 mm, relecture des règles.

## 6. Test de jeu et publication

- [x] 6.0 Aimantage bord à bord (`src/geometry/snap.ts`), décidé avec l'auteur. Vérification : tests de collage, d'absence d'effet à distance et d'absence de chevauchement.

- [ ] 6.1 Session de test avec 5 vraies personnes : réglage des tolérances de validation et de l'aimantage. Vérification : chaque carré réellement juste est reconnu, aucun carré approximatif ne l'est.
- [x] 6.2 README : règles, lancement local avec l'émulateur, Firebase partagé et quotas. Vérification : relecture.
- [x] 6.3 Carte « Jeu des 5 carrés » dans `agileroy.github.io/outils/index.html`. Vérification : carte visible et lien fonctionnel.
