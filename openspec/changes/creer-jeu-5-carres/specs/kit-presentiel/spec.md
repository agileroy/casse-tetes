## ADDED Requirements

### Requirement: PDF téléchargeable
L'accueil du jeu SHALL proposer « Télécharger le kit pour jouer en salle », un PDF A4 en français qui contient :
- les règles (préparation, objectif, règles), reprises de la fiche de l'auteur sans date d'atelier ;
- le patron des 5 carrés de 13 cm, à l'échelle exacte, avec traits de coupe et pièces colorées dans les deux teintes ;
- la préparation : papier épais ou deux couleurs de papier, et remplissage de 5 enveloppes de 3 pièces au hasard, sans jamais un carré complet dans une enveloppe ;
- les questions de débrief.

Le patron SHALL être généré à partir des mêmes coordonnées que le jeu en ligne.

#### Scenario: Impression du patron
- **GIVEN** le PDF imprimé à 100 % sur A4
- **WHEN** on mesure un carré du patron
- **THEN** il mesure 13 cm de côté, à 1 mm près

#### Scenario: Patron cohérent avec le jeu
- **GIVEN** une modification des coordonnées d'une pièce dans le code
- **WHEN** le site est reconstruit
- **THEN** le PDF reflète la nouvelle forme
