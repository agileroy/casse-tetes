## ADDED Requirements

### Requirement: Jeu de pièces
Chaque équipe SHALL jouer avec les 15 pièces définies dans le design (5 carrés de 12 unités, 3 pièces chacun). Toutes les pièces d'une équipe SHALL avoir la même échelle.

#### Scenario: Pièces au démarrage
- **GIVEN** une équipe de 5 joueurs
- **WHEN** la partie démarre
- **THEN** la table de l'équipe compte exactement 15 pièces, dont l'aire totale vaut 5 carrés

### Requirement: Distribution aléatoire
Au démarrage, chaque joueur SHALL recevoir 3 pièces tirées au hasard. Aucun joueur MUST NOT recevoir 3 pièces qui forment déjà un carré. Chaque équipe SHALL avoir son propre tirage.

#### Scenario: Pas de carré offert
- **GIVEN** 1 000 tirages simulés
- **WHEN** on vérifie la main de chaque joueur
- **THEN** aucune main ne forme un carré, et chaque pièce a été donnée au moins une fois à chaque place

### Requirement: Teintes trompeuses
Chaque pièce SHALL recevoir au hasard l'une des deux teintes de jaune, avec au moins 6 pièces de chaque teinte. La teinte MUST NOT dépendre du carré d'origine de la pièce.

#### Scenario: Teintes mélangées
- **GIVEN** une partie démarrée
- **WHEN** on regarde la table
- **THEN** on voit des pièces jaune clair et jaune foncé, en nombre de 6 à 9 pour chaque teinte

### Requirement: Vue de la table
Chaque joueur SHALL voir les 5 zones de son équipe : la sienne en bas et en grand, celles des coéquipiers autour avec leur pseudo. Les mouvements des coéquipiers SHALL apparaître en moins d'une seconde. La table MUST NOT avoir de zone centrale où poser une pièce. Aucun curseur, chat, réaction ou indicateur d'activité des autres MUST NOT être affiché.

#### Scenario: Un coéquipier fait pivoter une pièce
- **GIVEN** Julie et Marc dans la même équipe
- **WHEN** Marc fait pivoter une de ses pièces
- **THEN** Julie voit la pièce pivoter dans la zone de Marc, sans voir le curseur de Marc

### Requirement: Manipulation de ses pièces
Un joueur SHALL pouvoir déplacer, faire pivoter librement et retourner (miroir) les pièces de sa zone, à la souris, au clavier et au doigt. Il MUST NOT pouvoir agir sur une pièce d'une autre zone, et les règles Firebase MUST refuser une telle écriture.

#### Scenario: Rotation libre
- **GIVEN** une pièce sélectionnée dans sa zone
- **WHEN** le joueur tourne la poignée de rotation de 30°
- **THEN** la pièce pivote de 30°, sans s'aligner sur un angle imposé

#### Scenario: Retourner une pièce
- **GIVEN** un trapèze sélectionné dans sa zone
- **WHEN** le joueur appuie sur « Retourner »
- **THEN** la pièce affiche son image miroir

#### Scenario: Pièce d'un autre
- **GIVEN** une pièce dans la zone de Marc
- **WHEN** Julie essaie de la glisser
- **THEN** rien ne bouge

### Requirement: Don d'une pièce
Un joueur SHALL pouvoir donner une de ses pièces en la lâchant sur la zone d'un coéquipier. La pièce SHALL changer de propriétaire immédiatement et définitivement, et se poser dans un espace libre de la zone du receveur. Le receveur MUST NOT pouvoir refuser un don ; il peut seulement redonner la pièce. Une pièce lâchée hors de toute zone SHALL revenir à sa place. Aucun moyen de demander une pièce MUST NOT exister.

#### Scenario: Julie donne une pièce à Marc
- **GIVEN** Julie qui possède le petit carré
- **WHEN** elle le glisse et le lâche sur la zone de Marc
- **THEN** le petit carré apparaît dans la zone de Marc pour toute l'équipe, et Julie ne peut plus le déplacer

#### Scenario: Lâcher dans le vide
- **GIVEN** Julie qui glisse une pièce hors de sa zone
- **WHEN** elle la lâche entre deux zones
- **THEN** la pièce revient à sa position de départ dans la zone de Julie

### Requirement: Aimantage bord à bord
Au lâcher d'une pièce dans sa zone, un bord presque parallèle et proche d'un bord d'une autre pièce de la même zone SHALL s'y coller, et les coins proches SHALL s'aligner. L'aimantage MUST NOT faire chevaucher deux pièces, et MUST NOT dépendre de la solution.

#### Scenario: Pièce lâchée presque en place
- **GIVEN** un triangle posé dans sa zone
- **WHEN** le joueur lâche un trapèze à 0,6 unité et 4° de la position où leurs bords se touchent
- **THEN** le trapèze se colle exactement contre le triangle

### Requirement: Partie en pause
Quand l'animateur met la partie en pause, aucune pièce MUST NOT pouvoir être déplacée, et la table SHALL afficher « Pause » à tous les membres de l'équipe.

#### Scenario: Pause pendant un glisser
- **GIVEN** Julie qui glisse une pièce
- **WHEN** l'animateur met en pause
- **THEN** la pièce reste à sa dernière position enregistrée, et le bandeau « Pause » s'affiche
