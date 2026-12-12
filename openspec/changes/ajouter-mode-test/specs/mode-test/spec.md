## ADDED Requirements

### Requirement: Partie de test locale
L'accueil SHALL proposer « Tester seul », qui ouvre une partie locale à 5 places, avec une distribution aléatoire conforme au vrai jeu. Le mode test MUST NOT écrire dans Firebase et SHALL fonctionner sans connexion au serveur. Un bandeau « Mode test » SHALL rester visible.

#### Scenario: Ouvrir le mode test
- **GIVEN** l'accueil du jeu
- **WHEN** l'utilisateur clique sur « Tester seul »
- **THEN** une table de 15 pièces s'affiche, 3 par joueur, vue depuis le Joueur 1, avec le bandeau « Mode test »

### Requirement: Changer de joueur
Un sélecteur SHALL permettre de passer d'un joueur à l'autre (boutons « Joueur 1 » à « Joueur 5 », touches 1 à 5). La table SHALL alors s'afficher depuis la place choisie, et seules les pièces de ce joueur SHALL être manipulables. Les règles du vrai jeu s'appliquent : déplacer, pivoter, retourner, aimantage, don définitif en lâchant sur la zone d'un coéquipier.

#### Scenario: Donner puis changer de joueur
- **GIVEN** le mode test vu depuis le Joueur 1
- **WHEN** l'utilisateur lâche une pièce sur la zone du Joueur 2, puis appuie sur la touche 2
- **THEN** la table s'affiche depuis le Joueur 2, qui a 4 pièces manipulables

### Requirement: Fin et débrief en mode test
Quand les 5 zones sont des carrés parfaits, le mode test SHALL afficher la victoire avec le temps, puis permettre d'ouvrir le débrief (mêmes métriques que le vrai jeu). L'état des carrés SHALL rester masqué tant que l'utilisateur n'active pas « Afficher l'état des carrés ». « Placer la solution » SHALL poser les 5 carrés justes pour atteindre la victoire immédiatement. « Nouvelle distribution » SHALL relancer une partie.

#### Scenario: Atteindre la victoire
- **GIVEN** le mode test en cours
- **WHEN** l'utilisateur clique sur « Placer la solution »
- **THEN** le message de victoire s'affiche, et « Voir le débrief » montre le temps et les dons
