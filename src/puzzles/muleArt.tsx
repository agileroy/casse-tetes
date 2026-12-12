/**
 * Illustration originale du casse-tête des mulets, dessinée pour ce jeu.
 * Tout est dessiné dans le repère de la solution : un carré de 100 × 100 unités.
 * - en haut, un mulet debout tourné vers la gauche, son cavalier sur le dos ;
 * - en bas, le même dessin tourné de 180° (symétrie centrale).
 * Les cartes des mulets sont la moitié gauche (x 0 à 50) et la moitié droite de ce dessin, sans les cavaliers :
 * grâce à la symétrie, les deux cartes sont identiques. La bande des cavaliers est la bande centrale
 * (x 38 à 62) du dessin complet : elle cache la jonction des deux cartes. Sous la bande, chaque carte porte
 * un leurre (CardDecoy) : posée de travers, comme au départ, la carte montre alors un mulet entier,
 * à l'image de la carte de Sam Loyd.
 */

export const COMP = 100;
export const CARD_W = 50;
export const STRIP_X0 = 35;
export const STRIP_W = 30;

const MULE = { body: '#9a7350', shade: '#7d5a3c', belly: '#c9a47c', muzzle: '#e6cfae', dark: '#3a2c22', mane: '#4b3627' };
const RIDER = { hat: '#7c4a1e', skin: '#f2c9a0', shirt: '#2f6f9f', jeans: '#2b3e63', boot: '#5a3214', scarf: '#c2410c', blanket: '#b91c1c' };

/**
 * Un mulet au grand galop, tourné vers la gauche, dans la moitié haute (y 0 à 50) : dos à y 21, ventre à y 33,
 * pattes avant lancées droit devant, pattes arrière droit derrière, à hauteur du ventre (y 24 à 34).
 *
 * Une carte (moitié gauche du dessin) tournée d'un quart de tour dans le sens inverse des aiguilles d'une montre
 * montre alors un autre mulet, qui broute : sa tête baissée et ses pattes avant sont la tête et les pattes avant
 * du mulet du haut, sa croupe, sa queue et ses pattes arrière sont celles du mulet du bas (retourné). Son dos est
 * dessiné sous la bande des cavaliers (CardDecoy), à la même épaisseur que le corps porté par la bande : posée seule
 * sur une carte, la bande montre donc un cavalier bien assis sur ce mulet, et le blanc de la bande ne cache que le
 * vide sous son ventre.
 */
