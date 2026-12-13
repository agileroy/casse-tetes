## ADDED Requirements

### Requirement: Accueil commun
L'adresse du site (`#/`) SHALL présenter « Casse-têtes · seul ou en équipe » et deux cartes : « Le jeu des 5 carrés » (en équipe, ouvre `#/carres`) et « Les mulets de Sam Loyd » (seul, ouvre `#/mulets`). L'accueil MUST NOT ouvrir de connexion Firebase.

#### Scenario: Choisir un jeu
- **GIVEN** l'accueil commun
- **WHEN** l'utilisateur clique sur « Les mulets de Sam Loyd »
- **THEN** le casse-tête des mulets s'ouvre

### Requirement: Sous-section du jeu des 5 carrés
`#/carres` SHALL proposer ce que proposait l'ancien accueil : rejoindre une salle par code, créer une salle, tester seul, télécharger le kit, lire les règles. Chaque page d'un jeu SHALL offrir un retour à l'accueil commun.

#### Scenario: Rejoindre depuis la sous-section
- **GIVEN** la page `#/carres`
- **WHEN** l'utilisateur saisit un code de salle existant
- **THEN** il arrive sur l'écran du pseudo de cette salle
