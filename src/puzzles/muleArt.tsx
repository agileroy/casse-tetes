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
export const STRIP_X0 = 38;
export const STRIP_W = 24;

const MULE = { body: '#9a7350', shade: '#7d5a3c', belly: '#c9a47c', muzzle: '#e6cfae', dark: '#3a2c22', mane: '#4b3627' };
const RIDER = { hat: '#7c4a1e', skin: '#f2c9a0', shirt: '#2f6f9f', jeans: '#2b3e63', boot: '#5a3214', scarf: '#c2410c', blanket: '#b91c1c' };

/**
 * Un mulet debout, tourné vers la gauche, dans la moitié haute (y 0 à 50) : dos plat (y 23), ventre (y 40),
 * pattes avant (x 21 à 33) et arrière (x 67 à 79) symétriques, sabots qui touchent la ligne du milieu.
 * Sur une carte (moitié gauche, tournée d'un quart de tour), ces formes composent un autre mulet :
 * les deux corps deviennent ses pattes, les pattes deviennent son ventre et les sabots, des sangles.
 */
function Mule() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* queue */}
      <path d="M86 27 C 91 26.5, 94.5 28, 96.5 31" stroke={MULE.mane} strokeWidth="1.8" fill="none" />
      <path d="M95.5 29.5 C 98.5 30.5, 99.4 34, 97.6 36 C 95.6 35, 94.6 32, 95.5 29.5 Z" fill={MULE.mane} />
      {/* corps */}
      <path d="M20 27 C 21 24, 25 23, 30 23 L 72 23 C 80 23, 86 24, 88 29 C 90 34, 87.5 39, 82 40 L 30 40 C 24 40, 20 36.5, 20 31 Z" fill={MULE.body} />
      <path d="M30 37.6 C 44 39.6, 62 39.6, 76 37.8 L 76 40 L 30 40 Z" fill={MULE.belly} opacity="0.9" />
      {/* pattes : une paire à l'avant, une à l'arrière, serrées (sur la carte, elles font le ventre de l'autre mulet) */}
      {[21, 67].map((x) => (
        <g key={x}>
          <path d={`M${x} 35 L ${x + 12} 35 L ${x + 12} 47 L ${x} 47 Z`} fill={MULE.body} />
          <path d={`M${x + 6} 40 L ${x + 6} 47`} stroke={MULE.shade} strokeWidth="0.7" />
          <rect x={x - 0.2} y="47" width="12.4" height="3" rx="0.6" fill={MULE.dark} />
          <path d={`M${x + 6} 47 L ${x + 6} 50`} stroke={MULE.shade} strokeWidth="0.6" />
        </g>
      ))}
      {/* encolure et tête */}
      <path d="M21 33 C 19 26, 16.5 20, 13 15 L 18.6 11 C 21.5 16, 25.5 21, 31 24 Z" fill={MULE.body} />
      <path d="M16 9 C 12 7, 6 9, 3 14 C 2 17, 3.5 19.6, 6.2 19.6 C 9.2 19.2, 13 17.2, 16.5 14.6 C 18.6 12.6, 18.2 10, 16 9 Z" fill={MULE.body} />
      <path d="M3 14.6 C 2.2 17, 3.6 19.8, 6.2 19.6 C 7.8 19.4, 8.4 17.6, 7.4 16 C 6.4 14.6, 4.4 13.8, 3 14.6 Z" fill={MULE.muzzle} />
      {/* oreilles */}
      <path d="M14.4 9.4 C 14.6 5.4, 15.8 2.4, 17.6 0.9 C 18.4 4.2, 17.4 7.4, 16.2 9.9 Z" fill={MULE.body} />
      <path d="M12.2 9.6 C 11.6 5.6, 12 2.6, 13.4 0.8 C 14.8 3.8, 14.8 7, 14 9.8 Z" fill={MULE.shade} />
      {/* crinière */}
      <path d="M16.4 10.4 C 20 14.6, 24 19.4, 29.5 23.4" stroke={MULE.mane} strokeWidth="2" fill="none" strokeDasharray="1.4 0.7" />
      {/* œil, naseau, bouche, licol */}
      <circle cx="10" cy="12.6" r="0.75" fill={MULE.dark} />
      <circle cx="4.4" cy="16.3" r="0.45" fill={MULE.dark} />
      <path d="M4 18.6 C 4.8 19.1, 5.8 19.1, 6.6 18.7" stroke={MULE.dark} strokeWidth="0.4" fill="none" />
      <path d="M7.6 14.2 C 9.6 15.8, 11.8 16.2, 13.8 15.2 M 12.6 10 L 11.4 16.6" stroke={RIDER.scarf} strokeWidth="0.7" fill="none" />
    </g>
  );
}

/** Sous la bande, la carte se termine autrement : le corps s'affine en sabot (les pattes du mulet de la carte). */
function CardDecoy() {
  return (
    <g>
      <path d="M37.5 23 C 40 24, 42.5 26, 44.5 27 L 44.5 36 C 42.5 37, 40 39, 37.5 40 Z" fill={MULE.body} />
      <rect x="44" y="26.6" width="4.6" height="9.8" rx="0.8" fill={MULE.dark} />
      <path d="M37.5 60 C 40 61, 42.5 63, 44.5 64 L 44.5 73 C 42.5 74, 40 76, 37.5 77 Z" fill={MULE.body} />
      <rect x="44" y="63.6" width="4.6" height="9.8" rx="0.8" fill={MULE.dark} />
    </g>
  );
}

/** Le cavalier assis sur le mulet du haut, regardant vers la gauche. */
function Rider() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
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
        <rect x="0" y="0" width={STRIP_X0} height={COMP} />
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