function Mule() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* queue au vent */}
      <path d="M82.5 23.5 C 88 20, 92 17.2, 96.4 15.8" stroke={MULE.mane} strokeWidth="1.8" fill="none" />
      <path d="M95 14.2 C 97.8 12.8, 99.6 14.6, 99.2 16.8 C 97.6 17.8, 95.4 17.2, 95 14.2 Z" fill={MULE.mane} />
      {/* pattes du fond */}
      <path d="M27 25.6 C 20 25, 13 24.4, 7.6 24.2 L 7.6 27.6 C 13 27.8, 20 28.4, 27.4 29.6 Z" fill={MULE.shade} />
      <rect x="3.4" y="23.6" width="4.6" height="4.2" rx="0.8" fill={MULE.dark} />
      <path d="M72 25.6 C 79 25, 86 24.4, 91.4 24.2 L 91.4 27.6 C 86 27.8, 79 28.4, 71.6 29.6 Z" fill={MULE.shade} />
      <rect x="91" y="23.6" width="4.6" height="4.2" rx="0.8" fill={MULE.dark} />
      {/* corps */}
      <path d="M24 25 C 27 21.5, 36 21, 50 21 C 62 21, 72 20.6, 79 22 C 85 24, 85.6 30, 80.6 32.6 C 72 34, 58 33, 48 33 C 38 33, 29 33.6, 25 30.6 Z" fill={MULE.body} />
      {/* pattes du devant */}
      <path d="M28 28.8 C 21 29.6, 14 30.2, 7.8 30.4 L 7.8 33.6 C 14 33.6, 21 33.4, 28.4 32.6 Z" fill={MULE.body} />
      <rect x="3.6" y="29.8" width="4.6" height="4.2" rx="0.8" fill={MULE.dark} />
      <path d="M71 28.8 C 78 29.6, 85 30.2, 91.2 30.4 L 91.2 33.6 C 85 33.6, 78 33.4, 70.6 32.6 Z" fill={MULE.body} />
      <rect x="90.8" y="29.8" width="4.6" height="4.2" rx="0.8" fill={MULE.dark} />
      {/* encolure et tête */}
      <path d="M33 22 C 28 17.5, 24 13, 19.5 9.5 L 13.5 14 C 17 18.5, 21 23, 26 28 Z" fill={MULE.body} />
      <path d="M19 8.5 C 15 6, 9 8.5, 5.5 13 C 4 15.5, 5 18.6, 7.8 18.8 C 11 18.6, 15 16.6, 18.4 13.8 C 20.6 12, 20.8 9.8, 19 8.5 Z" fill={MULE.body} />
      <path d="M5.5 13.5 C 4.2 15.6, 5.2 18.6, 7.8 18.8 C 9.4 18.6, 9.8 16.8, 8.8 15.2 C 7.8 13.8, 6.6 13, 5.5 13.5 Z" fill={MULE.muzzle} />
      {/* oreilles couchées */}
      <path d="M15.4 8.4 C 16.4 4.8, 18.4 2, 21 0.8 C 20.6 4, 18.8 6.8, 17.2 8.8 Z" fill={MULE.shade} />
      <path d="M17 8.6 C 18.6 5.2, 21 2.6, 24 1.8 C 23.2 4.8, 21 7.4, 19 9.4 Z" fill={MULE.body} />
      {/* crinière */}
      <path d="M19.6 10.2 C 23 13.6, 27 17.8, 31.6 21.6" stroke={MULE.mane} strokeWidth="2" fill="none" strokeDasharray="1.4 0.7" />
      {/* œil, naseau, bouche, licol */}
      <circle cx="12.2" cy="12" r="0.75" fill={MULE.dark} />
      <circle cx="6.4" cy="15.2" r="0.45" fill={MULE.dark} />
      <path d="M6 17.6 C 6.8 18.1, 7.8 18.1, 8.6 17.7" stroke={MULE.dark} strokeWidth="0.4" fill="none" />
      <path d="M9.4 13.4 C 11.4 15, 13.6 15.4, 15.6 14.4 M 14.6 9.4 L 13.4 15.8" stroke={RIDER.scarf} strokeWidth="0.7" fill="none" />
    </g>
  );
}

/**
 * Le dos du mulet de la carte, sous la bande : de x 35 (son ventre) à x 47 (son dos), 12 unités d'épaisseur,
 * comme le corps (y 21 à 33) que porte la bande des cavaliers. Deux sangles de harnais, comme sur la carte originale.
 */
function CardDecoy() {
  return (
    <g>
      {/* garrot (côté tête) et croupe (côté queue) arrondis, raccordés à l'encolure et à la croupe visibles */}
      <path d="M35.2 21 C 38.6 21.4, 44.6 25, 46.8 31.4 C 47.6 38, 46.4 45, 46.4 50 C 46.4 55, 47.6 62, 46.8 68.4 C 45.6 74.6, 41.4 79.4, 36.4 79.8 L 35.2 79.8 Z" fill={MULE.body} />
      <rect x="35.2" y="36" width="12.2" height="1.6" fill={MULE.mane} />
      <rect x="35.2" y="62.4" width="12.2" height="1.6" fill={MULE.mane} />
    </g>
  );
}

