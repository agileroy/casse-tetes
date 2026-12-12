## ADDED Requirements

### Requirement: Création d'une salle
L'accueil SHALL proposer « Créer une salle ». La salle créée SHALL recevoir un code de 4 lettres et une adresse partageable, et son créateur SHALL en devenir l'animateur. L'animateur MUST NOT occuper de place de joueur.

#### Scenario: L'animateur crée une salle
- **GIVEN** l'accueil du jeu
- **WHEN** l'animateur clique sur « Créer une salle »
- **THEN** il arrive sur la salle d'attente, qui affiche le code, l'adresse à copier et la liste vide des participants

### Requirement: Arrivée d'un participant
Un participant SHALL rejoindre une salle par son adresse ou en saisissant son code, puis choisir un pseudo de 1 à 24 caractères, unique dans la salle sans tenir compte de la casse. Aucun compte MUST NOT être demandé. Le pseudo SHALL être mémorisé dans le navigateur. Un participant qui recharge la page SHALL retrouver sa place.

#### Scenario: Arrivée par le lien
- **GIVEN** une salle en attente
- **WHEN** Julie ouvre le lien et choisit le pseudo « Julie »
- **THEN** elle voit la salle d'attente, et l'animateur voit « Julie » apparaître dans la liste

#### Scenario: Pseudo déjà pris
- **GIVEN** « Julie » déjà présente dans la salle
- **WHEN** un autre participant choisit « julie »
- **THEN** il reste sur l'écran du pseudo avec le message « Ce pseudo est déjà pris dans la salle »

### Requirement: Tirage des équipes
L'animateur SHALL pouvoir lancer « Former les équipes » quand au moins 5 participants sont présents. Les participants SHALL être répartis au hasard en équipes de 5. Les participants en surnombre (de 1 à 4) SHALL devenir observateurs, répartis au hasard entre les équipes. Avant le démarrage, l'animateur SHALL pouvoir refaire le tirage.

#### Scenario: Douze participants
- **GIVEN** 12 participants dans la salle
- **WHEN** l'animateur clique sur « Former les équipes »
- **THEN** 2 équipes de 5 joueurs sont formées, et les 2 autres participants deviennent observateurs

#### Scenario: Pas assez de monde
- **GIVEN** 4 participants dans la salle
- **WHEN** l'animateur regarde la salle d'attente
- **THEN** le bouton « Former les équipes » est désactivé avec la mention « Il faut au moins 5 participants »

### Requirement: Observateurs
Un observateur SHALL voir la table de son équipe en temps réel, comme un joueur, sans pouvoir agir sur aucune pièce. Un participant arrivé après le tirage SHALL devenir observateur ; l'animateur SHALL pouvoir le rattacher à une équipe.

#### Scenario: Observateur qui tente d'agir
- **GIVEN** un observateur de l'équipe 1 pendant la partie
- **WHEN** il essaie de glisser une pièce
- **THEN** rien ne bouge

### Requirement: Remplacement d'un joueur
Si un joueur quitte la partie, l'animateur SHALL voir sa place marquée « absent » et SHALL pouvoir y asseoir un observateur, qui reprend ses pièces dans leur état.

#### Scenario: Joueur déconnecté
- **GIVEN** Marc, joueur de l'équipe 2, qui ferme son navigateur
- **WHEN** l'animateur assied l'observateur Léa à la place de Marc
- **THEN** Léa voit la zone de Marc comme la sienne, avec les pièces dans leur position
