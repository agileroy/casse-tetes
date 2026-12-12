## Why

Pour essayer le jeu, il faut aujourd'hui une salle et cinq personnes (ou cinq navigateurs). L'auteur veut tester seul : la manipulation des pièces, les dons, l'aimantage, la victoire et le débrief, avant une session réelle.

## What Changes

- Un **mode test** accessible depuis l'accueil (« Tester seul »), à l'adresse `#/test`.
- Une seule personne joue les 5 places : un sélecteur « Joueur 1 » à « Joueur 5 » (et les touches 1 à 5) change de joueur ; la table s'affiche alors depuis la place choisie, avec les mêmes règles que le vrai jeu (on n'agit que sur ses pièces, on donne en lâchant sur une zone).
- Tout se passe dans le navigateur, sans Firebase ni salle : rien n'est enregistré, aucun quota consommé, fonctionne hors connexion.
- Aides de test : nouvelle distribution, « Afficher l'état des carrés », « Placer la solution », pour atteindre vite la victoire et le débrief.
- Bandeau permanent « Mode test » pour ne pas confondre avec une vraie partie.

## Capabilities

### New Capabilities

- `mode-test` : partie locale à 5 places jouées par une seule personne.

### Modified Capabilities

## Impact

- Nouveau `src/ui/TestMode.tsx`, lien dans l'accueil, route dans `src/App.tsx`.
- `src/ui/Debrief.tsx` : le bloc de statistiques d'une équipe devient réutilisable hors salle.
