## ADDED Requirements

### Requirement: Disposition bande sur téléphone et tablette
Quand la table dispose de moins de 820 px de large, l'écran de jeu SHALL afficher les zones des quatre coéquipiers en vignettes sur une rangée, avec leur pseudo, puis la zone du joueur sur toute la largeur. Lâcher une pièce sur une vignette SHALL la donner à ce coéquipier.

#### Scenario: Donner sur téléphone
- **GIVEN** un joueur sur un écran de 390 px de large
- **WHEN** il lâche une de ses pièces sur la vignette de Marc
- **THEN** la pièce appartient à Marc et apparaît dans sa vignette

### Requirement: Disposition anneau sur ordinateur
À partir de 820 px de large, l'écran de jeu SHALL afficher une table ovale : la zone du joueur en bas, plus grande, les quatre coéquipiers autour dans l'ordre des places, et le centre de la table vide. Une pièce lâchée au centre ou hors des zones SHALL revenir à sa place. La vue animateur SHALL utiliser l'anneau avec cinq zones de même taille.

#### Scenario: Lâcher au centre
- **GIVEN** la disposition anneau
- **WHEN** un joueur lâche une pièce au centre de la table
- **THEN** la pièce revient à sa position de départ

### Requirement: Commandes compactes
La ligne de titre SHALL tenir sur une ligne (équipe, rôle, chrono). Les commandes ↺ 45°, ↻ 45°, Retourner et « ? » SHALL tenir sur une ligne sous la table ; l'aide SHALL s'afficher seulement après « ? ». En mode test, le choix du joueur SHALL être une rangée de pastilles 1 à 5 dans la ligne de titre.

#### Scenario: Mode test sur téléphone
- **GIVEN** le mode test sur un écran de 390 px de large
- **WHEN** la page s'affiche
- **THEN** la ligne de titre et les pastilles tiennent en haut de l'écran, et la table est visible sans défiler

### Requirement: Rappel des règles
L'écran de jeu (partie et mode test) SHALL rappeler les règles sous la ligne de titre, en pastilles courtes : aucun mot ni geste, ne rien demander, ne pas faire le carré d'un autre, et — marqué comme permis — on peut seulement donner ses pièces. Sur téléphone, la table SHALL rester visible sans défiler.

#### Scenario: Règles visibles en jouant
- **GIVEN** un joueur sur l'écran de jeu
- **WHEN** la partie est en cours
- **THEN** les quatre rappels de règles sont visibles au-dessus de la table
