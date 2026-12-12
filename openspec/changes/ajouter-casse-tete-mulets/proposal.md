## Why

L'auteur veut un casse-tête pour un joueur à côté du jeu d'équipe : les mulets de Sam Loyd (1858), qu'on trouve en ligne seulement sous forme de fiches à découper, avec des illustrations de mauvaise qualité.

## What Changes

- Un casse-tête solo à l'adresse `#/mulets`, accessible depuis l'accueil (« Jouer aux mulets »).
- Trois cartes : deux cartes de mulets identiques et une bande de deux cavaliers (l'un à l'endroit, l'autre à l'envers). On les déplace et on les tourne par quarts de tour.
- Gagné quand chaque cavalier est assis sur un mulet : une carte de mulet tournée d'un demi-tour, collée à l'autre dans sa longueur, et la bande des cavaliers sur la jonction. Toute orientation de l'ensemble est acceptée ; la table se remet ensuite à l'endroit.
- Illustration originale en SVG (mulets et cavaliers dessinés pour le jeu), construite à partir de l'image de la solution : les cartes et la bande en sont des découpes, ce qui garantit que la solution tombe juste. Comme sur la carte de Sam Loyd, chaque carte de départ montre un mulet entier, qui est un leurre : ses pattes sont les corps des vrais mulets, son ventre leurs pattes et ses sangles leurs sabots. La partie de la carte cachée par la bande dans la solution porte les sabots du leurre.
- Aimantage quand une carte est lâchée près de sa place, indices progressifs, chrono, nombre de coups, « Voir la solution ».
- Sans Firebase : rien n'est enregistré.

## Capabilities

### New Capabilities

- `casse-tete-mulets` : le casse-tête solo.

### Modified Capabilities

## Impact

- Nouveaux `src/puzzles/muleArt.tsx`, `src/puzzles/mules.ts` (logique pure, testée), `src/ui/MulesPuzzle.tsx` ; route dans `src/App.tsx`, carte sur l'accueil.
