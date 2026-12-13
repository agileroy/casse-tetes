/** Textes partagés par le jeu en ligne et le kit PDF. */

export const RULES = {
  objective:
    'Le travail est terminé lorsque chacun a devant lui un carré parfait, de même taille que les carrés des autres membres du groupe.',
  rules: [
    'Aucun d’entre vous ne peut communiquer, de façon verbale ou non verbale.',
    'Aucun d’entre vous ne peut demander une pièce à un autre, ni lui signaler qu’il a besoin d’une pièce.',
    'Vous ne devez pas placer vos pièces au centre pour que les autres les prennent.',
    'Vous ne devez pas faire le carré de l’autre.',
    'Vous pouvez donner vos pièces à un autre membre de l’équipe.',
  ],
  preparation: [
    'Formez des équipes de 5 personnes, installées autour d’une table ou par terre.',
    'Les autres personnes peuvent être observateurs : chacun regarde le travail de son équipe sans participer.',
    'Chaque équipe reçoit 5 enveloppes de pièces qui lui permettront de reconstituer des carrés.',
  ],
};

/** Rappel court des règles, affiché sur l'écran de jeu. */
export const RULES_SHORT: { text: string; allowed?: boolean }[] = [
  { text: 'Aucun mot, aucun geste' },
  { text: 'Ne rien demander' },
  { text: 'Ne pas faire le carré d’un autre' },
  { text: 'On peut seulement donner ses pièces', allowed: true },
];

export const DEBRIEF_QUESTIONS = [
  'Qu’avez-vous ressenti quand vous aviez fini votre carré et que les autres non ?',
  'Qui a donné une pièce spontanément ? Qu’est-ce qui vous a poussé à donner, ou à garder ?',
  'Quelqu’un a-t-il dû défaire un carré « fini » ? Comment l’avez-vous vécu ?',
  'Qu’ont remarqué les observateurs que les joueurs n’ont pas vu ?',
  'Dans votre équipe, qui « garde ses pièces » sans voir le besoin des autres ?',
  'Que retenez-vous pour votre façon de travailler ensemble ?',
];
