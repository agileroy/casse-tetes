# Casse-têtes, seul ou en équipe

Deux casse-têtes dans le navigateur : le jeu des 5 carrés (en équipe, `#/carres`) et les mulets de Sam Loyd (seul, `#/mulets`), réunis sur un accueil commun (`#/`). Thème « Atelier papier ».

## Le jeu des 5 carrés

Le puzzle coopératif d'Alex Bavelas, en ligne : 5 joueurs, 15 pièces, aucun mot. On ne peut que donner ses pièces. La partie est gagnée quand chacun a devant lui un carré parfait de même taille.

Jouer : **https://agileroy.github.io/casse-tetes/** 

L'écran de jeu s'adapte à la largeur : sur téléphone et tablette, les quatre coéquipiers en vignettes en haut et sa zone en grand ; sur ordinateur, une table ovale avec sa zone en bas et les coéquipiers autour. Les règles sont rappelées au-dessus de la table.

## Tuto vidéo

Un tuto vidéo de 1 min 15, avec sous-titres, est intégré à l'accueil (`public/video/`) : le jeu des 5 carrés en mode test, l'animation d'une session, les mulets et le kit papier.

## Animer une session

1. Ouvre le jeu et clique sur « Créer une salle » : tu arrives sur la table animateur.
2. Partage le lien ou le code de 4 lettres. Chaque participant choisit un pseudo (sans compte).
3. « Former les équipes » tire des équipes de 5 au hasard. Les participants en plus deviennent observateurs.
4. « Démarrer la partie » distribue 3 pièces au hasard à chaque joueur, sans jamais un carré complet.
5. Pendant la partie : pause, reprise, fin, remplacement d'un joueur absent par un observateur, validation à la main.
6. À la fin : débrief à l'écran (temps, dons par joueur, carrés justes défaits) et questions pour en parler.

L'option « Afficher l'état des carrés » montre à l'animateur seul quelles zones sont justes. Elle est désactivée par défaut, au cas où il partage son écran : personne ne doit savoir que son carré est juste avant la fin de toute l'équipe.

Pour jouer en salle : le kit PDF (règles, patron des 5 carrés de 13 cm, préparation des enveloppes) est téléchargeable depuis l'accueil.

## Tester seul

Le bouton « Tester seul » de l'accueil (adresse `#/test`) ouvre une partie locale où tu joues les 5 places à tour de rôle : boutons « Joueur 1 » à « Joueur 5 » ou touches 1 à 5. Mêmes règles que le vrai jeu, sans Firebase ni salle : rien n'est enregistré. Aides : nouvelle distribution, affichage de l'état des carrés, « Placer la solution » pour voir la victoire et le débrief.

## Casse-tête solo : les mulets de Sam Loyd

À l'adresse `#/mulets` (« Jouer aux mulets » sur l'accueil) : deux cartes de mulets et une bande de deux cavaliers, à placer pour que chaque cavalier soit assis sur un mulet. Illustration originale dessinée pour le jeu. Sans Firebase.

## Règles imposées par l'outil

- Pas de chat, de réaction ni de curseur visible des autres.
- Chacun voit toute la table de son équipe, mais n'agit que dans sa zone : déplacer, faire pivoter librement, retourner (miroir).
- Pour donner une pièce, on la lâche sur la zone d'un coéquipier. Le don est définitif : on ne peut ni demander, ni refuser, ni reprendre. Le receveur peut seulement la redonner.
- Pas de centre de table : une pièce lâchée hors des zones revient à sa place.
- Aimantage bord à bord : un bord presque collé à un autre s'aligne, sans rien dire de la solution.
- Les teintes des pièces sont tirées au hasard : elles ne disent rien des carrés.

## Développement

```bash
npm install
npm test           # géométrie (pièces, validation, aimantage, tirage) et métriques
npm run kit        # génère public/kit-5-carres.pdf (fait aussi par npm run build)
npm run dev        # contre le vrai projet Firebase
```

Essai local sans Firebase, à plusieurs onglets (chaque onglet est un joueur différent) :

```bash
npm run fake-server   # faux serveur, qui applique les règles de ../wip-limit-game/database.rules.json
npm run dev:fake      # dans un autre terminal
python3 dev/e2e.py    # parcours complet à 7 navigateurs (Playwright)
```

Mode test, sur le site construit :

```bash
npm run build && npx vite preview
python3 dev/e2e-test-mode.py
python3 dev/e2e-mulets.py   # avec npm run dev:fake
```

## Architecture

- `src/geometry/` : les 15 pièces (seule source des formes, pour le jeu et le PDF), transformations, reconnaissance d'un carré, aimantage, tirage. Code pur et testé.
- `src/game/` : métriques du débrief, disposition de la table, textes partagés avec le PDF.
- `src/room.ts` : seul module qui parle à Firebase.
- `src/ui/` : accueil, salle d'attente, table de jeu (SVG), vue animateur, débrief.
- `scripts/generate-kit.ts` : kit PDF.

## Firebase partagé

Le projet Firebase `limit-wip-vleroy` est partagé avec [Rush en cuisine](https://github.com/agileroy/wip-limit-game) et [Une chose à la fois](https://github.com/agileroy/context-switching-game). Ce jeu n'écrit que sous `fsRooms` (salles) et `fsBoards` (tables). Ses règles de sécurité sont dans les sections du même nom de `wip-limit-game/database.rules.json`, testées et publiées par le workflow de ce dépôt-là (wip-limit-game) : toute évolution des données de ce jeu doit y être reportée.

Une salle et ses tables peuvent être effacées par l'animateur, et par n'importe qui 30 jours après la création. Le navigateur de l'animateur garde la liste des salles qu'il a créées (`fs-my-rooms`) et efface celles de plus de 30 jours, avec leurs tables, à sa prochaine visite de l'accueil (`src/expiry.ts`, `sweepMyExpiredRooms` dans `src/room.ts`).

Chaque pull request lance les tests et le build, sans rien publier.

Quota de l'offre gratuite, pour les trois jeux réunis : 100 connexions simultanées et 10 Go téléchargés par mois. Une partie de 5 équipes pendant 30 minutes consomme environ 20 Mo.

## Déploiement

Chaque push sur `main` lance `.github/workflows/deploy.yml` : tests, génération du kit, build, puis publication sur GitHub Pages.
