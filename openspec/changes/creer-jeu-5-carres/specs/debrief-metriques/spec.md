## ADDED Requirements

### Requirement: Écran de débrief
À la fin de la partie, l'écran de débrief SHALL être visible de tous et afficher, pour chaque équipe :
- le temps de réussite, ou « non terminé » ;
- pour chaque joueur, le nombre de pièces données et reçues ;
- le délai avant le premier don de l'équipe ;
- les carrés justes défaits : joueur, moment où son carré était juste, moment où il l'a défait.

Les métriques SHALL être calculées à partir des événements enregistrés pendant la partie, par du code pur testé.

#### Scenario: Équipe qui a réussi
- **GIVEN** l'équipe 1 victorieuse en 12 min 30 s, avec 9 dons
- **WHEN** la partie est terminée
- **THEN** le débrief affiche « 12:30 » et le détail des 9 dons par joueur

#### Scenario: Carré juste défait
- **GIVEN** le carré de Marc reconnu à 4:10, puis défait à 6:02 quand il donne une pièce
- **WHEN** le débrief s'affiche
- **THEN** il indique « Marc : carré juste à 4:10, défait à 6:02 »

### Requirement: Questions de débrief
L'écran de débrief SHALL proposer quelques questions pour animer l'échange (par exemple : qu'avez-vous ressenti quand vous aviez fini et que les autres non ? qui a donné spontanément ?), sans remplacer l'animateur.

#### Scenario: Questions affichées
- **GIVEN** la partie terminée
- **WHEN** l'animateur ouvre le débrief
- **THEN** les questions de débrief sont affichées sous les métriques
