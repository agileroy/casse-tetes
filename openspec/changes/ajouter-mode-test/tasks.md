## 1. Mode test

- [x] 1.1 Rendre réutilisable le bloc de statistiques d'une équipe du débrief. Vérification : débrief de salle inchangé (parcours `dev/e2e.py`).
- [x] 1.2 `src/ui/TestMode.tsx` : état local (pièces, événements, chrono, victoire), sélecteur de joueur et touches 1 à 5, aides de test, bandeau. Route `#/test` accessible sans connexion Firebase, lien « Tester seul » sur l'accueil. Vérification : scénarios de la spec `mode-test`.
- [x] 1.3 Parcours Playwright du mode test (`dev/e2e-test-mode.py`). Vérification : 15 vérifications vertes (don, changement de joueur, solution, victoire, débrief, aucune requête Firebase), et `dev/e2e.py` toujours vert.
