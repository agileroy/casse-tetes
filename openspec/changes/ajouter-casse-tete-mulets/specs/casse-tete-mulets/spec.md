## ADDED Requirements

### Requirement: Cartes du casse-tête
Le casse-tête SHALL présenter deux cartes de mulets identiques (50 × 100 unités) et une bande de cavaliers (30 × 100), dans une illustration originale. Au départ, les deux cartes sont dans le même sens, l'une sous l'autre, et la bande à côté. Dans ce sens, chaque carte SHALL montrer un mulet entier, tête baissée et pattes repliées comme sur la carte originale (leurre) ; les vrais mulets SHALL n'apparaître qu'une fois les cartes assemblées. Le joueur SHALL pouvoir déplacer chaque pièce, la tourner par quarts de tour (boutons, touches Q et E, double clic ou double tape) et la faire pivoter librement à la main avec une poignée au-dessus de la pièce sélectionnée ; lâchée à moins de 8° d'un angle droit, la pièce s'y aligne.

#### Scenario: Rotation à la main
- **GIVEN** une carte sélectionnée
- **WHEN** le joueur fait tourner sa poignée de 176° et la lâche
- **THEN** la carte est tournée d'un demi-tour exact

#### Scenario: Un cavalier posé sur une seule carte
- **GIVEN** une carte de mulet dans son sens de départ
- **WHEN** le joueur pose la bande des cavaliers en travers, au milieu du dos du mulet
- **THEN** le cavalier du haut est assis de façon cohérente sur ce mulet, le blanc de la bande ne cache que le vide sous son ventre, et l'autre cavalier pend sous la carte, la tête en bas

#### Scenario: Départ
- **GIVEN** l'accueil
- **WHEN** le joueur clique sur « Jouer aux mulets »
- **THEN** les trois cartes s'affichent, le chrono et le compteur de coups à zéro

### Requirement: Solution
Le casse-tête SHALL être résolu quand une carte de mulet est tournée d'un demi-tour par rapport à l'autre, collée à elle par son grand côté, et que la bande des cavaliers, dans le même axe, couvre leur jonction, à 3 unités et 4° près, quelle que soit l'orientation de l'ensemble. Les deux cartes dans le même sens MUST NOT être acceptées. Une fois résolu, le message de victoire SHALL afficher le temps, les coups et les indices utilisés, et la table SHALL se remettre à l'endroit.

#### Scenario: Cartes dans le même sens
- **GIVEN** les deux cartes collées dans le même sens et la bande sur la jonction
- **WHEN** le joueur lâche la dernière pièce
- **THEN** rien ne se passe

#### Scenario: Bonne réponse
- **GIVEN** une carte tournée d'un demi-tour et collée à l'autre
- **WHEN** le joueur pose la bande des cavaliers sur la jonction
- **THEN** le message « Bravo, les deux cavaliers sont en selle ! » s'affiche, et chaque cavalier est sur un mulet

### Requirement: Aides
Une pièce lâchée à moins de 6 unités de sa place par rapport à une autre pièce SHALL s'y coller, sans rien indiquer d'autre. « Un indice » SHALL afficher des indices de plus en plus précis (4 au plus). « Voir la solution » SHALL n'être proposé qu'une fois les 4 indices affichés, et SHALL alors poser les cartes à leur place. « Recommencer » SHALL remettre la position de départ.

#### Scenario: Indice
- **GIVEN** le casse-tête en cours
- **WHEN** le joueur clique sur « Un indice »
- **THEN** un premier indice s'affiche, et le bouton devient « Un autre indice »
