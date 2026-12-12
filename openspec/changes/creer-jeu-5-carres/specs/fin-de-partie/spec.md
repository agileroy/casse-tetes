## ADDED Requirements

### Requirement: Reconnaissance d'un carré parfait
Une zone SHALL être reconnue comme un carré parfait quand ses pièces forment un carré de 12 unités de côté, quelle que soit la rotation du carré et quelles que soient les pièces utilisées, avec les tolérances du design (aire, recouvrement, côtés et remplissage à 1 à 3 % près).

#### Scenario: Carré tourné
- **GIVEN** les 3 pièces du carré 2 assemblées correctement, l'ensemble tourné de 17°
- **WHEN** la validation est calculée
- **THEN** la zone est reconnue comme carré parfait

#### Scenario: Placement légèrement imparfait
- **GIVEN** un carré juste dont une pièce est décalée de 0,1 unité et tournée de 1°
- **WHEN** la validation est calculée
- **THEN** la zone est reconnue comme carré parfait

#### Scenario: Rectangle de même aire
- **GIVEN** des pièces d'aire totale 144 assemblées en rectangle de 9 × 16
- **WHEN** la validation est calculée
- **THEN** la zone n'est pas reconnue

#### Scenario: Pièce en trop
- **GIVEN** un carré juste avec une quatrième pièce posée à côté
- **WHEN** la validation est calculée
- **THEN** la zone n'est pas reconnue

### Requirement: Discrétion jusqu'à la fin
Tant que les 5 zones de l'équipe ne sont pas toutes reconnues, aucun joueur ni observateur MUST NOT recevoir d'indication qu'un carré est juste : pas de couleur, de son, d'animation, de compteur ou de changement de comportement des pièces. L'animateur SHALL voir l'état des carrés seulement s'il active « Afficher l'état des carrés », désactivé par défaut.

#### Scenario: Julie a fini avant les autres
- **GIVEN** la zone de Julie reconnue, et celle de Marc non
- **WHEN** Julie regarde sa table
- **THEN** rien ne distingue sa zone de celle de Marc

#### Scenario: Animateur qui partage son écran
- **GIVEN** l'animateur sur la vue d'ensemble, option désactivée
- **WHEN** 3 carrés de l'équipe 1 sont justes
- **THEN** la vue d'ensemble n'en montre rien

### Requirement: Victoire de l'équipe
Quand les 5 zones d'une équipe sont reconnues en même temps, la partie de cette équipe SHALL se terminer : les pièces sont figées, et tous ses membres voient « Bravo, les 5 carrés sont complets » avec le temps réalisé. Les autres équipes SHALL continuer à jouer. L'animateur SHALL pouvoir aussi valider une équipe à la main.

#### Scenario: Dernier carré posé
- **GIVEN** 4 zones reconnues dans l'équipe 1
- **WHEN** Marc termine le cinquième carré
- **THEN** toute l'équipe 1 voit le message de victoire et le temps, et l'équipe 2 continue

### Requirement: Chrono et pilotage
L'animateur SHALL pouvoir démarrer la partie, la mettre en pause, la reprendre et la terminer pour toutes les équipes. Un chrono commun SHALL être visible de tous, sans limite de temps, arrêté pendant les pauses. L'animateur SHALL voir la table de chaque équipe en miniature.

#### Scenario: Fin forcée
- **GIVEN** l'équipe 1 victorieuse et l'équipe 2 encore en jeu après 25 minutes
- **WHEN** l'animateur clique sur « Terminer la partie »
- **THEN** toutes les tables sont figées, et tout le monde passe au débrief
