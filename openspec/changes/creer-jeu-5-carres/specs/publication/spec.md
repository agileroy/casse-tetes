## ADDED Requirements

### Requirement: Publication automatique
Chaque push sur `main` SHALL lancer les tests puis publier le site sur https://agileroy.github.io/jeu-5-carres/. La publication MUST être bloquée si un test échoue.

#### Scenario: Test en échec
- **GIVEN** un test de validation en échec
- **WHEN** un commit est poussé sur `main`
- **THEN** le site en ligne n'est pas modifié

### Requirement: Firebase partagé
Le jeu SHALL utiliser le projet Firebase `limit-wip-vleroy` et n'écrire que sous `fsRooms`. Ses règles SHALL être ajoutées dans la section `fsRooms` de `wip-limit-game/database.rules.json`, sans modifier les sections des autres jeux, et testées avec celles-ci. Un mode local SHALL fonctionner avec l'émulateur Firebase.

#### Scenario: Écriture hors branche
- **GIVEN** un client du jeu authentifié
- **WHEN** il tente d'écrire sous `rooms` ou `csRooms`
- **THEN** les règles ne lui donnent pas plus de droits qu'à n'importe quel client

#### Scenario: Les autres jeux continuent de fonctionner
- **GIVEN** les nouvelles règles publiées
- **WHEN** on joue une partie de Rush en cuisine et d'Une chose à la fois
- **THEN** elles fonctionnent comme avant

### Requirement: Référencement dans la boîte à outils
La page https://agileroy.github.io/outils/ SHALL présenter le jeu avec une carte dans le style des autres : illustration SVG, durée, public, format, description courte et lien.

#### Scenario: Carte dans la boîte à outils
- **GIVEN** la boîte à outils publiée
- **WHEN** on ouvre la section « En formation »
- **THEN** la carte « Jeu des 5 carrés » apparaît, et ouvre le jeu dans un nouvel onglet