/** Le cavalier assis sur le mulet du haut, regardant vers la gauche. */
function Rider() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round" transform="translate(0 -2)">
      {/* couverture de selle */}
      <path d="M41 23 L59 23 L58.5 31 L41.5 31 Z" fill={RIDER.blanket} />
      <path d="M41.5 29.6 L58.5 29.6" stroke="#fde68a" strokeWidth="0.6" strokeDasharray="1 0.8" />
      {/* jambe */}
      <path d="M46 21 C 49 22, 51 24, 51 28 L 50.5 34 L 47.4 34 L 47.5 28 C 47.5 26, 46 25, 44.5 24 Z" fill={RIDER.jeans} />
      <path d="M46.4 33.4 L 51.6 33.4 C 52 35.4, 50.8 36.6, 48.8 36.6 L 44.6 36.6 C 44.4 35, 45.2 33.8, 46.4 33.4 Z" fill={RIDER.boot} />
      {/* torse */}
      <path d="M45 10.5 C 48 9.6, 51.5 9.8, 53 11 L 53.5 21.5 L 44.5 22 C 44 18, 44 14, 45 10.5 Z" fill={RIDER.shirt} />
      <path d="M45.4 10.6 L 49 13 L 52.6 10.8" stroke={RIDER.scarf} strokeWidth="1.4" fill="none" />
      {/* bras tenant les rênes */}
      <path d="M46 12.5 C 43.5 15, 42 18, 41.4 21" stroke={RIDER.shirt} strokeWidth="2.4" fill="none" />
      <circle cx="41.3" cy="21.6" r="1.1" fill={RIDER.skin} />
      {/* tête et chapeau */}
      <circle cx="48.8" cy="7" r="2.9" fill={RIDER.skin} />
      <path d="M46 7.3 L 45 7.6" stroke={RIDER.skin} strokeWidth="1.2" />
      <path d="M43.8 4.4 C 46 3.6, 52 3.6, 54.2 4.6 C 53 5.2, 45 5.2, 43.8 4.4 Z" fill={RIDER.hat} />
      <path d="M46 4.4 C 46 1.4, 51.6 1.2, 51.8 4.4 Z" fill={RIDER.hat} />
      <circle cx="47.2" cy="6.8" r="0.4" fill={MULE.dark} />
    </g>
  );
}

/** Le dessin complet de la solution. */
export function Composition({ riders = true }: { riders?: boolean }) {
  const half = (
    <g>
      <Mule />
      {riders && <Rider />}
    </g>
  );
  return (
    <g>
      {half}
      <g transform={`rotate(180 ${COMP / 2} ${COMP / 2})`}>{half}</g>
    </g>
  );
}

/** Une carte de mulet : la moitié gauche du dessin, sans les cavaliers. Repère local : 0..50 × 0..100. */
export function MuleCard({ id }: { id: string }) {
  return (
    <g>
      <clipPath id={`clip-${id}`}>
        <rect x="0" y="0" width={CARD_W} height={COMP} />
      </clipPath>
      <rect className="mule-card" x="0" y="0" width={CARD_W} height={COMP} rx="2" />
      <clipPath id={`clip-${id}-visible`}>
        <rect x="0" y="0" width={STRIP_X0 + 1} height={COMP} />
      </clipPath>
      <g clipPath={`url(#clip-${id})`}>
        <g clipPath={`url(#clip-${id}-visible)`}>
          <Composition riders={false} />
        </g>
        <CardDecoy />
      </g>
      <rect className="mule-card-edge" x="0" y="0" width={CARD_W} height={COMP} rx="2" />
    </g>
  );
}

/** La bande des cavaliers : la bande centrale du dessin complet. Repère local : 0..24 × 0..100. */
export function RiderStrip() {
  return (
    <g>
      <clipPath id="clip-strip">
        <rect x="0" y="0" width={STRIP_W} height={COMP} />
      </clipPath>
      <rect className="mule-card" x="0" y="0" width={STRIP_W} height={COMP} rx="2" />
      <g clipPath="url(#clip-strip)">
        <g transform={`translate(${-STRIP_X0} 0)`}>
          <Composition />
        </g>
      </g>
      <rect className="mule-card-edge" x="0" y="0" width={STRIP_W} height={COMP} rx="2" />
    </g>
  );
}
