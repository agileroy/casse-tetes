## Why

Le jeu des 5 carrés fait vivre la coopération sans communication : chacun doit voir le besoin des autres et donner, plutôt qu'attendre ou garder. En présentiel, il faut des enveloppes de carton et un animateur qui surveille les règles. En distanciel, il n'existe pas d'outil simple, gratuit et en français. Ce changement crée le jeu en ligne, dans la boîte à outils, avec un kit PDF pour continuer à le jouer en salle.

## What Changes

- **Salle animée** : l'animateur crée une salle et partage un lien ou un code. Les participants rejoignent avec un pseudo, sans compte. L'animateur ne joue pas.
- **Équipes de 5 tirées au hasard** : l'animateur lance la constitution des équipes ; les participants en surnombre deviennent observateurs d'une équipe. Plusieurs équipes jouent en parallèle.
- **Table de jeu partagée** : chaque joueur voit toute la table de son équipe (5 zones, une par joueur, et pas de centre), mais n'agit que dans sa zone.
- **Pièces** : les 15 pièces du jeu de l'auteur (5 carrés de 3 pièces), en deux teintes de jaune tirées au hasard pour brouiller les pistes. Chaque joueur reçoit 3 pièces au hasard, sans jamais recevoir un carré complet.
- **Manipulation libre** : déplacer, faire pivoter librement et retourner (miroir) ses pièces.
- **Don** : glisser une pièce sur la zone d'un coéquipier la lui donne, définitivement. Aucun moyen de demander, de refuser ou de reprendre.
- **Règles imposées par l'outil** : pas de chat, pas de réaction, pas de curseur visible des autres, pas d'action sur les pièces des autres.
- **Fin discrète** : l'outil vérifie les carrés sans rien afficher aux joueurs ; la victoire est annoncée seulement quand les 5 carrés de l'équipe sont justes.
- **Pilotage** : chrono visible, démarrage, pause, fin et nouvelle partie par l'animateur ; vue d'ensemble de toutes les équipes.
- **Débrief** : temps par équipe, dons donnés et reçus par joueur, moments où un carré était juste puis a été défait.
- **Kit présentiel** : un PDF téléchargeable avec les règles, le patron des 5 carrés à imprimer et la façon de remplir les enveloppes.
- **Publication** : site sur GitHub Pages, données dans le projet Firebase partagé `limit-wip-vleroy` (branches `fsRooms` et `fsBoards`), carte dans la boîte à outils.

Hors périmètre de cette première version : variantes à 3 ou 4 joueurs, autres jeux de pièces, rejouer la partie en accéléré, comptes, historique des parties, version téléphone.

## Capabilities

### New Capabilities

- `salle-et-equipes` : création de salle, arrivée des participants, tirage des équipes, observateurs, remplacement d'un joueur parti.
- `table-de-jeu` : pièces, distribution, teintes, vue de la table, zones, manipulation, don, règles imposées.
- `fin-de-partie` : vérification des carrés, discrétion, victoire, chrono, pause et fin.
- `debrief-metriques` : indicateurs affichés après la partie.
- `kit-presentiel` : PDF des règles et du patron.
- `publication` : GitHub Pages, Firebase partagé, boîte à outils.

### Modified Capabilities

## Impact

- Nouveau dépôt `agileroy/jeu-5-carres`.
- `agileroy/wip-limit-game` : ajout des sections `fsRooms` et `fsBoards` dans `database.rules.json` et de leurs tests (les sections `rooms` et `csRooms` restent inchangées).
- `agileroy/agileroy.github.io` : nouvelle carte dans `outils/index.html`.
- Quota Firebase partagé avec deux autres jeux (voir design, Risques).
