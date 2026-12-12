/**
 * Illustration originale du casse-tête des mulets, dessinée pour ce jeu.
 * Tout est dessiné dans le repère de la solution : un carré de 100 × 100 unités.
 * - en haut, un mulet debout tourné vers la gauche, son cavalier sur le dos ;
 * - en bas, le même dessin tourné de 180° (symétrie centrale).
 * Les cartes des mulets sont la moitié gauche (x 0 à 50) et la moitié droite de ce dessin, sans les cavaliers :
 * grâce à la symétrie, les deux cartes sont identiques. La bande des cavaliers est la bande centrale
 * (x 38 à 62) du dessin complet : elle cache la jonction des deux cartes.
 */

export const COMP = 100;
export const CARD_W = 50;
export const STRIP_X0 = 38;
export const STRIP_W = 24;

const MULE = { body: '#9a7350', shade: '#7d5a3c', belly: '#c9a47c', muzzle: '#e6cfae', dark: '#3a2c22', mane: '#4b3627' };
const RIDER = { hat: '#7c4a1e', skin: '#f2c9a0', shirt: '#2f6f9f', jeans: '#2b3e63', boot: '#5a3214', scarf: '#c2410c', blanket: '#b91c1c' };

/** Un mulet debout, tourné vers la gauche, dans la moitié haute (y 0 à 50). */
function Mule() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* queue */}
      <path d="M86 27 C 93 30, 94 37, 92 44" stroke={MULE.mane} strokeWidth="1.6" fill="none" />
      <path d="M92 41 C 95 43, 94 47, 91 48 C 89 46, 89 43, 92 41 Z" fill={MULE.mane} />
      {/* pattes du fond (plus sombres) */}
      <path d="M30 37 L29 47.5 L32 47.5 L33 37 Z" fill={MULE.shade} />
      <path d="M77 37 L79 47.5 L82 47.5 L81 36 Z" fill={MULE.shade} />
      <rect x="28.6" y="46.6" width="3.8" height="2.2" rx="0.6" fill={MULE.dark} />
      <rect x="78.6" y="46.6" width="3.8" height="2.2" rx="0.6" fill={MULE.dark} />
      {/* corps */}
      <path
        d="M24 27 C 30 23, 46 24, 60 24 C 72 24, 80 21, 86 25 C 90 29, 89 37, 84 40 C 76 43, 62 41, 50 41 C 38 41, 30 42, 25 39 C 21 36, 20 30, 24 27 Z"
        fill={MULE.body}
      />
      <path d="M30 39.5 C 40 42.5, 62 42, 76 41 C 66 38, 44 38.5, 30 39.5 Z" fill={MULE.belly} opacity="0.85" />
      {/* pattes du devant */}
      <path d="M25 36 L23 47.5 L26.2 47.5 L29 37 Z" fill={MULE.body} />
      <path d="M82 35 L84.5 47.5 L87.6 47.5 L86.5 34 Z" fill={MULE.body} />
      <rect x="22.6" y="46.6" width="3.9" height="2.2" rx="0.6" fill={MULE.dark} />
      <rect x="84.2" y="46.6" width="3.9" height="2.2" rx="0.6" fill={MULE.dark} />
      {/* encolure et tête */}
      <path d="M27 29 C 24 24, 20 18, 15 14 L 10 17 C 13 22, 16 29, 22 35 Z" fill={MULE.body} />
      <path d="M15 12 C 11 11, 6 13, 3.5 18 C 2.5 21, 4 23, 6.5 23 C 9 22.5, 12 21, 14 18.5 C 16 16.5, 17 13.5, 15 12 Z" fill={MULE.body} />
      <path d="M3.5 18.5 C 2.8 21, 4 23.2, 6.5 23 C 8 22.8, 8.6 21, 7.6 19.4 C 6.5 18, 4.6 17.6, 3.5 18.5 Z" fill={MULE.muzzle} />
      {/* oreilles */}
      <path d="M14.5 12.5 C 15 8, 16.5 4.5, 18.5 3 C 19 6.5, 17.6 10.5, 16.2 13 Z" fill={MULE.body} />
      <path d="M12.6 12 C 12 7.6, 12.6 4, 14 2.2 C 15.2 5.6, 15 9.6, 14.2 12.4 Z" fill={MULE.shade} />
      <path d="M17.2 6.5 C 17.6 5.4, 18 4.6, 18.3 4.2" stroke={MULE.muzzle} strokeWidth="0.6" fill="none" />
      {/* crinière */}
      <path d="M15.5 12.5 C 19 15, 23 20, 27.5 27" stroke={MULE.mane} strokeWidth="2.2" fill="none" strokeDasharray="1.6 0.8" />
      {/* œil, naseau, bouche */}
      <circle cx="10.4" cy="15.6" r="0.75" fill={MULE.dark} />
      <circle cx="4.6" cy="19.6" r="0.45" fill={MULE.dark} />
      <path d="M4.2 21.8 C 5 22.3, 6 22.3, 6.8 21.9" stroke={MULE.dark} strokeWidth="0.4" fill="none" />
      {/* licol */}
      <path d="M7.5 17.5 C 9.5 19, 11.5 19.6, 13.6 18.6 M 12.6 13 L 11.4 20" stroke={RIDER.scarf} strokeWidth="0.7" fill="none" />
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
      <path d="M46 12.5 C 43.5 15, 41.5 17.5, 40 19" stroke={RIDER.shirt} strokeWidth="2.4" fill="none" />
      <circle cx="39.6" cy="19.4" r="1.1" fill={RIDER.skin} />
      {/* tête et chapeau */}
      <circle cx="48.8" cy="7" r="2.9" fill={RIDER.skin} />
      <path d="M46 7.3 L 45 7.6" stroke={RIDER.skin} strokeWidth="1.2" />
      <path d="M43.8 4.4 C 46 3.6, 52 3.6, 54.2 4.6 C 53 5.2, 45 5.2, 43.8 4.4 Z" fill={RIDER.hat} />
      <path d="M46 4.4 C 46 1.4, 51.6 1.2, 51.8 4.4 Z" fill={RIDER.hat} />
      <circle cx="47.2" cy="6.8" r="0.4" fill={MULE.dark} />
    </g>
  );
}

/** Les rênes, du cavalier à la tête du mulet (passent sous la bande : seulement sur les cartes). */
function Reins() {
  return <path d="M13.6 18.6 C 22 22, 32 21, 39.6 19.4" stroke={MULE.dark} strokeWidth="0.5" fill="none" />;
}

/** Le dessin complet de la solution. */
export function Composition({ riders = true }: { riders?: boolean }) {
  const half = (
    <g>
      <Mule />
      <Reins />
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
      <g clipPath={`url(#clip-${id})`}>
        <Composition riders={false} />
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
