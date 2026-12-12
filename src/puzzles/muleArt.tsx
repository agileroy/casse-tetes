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
 * Un mulet au galop, tourné vers la gauche, dans la moitié haute (y 0 à 50) : pattes avant lancées vers l'avant,
 * pattes arrière vers l'arrière. Une carte (moitié gauche du dessin) tournée d'un quart de tour dans le sens
 * inverse des aiguilles d'une montre montre alors un autre mulet, tête baissée vers le sol, pattes repliées :
 * le poitrail et la croupe des deux mulets galopants font son corps, leurs pattes lancées deviennent ses pattes,
 * et le dos du mulet de la carte est dessiné sous la bande des cavaliers (CardDecoy).
 */
function Mule() {
  const hoof = (pts: string) => <polygon points={pts} fill={MULE.dark} />;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* queue au vent */}
      <path d="M82 24.5 C 87.5 21.8, 92 19.6, 96.6 18.8" stroke={MULE.mane} strokeWidth="1.8" fill="none" />
      <path d="M95.2 17.2 C 98 16.2, 99.6 18.2, 99 20.2 C 97.4 21, 95.4 20.2, 95.2 17.2 Z" fill={MULE.mane} />
      {/* pattes du fond */}
      <path d="M33 30 C 27 34, 20 38.5, 12.4 41.4 L 13.2 44.4 C 21 42.4, 28.6 38.6, 35 33.4 Z" fill={MULE.shade} />
      {hoof('9.8,41.6 13,40.8 14,44.6 10.6,45.6')}
      <path d="M70 31 C 77 34.6, 84 38, 90.6 40 L 90 43.2 C 82.6 41.6, 75 38.6, 68 35 Z" fill={MULE.shade} />
      {hoof('90.2,39.6 93.6,40.6 92.8,44.4 89.4,43.4')}
      {/* corps */}
      <path d="M23 26 C 26 21, 36 20.5, 50 21 C 62 21.5, 72 20, 79 22.5 C 85 25, 85.5 32, 80 34.5 C 70 36.5, 56 35, 46 35 C 36 35.5, 27 35, 24 31.5 Z" fill={MULE.body} />
      <path d="M30 33.6 C 42 35.6, 60 35.2, 74 34 C 66 35.8, 52 36, 44 35.8 C 38 36, 33 35.4, 30 33.6 Z" fill={MULE.belly} />
      {/* pattes du devant */}
      <path d="M30 31 C 24 36.5, 18 42, 11.6 46 L 13.6 48.4 C 20.6 45, 27.4 40, 33.6 34 Z" fill={MULE.body} />
      {hoof('9.6,45.4 12.2,44.2 14,47.6 11.4,49.4')}
      <path d="M73 31 C 79 36.4, 84.6 41.6, 88.8 46.2 L 86.8 48.4 C 81.6 44.4, 76 39.8, 70.6 35 Z" fill={MULE.body} />
      {hoof('87.8,45.2 90.8,47.4 88.6,49.6 85.8,47.6')}
      {/* encolure et tête */}
      <path d="M31 23 C 27 18, 23 13.5, 18.5 10 L 12.5 14.5 C 16 19, 19.5 25, 24 31 Z" fill={MULE.body} />
      <path d="M19 8.5 C 15 6, 9 8.5, 5.5 13 C 4 15.5, 5 18.6, 7.8 18.8 C 11 18.6, 15 16.6, 18.4 13.8 C 20.6 12, 20.8 9.8, 19 8.5 Z" fill={MULE.body} />
      <path d="M5.5 13.5 C 4.2 15.6, 5.2 18.6, 7.8 18.8 C 9.4 18.6, 9.8 16.8, 8.8 15.2 C 7.8 13.8, 6.6 13, 5.5 13.5 Z" fill={MULE.muzzle} />
      {/* oreilles couchées */}
      <path d="M15.4 8.4 C 16.4 4.8, 18.4 2, 21 0.8 C 20.6 4, 18.8 6.8, 17.2 8.8 Z" fill={MULE.shade} />
      <path d="M17 8.6 C 18.6 5.2, 21 2.6, 24 1.8 C 23.2 4.8, 21 7.4, 19 9.4 Z" fill={MULE.body} />
      {/* crinière */}
      <path d="M18.6 10.4 C 22 13.8, 26 18.4, 30.6 22.6" stroke={MULE.mane} strokeWidth="2" fill="none" strokeDasharray="1.4 0.7" />
      {/* œil, naseau, bouche, licol */}
      <circle cx="12.2" cy="12" r="0.75" fill={MULE.dark} />
      <circle cx="6.4" cy="15.2" r="0.45" fill={MULE.dark} />
      <path d="M6 17.6 C 6.8 18.1, 7.8 18.1, 8.6 17.7" stroke={MULE.dark} strokeWidth="0.4" fill="none" />
      <path d="M9.4 13.4 C 11.4 15, 13.6 15.4, 15.6 14.4 M 14.6 9.4 L 13.4 15.8" stroke={RIDER.scarf} strokeWidth="0.7" fill="none" />
    </g>
  );
}

/**
 * Sous la bande, la carte porte le dos du mulet de la carte : une bande de corps qui relie le poitrail et la croupe,
 * avec deux sangles de harnais, comme sur la carte originale.
 */
function CardDecoy() {
  return (
    <g>
      <path d="M35.2 19.5 C 41 19, 45.6 20.4, 47.4 24.5 C 48.2 34, 46.6 45, 46.6 50 C 46.6 55, 48.2 66, 47.4 75.5 C 45.6 79.6, 41 81, 35.2 80.5 Z" fill={MULE.body} />
      <rect x="35.2" y="36.4" width="12.6" height="1.6" fill={MULE.mane} />
      <rect x="35.2" y="62" width="12.6" height="1.6" fill={MULE.mane} />
    </g>
  );
}

/** Le cavalier assis sur le mulet du haut, regardant vers la gauche. */
function Rider() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round" transform="translate(0 -1)">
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
