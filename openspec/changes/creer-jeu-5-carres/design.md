## Context

Dépôt neuf. L'auteur a déjà publié des jeux temps réel sur le même modèle : `wip-limit-game` (Vite, React, TypeScript, Firebase) et `context-switching-game`, qui partagent le projet Firebase `limit-wip-vleroy`. On reprend cette organisation. La nouveauté technique est la manipulation de formes géométriques par plusieurs personnes en même temps, et la détection fiable d'un carré parfait malgré une rotation libre.

## Goals / Non-Goals

**Goals:**
- Reproduire fidèlement les sensations de la table en carton : pièces libres, rotation et retournement, dons sans parole.
- Rendre les règles impossibles à enfreindre dans l'outil, et les faire appliquer aussi par les règles Firebase.
- Détecter un carré parfait avec une tolérance humaine, sans jamais le signaler avant la fin.
- Tenir dans le quota gratuit de Firebase partagé avec deux autres jeux.

**Non-Goals:**
- Empêcher un participant technique de lire l'état brut dans la base.
- Empêcher la communication hors outil (visio, messagerie) : c'est le rôle de l'animateur.
- Variantes à 3 ou 4 joueurs (le modèle de données ne les interdit pas).

## Decisions

### Jeu de pièces

Le plan classique de Bavelas (Pfeiffer et Jones, 1974) n'est publié que sous forme de dessin : sa géométrie exacte n'est pas récupérable en texte, et il compte 4 pièces « A » identiques. On utilise donc **le jeu de l'auteur**, relevé sur ses photos : 15 pièces, 3 par carré, coordonnées sur une grille de 12 unités de côté (le carré fait 12 × 12, aire 144). Toutes les coordonnées sont des multiples de 6, ce qui rend le patron facile à tracer.

| Carré | Pièce | Forme | Sommets | Aire |
|---|---|---|---|---|
| 1 | 1a | petit triangle rectangle | (0,0) (6,0) (0,6) | 18 |
| 1 | 1b | petit carré | (6,6) (12,6) (12,12) (6,12) | 36 |
| 1 | 1c | heptagone en L | (6,0) (12,0) (12,6) (6,6) (6,12) (0,12) (0,6) | 90 |
| 2 | 2a | trapèze gauche | (0,0) (6,0) (6,6) (0,12) | 54 |
| 2 | 2b | trapèze droit | (6,0) (12,0) (12,12) (6,6) | 54 |
| 2 | 2c | triangle de base | (0,12) (6,6) (12,12) | 36 |
| 3 | 3a | grand triangle (demi-carré) | (0,0) (12,0) (0,12) | 72 |
| 3 | 3b | bande trapézoïdale | (12,0) (12,6) (6,12) (0,12) | 54 |
| 3 | 3c | petit triangle rectangle | (12,6) (12,12) (6,12) | 18 |
| 4 | 4a | petit triangle rectangle | (0,0) (6,0) (0,6) | 18 |
| 4 | 4b | petit triangle rectangle | (12,6) (12,12) (6,12) | 18 |
| 4 | 4c | hexagone | (6,0) (12,0) (12,6) (6,12) (0,12) (0,6) | 108 |
| 5 | 5a | triangle 6 × 12 | (0,0) (6,0) (0,12) | 36 |
| 5 | 5b | triangle 6 × 12 | (6,0) (6,12) (0,12) | 36 |
| 5 | 5c | rectangle 6 × 12 | (6,0) (12,0) (12,12) (6,12) | 72 |

Les quatre petits triangles (1a, 3c, 4a, 4b) sont identiques : c'est voulu, ils créent de fausses pistes. Le fichier `src/geometry/pieces.ts` est la seule source de ces coordonnées ; le jeu et le PDF l'utilisent tous les deux.

### Distribution et teintes

- À chaque partie, les 15 pièces sont mélangées et réparties 3 par joueur. Un tirage est refusé et refait si la main d'un joueur a l'aire d'un carré (144) : c'est une condition nécessaire pour former un carré, donc aucune main de départ ne peut en former un, triangles interchangeables compris.
- Chaque pièce reçoit au hasard l'une des deux teintes (jaune clair `#F6E27A`, jaune foncé `#C9B037`), avec au moins 6 pièces de chaque teinte. La teinte n'a aucun lien avec les carrés d'origine.
- Le tirage est fait par le navigateur de l'animateur au démarrage et écrit en une seule mise à jour.

