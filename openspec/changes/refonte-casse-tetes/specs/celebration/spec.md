## ADDED Requirements

### Requirement: Fête de fin de casse-tête
Quand un casse-tête est réussi sous les yeux du joueur (victoire de l'équipe aux 5 carrés, en partie ou en mode test ; cavaliers en selle aux mulets), le jeu SHALL lancer une pluie de confettis de papier pendant environ 3 secondes et jouer un court air de victoire synthétisé. Rien MUST NOT se déclencher à l'ouverture d'une partie déjà gagnée, ni quand le joueur a demandé la solution. Un bouton dans la ligne de titre SHALL couper ou rétablir le son, et ce choix SHALL être mémorisé dans le navigateur. Avec la préférence système « réduire les animations », les confettis et les rebonds MUST NOT s'afficher.

#### Scenario: Victoire en mode test
- **GIVEN** le mode test en cours
- **WHEN** les 5 carrés sont justes
- **THEN** des confettis tombent, l'air de victoire joue, puis les confettis disparaissent

#### Scenario: Son coupé
- **GIVEN** un joueur qui a coupé le son
- **WHEN** il réussit le casse-tête des mulets
- **THEN** les confettis tombent sans aucun son

### Requirement: Les cartes des mulets restent en place
Une fois le casse-tête des mulets réussi, les cartes SHALL rester exactement là où le joueur les a posées.

#### Scenario: Réussite de travers
- **GIVEN** un joueur qui assemble la solution avec les cartes en travers
- **WHEN** il pose la dernière carte
- **THEN** le message de victoire s'affiche et aucune carte ne bouge
