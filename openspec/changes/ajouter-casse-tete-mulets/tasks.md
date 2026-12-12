## 1. Casse-tête des mulets

- [x] 1.1 Illustration originale (`src/puzzles/muleArt.tsx`) : dessin de la solution, cartes et bande obtenues par découpe. Vérification : rendu des cartes, de la bande et de la solution relu à l'écran.
- [x] 1.2 Logique pure (`src/puzzles/mules.ts`) : départ, reconnaissance de la solution, aimantage, solution. Vérification : 8 tests (orientations, cartes échangées, bande retournée, refus des mauvais placements, tolérance, aimantage).
- [x] 1.3 Écran `src/ui/MulesPuzzle.tsx`, route `#/mulets` sans Firebase, carte sur l'accueil. Vérification : parcours Playwright `dev/e2e-mulets.py` (mauvaise tentative, indice, rotation au clavier et au double clic, aimantage, victoire, recommencer, solution, aucune requête Firebase).
- [x] 1.4 Refonte de l'illustration à la demande de l'auteur : chaque carte de départ montre un mulet entier (leurre), comme l'original. Vérification : rendu des cartes au départ et de la solution relu à l'écran, `dev/e2e-mulets.py` vert.