### Transformation d'une pièce

Chaque pièce a `x`, `y` (position de son centre, en unités de grille, dans le repère de la zone de son propriétaire), `rot` (degrés, réel), `flip` (booléen, miroir horizontal appliqué avant la rotation) et `z` (ordre d'affichage). Interactions :
- glisser pour déplacer ;
- poignée de rotation sur la pièce sélectionnée, rotation libre ; boutons « ↺ 45° » et « ↻ 45° » et touches Q / E pour les pas de 45° ; rotation à deux doigts sur tablette ;
- bouton « Retourner » et touche F pour le miroir ;
- la pièce saisie passe au-dessus des autres.

Pas d'aimantage vers la solution. Aucune aide ne doit donner d'information sur la justesse d'un placement.

**Aimantage bord à bord** (décidé avec l'auteur) : au lâcher, si un bord de la pièce est presque parallèle (8° au plus) et proche (1,2 unité au plus) d'un bord d'une autre pièce de sa zone, avec au moins 0,8 unité de contact, la pièce pivote et glisse pour coller les deux bords, et ses coins s'alignent s'ils sont à moins d'une unité. Un aimantage qui ferait chevaucher deux pièces est écarté. N'importe quels bords s'attirent : cela ne dit rien de la solution (`src/geometry/snap.ts`).

### Validation d'un carré

Code pur dans `src/geometry/validate.ts`, à partir des polygones transformés des pièces d'une zone :
1. aire totale des pièces de la zone = 144, à 1 % près (donc exactement le bon nombre de pièces) ;
2. recouvrements : somme des intersections deux à deux ≤ 3 % de 144. Les intersections sont calculées sur des parties convexes (Sutherland-Hodgman, l'heptagone 1c est découpé en deux) : la bibliothèque `polygon-clipping`, essayée d'abord, échoue sur les bords presque confondus, fréquents ici ;
3. enveloppe : plus petit rectangle englobant de l'enveloppe convexe (calipers tournants) avec deux côtés de 12 à 3 % près ;
4. remplissage : aire de l'union ≥ 97 % de l'aire de ce rectangle.

La rotation libre impose une tolérance ; ces seuils seront ajustés pendant les tests de jeu (tâche dédiée). Toute combinaison de pièces qui forme un carré parfait compte, pas seulement la solution d'origine : comme l'aire totale vaut 5 × 144, une équipe ne peut gagner qu'avec 5 carrés de 12.

### Vue de la table

Une table de 5 zones disposées en cercle, sans espace central utilisable. Chaque joueur voit sa propre zone en bas, en grand, et celles de ses coéquipiers autour, dans l'ordre des places, en plus petit mais lisibles. Les pièces des autres sont affichées en temps réel avec leur position et leur rotation. Aucun curseur, nom en surbrillance ou indicateur « en train de manipuler » n'est affiché, pour ne pas ouvrir de canal non verbal.

### Don

Glisser une de ses pièces sur la zone d'un coéquipier, puis la lâcher : la pièce change de propriétaire et se pose dans une zone libre de sa zone, avec la même rotation. Lâchée ailleurs hors de sa zone, elle revient à sa place. Le don est une transaction Firebase sur `owner` qui échoue si la pièce n'appartient plus au donneur.

### Modèle de données (branche `fsRooms/$code`)

```
fsRooms/$code
  facilitator: uid
  createdAt: horodatage serveur
  status: "lobby" | "playing" | "paused" | "finished"
  clock: { startedAt, pausedAt, pausedTotal }
  participants/$uid: { name, joinedAt, lastSeen }
  teams/$teamId
    seats: { 0: uid, 1: uid, ... 4: uid }
    observers/$uid: true
    finishedAt: horodatage | absent
    pieces/$pieceId: { owner: 0..4, x, y, rot, flip, shade, z }
    events/$pushId: { t, type: "give" | "valid" | "broken", piece?, from, to? }
```

- Joueurs et observateurs ne s'abonnent qu'à `teams/$leurEquipe` ; l'animateur s'abonne à tout.
- Pendant un glisser, la position est écrite au plus 10 fois par seconde, puis une dernière fois au lâcher.
- Les événements `valid` et `broken` sont écrits par le navigateur du propriétaire de la zone (il calcule déjà sa propre validation), sans rien afficher. Ils alimentent seulement le débrief.
- La victoire (`finishedAt`) est écrite par transaction par le premier navigateur de l'équipe qui constate 5 carrés valides.

### Règles Firebase (section `fsRooms`, dans `wip-limit-game`)

- Lecture : authentifié.
- `facilitator`, `status`, `clock`, `teams/*/seats`, `teams/*/observers` et le tirage initial des pièces : animateur seulement.
- `participants/$uid` : soi-même seulement, nom de 1 à 24 caractères.
- `pieces/$pieceId` : modifiable seulement si `status` vaut `playing` et si `auth.uid` est le joueur assis à la place `owner` actuelle. `owner` ne peut changer que vers une autre place de la même équipe. `shade` est immuable après le tirage.
- `events` : ajout seulement, par un joueur de l'équipe.
- Les règles sont testées dans `wip-limit-game/tests/fs-rules.test.ts` avec le simulateur de règles de poker-planning, copié dans `wip-limit-game/tests/`.
- `finishedAt` : écrit une fois, par un joueur de l'équipe ou l'animateur.

### Structure du code

- `src/geometry/` : pièces, transformations, validation, tirage (pur, testé).
- `src/game/` : état de la partie, calcul des métriques (pur, testé).
- `src/firebase.ts`, `src/room.ts` : seuls modules qui parlent à Firebase (copiés de `wip-limit-game`, branche `fsRooms`).
- `src/ui/` : écrans React (accueil, salle d'attente, table, vue animateur, débrief).
- `scripts/generate-kit.ts` : génère `public/kit-5-carres.pdf` avec `pdf-lib` à partir de `pieces.ts`.
- `dev/` : faux serveur Realtime Database (WebSocket) qui applique les vraies règles avec le simulateur de règles de poker-planning, faux modules Firebase branchés par un alias Vite (`npm run dev:fake`), et parcours Playwright à 7 navigateurs. Ni l'émulateur Firebase ni la base réelle ne sont joignables depuis l'environnement de développement.

### Kit présentiel

PDF A4 : page 1, règles (reprises de la fiche de l'auteur, sans la date) ; pages 2 à 4, les 5 carrés de 13 cm (deux par page A4, avec des marges compatibles avec les imprimantes), traits de coupe épais, pièces colorées en deux teintes ; page 5, consignes de préparation (imprimer sur papier épais, ou sur deux couleurs de papier) et de répartition dans 5 enveloppes : 3 pièces chacune, au hasard, sans jamais un carré complet dans une enveloppe ; page 6, questions de débrief. Le PDF est régénéré à chaque build et téléchargeable depuis l'accueil du jeu.

## Risks / Trade-offs

- **Tolérance de validation** : trop stricte, une équipe qui a réussi n'est pas reconnue ; trop large, un carré approximatif passe. → Seuils centralisés, tests unitaires sur des placements volontairement imparfaits, réglage pendant une session de test, et bouton animateur « Valider la partie » en dernier recours.
- **Quota Firebase partagé** : 100 connexions simultanées pour les trois jeux. Une session de 30 personnes laisse de la marge, mais pas deux grandes sessions simultanées sur des jeux différents. → Documenté dans le README ; estimation de trafic : environ 20 Mo pour 5 équipes pendant 30 minutes.
- **Règles dans un autre dépôt** : une erreur dans `fsRooms` peut casser la publication des règles de `wip-limit-game`. → Les tests de règles de `wip-limit-game` bloquent déjà la publication ; on y ajoute ceux de `fsRooms`.
- **Canal non verbal résiduel** : un joueur peut bouger une pièce pour « montrer » quelque chose. C'est aussi vrai sur une vraie table ; l'animateur et les observateurs le relèvent au débrief.
- **Validation calculée par les clients** : un joueur technique pourrait tricher. Acceptable pour un atelier.

## Open Questions

- Durée et public à afficher sur la carte de la boîte à outils (proposition : 20 à 40 min, équipes de 5, à distance ou en salle avec le kit).
