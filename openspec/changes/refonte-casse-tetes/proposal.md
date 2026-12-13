## Why

Après une première partie, l'auteur trouve le jeu terne. Sur téléphone, l'écran de jeu est mal réparti : les boutons du mode test prennent la moitié de l'écran, les zones sont minuscules et le centre de la table ne sert à rien. Le casse-tête des mulets est caché derrière une option « 1 joueur » alors que c'est un jeu à part entière.

## What Changes

- **Accueil commun « Casse-têtes · seul ou en équipe »** à l'adresse `#/`, avec deux sous-sections : le jeu des 5 carrés (`#/carres`, l'ancien accueil) et les mulets de Sam Loyd (`#/mulets`). Le dépôt est renommé `casse-tetes` ; le site passe à https://agileroy.github.io/casse-tetes/ (pas de redirection : l'ancienne adresse n'avait pas été diffusée).
- **Thème « Atelier papier »** sur tout le site : table en kraft, cartes et zones en papier crème à bord pointillé, pièces en carton épais avec un trait d'encre et une ombre de papier, titres manuscrits (Kalam), texte en Nunito, boutons « autocollant ».
- **Écran de jeu réorganisé**, choisi selon la largeur disponible :
  - téléphone et tablette (moins de 820 px de large), **disposition « bande »** : quatre vignettes pour les coéquipiers en haut (on y lâche une pièce pour la donner), puis sa propre zone sur toute la largeur, deux fois plus grande qu'avant ;
  - ordinateur, **disposition « anneau »** : une table ovale, sa zone en bas, les quatre coéquipiers autour, et un trou au centre marqué « rien au centre » ;
  - l'animateur voit chaque équipe en anneau, avec cinq zones de même taille.
- Barre d'outils compacte (↺, ↻, Retourner, « ? » pour l'aide) ; ligne de titre sur une seule ligne ; en mode test, le choix du joueur devient une rangée de pastilles 1 à 5.
- Boîte à outils : une seule carte, renommée « Casse-têtes · seul ou en équipe », qui présente les deux jeux et ouvre l'accueil commun.

## Capabilities

### New Capabilities

- `accueil-casse-tetes` : accueil commun et sous-sections.
- `ecran-de-jeu` : dispositions bande et anneau.
- `theme-atelier-papier` : identité visuelle.

### Modified Capabilities

## Impact

- `src/game/layout.ts` et `src/ui/Table.tsx` réécrits ; nouvelles pages `src/ui/Hub.tsx` ; `src/styles.css` refait ; routes dans `src/App.tsx`.
- Parcours Playwright adaptés (les zones sont repérées par leur rectangle `data-k`).
- `agileroy.github.io/outils/` : la carte existante devient « Casse-têtes · seul ou en équipe » (titre, illustration, description) et ouvre l'accueil commun ; pas de nouvelle carte.
