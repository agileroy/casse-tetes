/**
 * Illustration originale du casse-tête des mulets, dessinée pour ce jeu, en silhouettes d'encre
 * (dans l'esprit des cartes anciennes : aplats noirs, détails en réserve blanche).
 * Tout est dessiné dans le repère de la solution : un carré de 100 × 100 unités.
 * - en haut, un mulet au grand galop tourné vers la gauche, son jockey sur le dos ;
 * - en bas, le même dessin tourné de 180° (symétrie centrale).
 * Les cartes des mulets sont la moitié gauche (x 0 à 50) et la moitié droite de ce dessin, sans les jockeys :
 * grâce à la symétrie, les deux cartes sont identiques. La bande des cavaliers est la bande centrale
 * (x 35 à 65) du dessin complet : elle cache la jonction des deux cartes. Sous la bande, chaque carte porte
 * un leurre (CardDecoy) : posée de travers, comme au départ, la carte montre alors un mulet entier qui broute,
 * à l'image de la carte de Sam Loyd.
 */

export const COMP = 100;
export const CARD_W = 50;
export const STRIP_X0 = 30;
export const STRIP_W = 40;

const INK = '#1d1914';
const PAPER = '#fffaf0';
/** Couleurs : robe baie du mulet, crins sombres, casaque rouge et tapis bleu nuit. */
const COAT = '#8a5636';
const COAT_FAR = '#6b3f26';
const MANE = '#2a1c14';
const HOOF = '#2a1c14';
const SKIN = '#f2c9a0';
const SILK = '#c0392b';
const CLOTH = '#1f3a5c';

/**
 * Le mulet du haut, au grand galop, tourné vers la gauche : dos vers y 21, ventre vers y 36,
 * pattes avant lancées droit devant et pattes arrière droit derrière. Le ventre est profond (jusqu’à y 36,4) pour avoir
 * l’épaisseur du dos dessiné sur les cartes.
 *
 * Sur une carte tournée d'un quart de tour (sens inverse des aiguilles d'une montre), ces formes composent
 * le mulet qui broute : la tête et les pattes avant du mulet du haut deviennent sa tête baissée et ses pattes
 * avant, la croupe, la queue et les pattes arrière du mulet du bas (retourné) deviennent les siennes.
 */
function Mule() {
  return (
    <g className="mule-art" strokeLinejoin="round" strokeLinecap="round">
      {/* queue relevée au vent */}
      <path
        d="M71.6 19.8 C 76 15.6, 81 11.6, 86.6 9.4 C 89 8.4, 91.6 7.8, 94 8.2 C 93.2 9.4, 92 10.4, 90.6 11.2 L 93 11.8 C 90.6 13, 87.6 14.2, 85 15.6 C 82.6 17, 80.6 18.6, 79.4 20.4 Z"
        fill={MANE}
      />
      {/* pattes du fond */}
      <path d="M29.4 30.4 C 24 29.6, 19 29, 15 28.6 L 11 28.2 L 8.6 27.8 L 6.4 27.4 L 6 29.8 L 8.8 30.2 L 12.8 30.8 C 18 31.6, 24 32.6, 28.6 33.6 Z" fill={COAT_FAR} />
      <path d="M72 32 C 77 31, 83 30.2, 89 29.8 L 93.4 31 L 95.8 31.2 L 96 33.4 L 93 33.2 L 89 32.8 C 85 33.2, 79 33.8, 72 33.6 Z" fill={COAT_FAR} />
      {/* le corps, d'un seul trait */}
      <path
        d="M29.6 20.4 L 70 20.4 C 74 20.3, 78 19.9, 81 20.6 C 83.6 21.4, 85.2 22.4, 86 23.6
           C 87.4 24.4, 88.8 24.8, 90 25 C 92 25.6, 94 26.4, 95.6 26.8 L 97.6 27 C 98.6 27.4, 99 28.6, 98.8 30.4 L 95.6 30.4
           C 94 30, 92.4 29.4, 91 29.2 C 89.4 29.2, 88 29.8, 86.6 30 C 84.6 30.4, 82.6 30.8, 81 31.2
           C 78 34, 74.6 36.4, 70 36.4 L 30 36.4 C 27 36.4, 25 35.6, 23.6 34.2
           C 21.6 33.8, 19 33.6, 16.6 33.4 C 14.6 33.2, 12.6 33.4, 10.4 33.4 L 7.6 33.6 L 4.4 34 L 3.6 31.6
           C 5 30.8, 7 30.4, 9.4 30.4 C 12.6 30.2, 15.6 30.2, 18 29.8 C 22 29.2, 25.6 28.4, 27.6 27.4
           C 25 26.4, 23 24.6, 21.6 22.6 C 20 20.4, 18.4 18.6, 16.4 17.6 C 13.6 17.8, 10.6 18.6, 7.8 19.2
           C 5.6 19.6, 3.8 18.6, 3.4 16.8 C 3.2 15, 4.2 13.4, 6 12 C 8.6 10, 11.2 8.4, 13.4 7.4
           L 13.8 1.2 L 16.2 6.6 L 18.4 0.8 L 18.8 7
           L 20.6 7.6 L 21.1 9.4 L 22.2 9.6 L 22.7 11.4 L 23.9 11.8 L 24.5 13.6 L 25.7 14 L 26.2 16 L 27.4 16.6 L 27.9 18.4 L 29 19.4 Z"
        fill={COAT}
      />
      {/* crinière et toupet */}
      <path
        d="M18.6 6.8 L 20.6 7.6 L 21.1 9.4 L 22.2 9.6 L 22.7 11.4 L 23.9 11.8 L 24.5 13.6 L 25.7 14 L 26.2 16 L 27.4 16.6 L 27.9 18.4 L 29 19.4 L 29.6 20.4 L 32 20.4 C 27.6 19.4, 23 14.4, 19.6 10.2 C 18.4 8.8, 17.4 8.2, 16.6 8.2 Z"
        fill={MANE}
      />
      {/* sabots */}
      <g fill={HOOF}>
        <path d="M3.6 31.6 C 5 30.8, 6 30.6, 7.4 30.6 L 7.6 33.6 L 4.4 34 Z" />
        <path d="M95.8 26.9 L 97.6 27 C 98.6 27.4, 99 28.6, 98.8 30.4 L 95.8 30.3 Z" />
        <path d="M6.4 27.4 L 6 29.8 L 7.8 30 L 8 27.7 Z" />
        <path d="M93.6 31 L 95.8 31.2 L 96 33.4 L 93.4 33.2 Z" />
      </g>
      {/* réserves blanches : bride, œil, séparation des pattes, couronnes des sabots */}
      <g fill="none" stroke={PAPER} strokeWidth="0.6">
        <path d="M13.2 8.6 L 8.8 16.6 M 5.8 13.4 L 10.8 14 M 13.4 9.8 L 16.6 16.8" />
        <path d="M27.6 27.6 C 22 29, 15 30, 9.4 30.6" strokeWidth="0.45" />
        <path d="M80.4 31.2 C 84 30.6, 87.4 29.8, 90.6 29.4 L 95 30.2" strokeWidth="0.45" />
        <path d="M7.4 30.8 L 7.6 33.4 M 95.8 26.9 L 95.8 30.3" strokeWidth="0.45" />
      </g>
      <circle cx="11.2" cy="11.6" r="0.6" fill={PAPER} />
    </g>
  );
}

/**
 * Où le mulet du haut coupe le bord de la bande (x = STRIP_X0 pour l'avant, x = 100 − STRIP_X0 pour l'arrière) :
 * haut et bas de la silhouette à cet endroit. Le dos de la carte s'y raccorde.
 */
const SEAMS: Record<number, { frontTop: number; frontBottom: number; rearTop: number; rearBottom: number }> = {
  35: { frontTop: 20.4, frontBottom: 34.4, rearTop: 21.1, rearBottom: 35 },
  30: { frontTop: 20.4, frontBottom: 36.4, rearTop: 20.4, rearBottom: 36.4 },
};

/**
 * Le dos du mulet de la carte, sous la bande : garrot côté tête, croupe côté queue, ventre au ras de la bande.
 * Dos et ventre sont droits, comme ceux du mulet au galop sous la bande : où qu’on pose la bande, les deux se raccordent.
 * Il occupe toute la place cachée par la bande, pour qu'un jockey posé sur une seule carte y soit bien assis.
 * Dessiné dans le repère de la carte posée de travers (dx 0..100 de la tête à la queue, dy 0..50 du dos aux sabots).
 */
function CardDecoy() {
  const seam = SEAMS[STRIP_X0];
  const D = 50 - STRIP_X0 + 0.6; // limite de la partie visible de la carte, avec un léger recouvrement
  const top = D - 16; // ligne du dos : le corps a 16 d’épaisseur, comme le mulet au galop sous la bande (y 20,4 à 36,4)
  const m = (dx: number, dy: number) => `${(50 - dy).toFixed(2)} ${dx.toFixed(2)}`;
  const fT = seam.frontTop; // à l'avant, dx = y du dessin
  const fB = seam.frontBottom;
  const rT = 100 - seam.rearTop; // à l'arrière, dx = 100 − y du dessin
  const rB = 100 - seam.rearBottom;
  const d = [
    `M${m(fT, D)}`,
    `C ${m(fT + 2, D - 5)}, ${m(fT + 5, top + 2)}, ${m(fT + 12, top)}`,
    `L ${m(rT - 9, top)}`,
    `C ${m(rT - 3, top)}, ${m(rT - 0.4, top + 2.4)}, ${m(rT + 0.4, top + 7)}`,
    `C ${m(rT + 1.4, top + 11)}, ${m(rT + 0.6, D - 3)}, ${m(rT, D)}`,
    `L ${m(rB, D)}`,
    `L ${m(fB, D)}`,
    'Z',
  ].join(' ');
  return (
    <g className="mule-art">
      <path d={d} fill={COAT} />
    </g>
  );
}

/** Le jockey, penché en avant, assis sur le mulet du haut. Entièrement dans la bande (x 35 à 65). */
function Rider() {
  const dots: [number, number][] = [];
  for (let x = 42.6; x < 57.5; x += 1.6) for (let y = 22.6; y < 28.4; y += 1.5) dots.push([x + ((y * 10) % 2 ? 0.8 : 0), y]);
  return (
    <g className="rider-art" strokeLinejoin="round" strokeLinecap="round">
      {/* tapis de selle moucheté */}
      <path d="M41 21.6 C 47 22.4, 52 22.4, 58 21.6 L 57.4 28.8 C 52 29.4, 47 29.4, 41.6 28.8 Z" fill={CLOTH} stroke={INK} strokeWidth="0.5" />
      {dots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="0.34" fill={PAPER} />
      ))}
      {/* jambe : culotte blanche, botte noire */}
      <path d="M53.6 18.6 C 50 19.6, 47 20.4, 44.4 21 C 43 21.4, 43 23, 44.2 23.8 L 45.4 30 L 48.4 30 L 47.8 23.6 C 50 23.2, 53 22.6, 55.6 21.4 Z" fill={PAPER} stroke={INK} strokeWidth="0.55" />
      <path d="M45 29.4 L 48.8 29.4 L 49 32.4 L 43.2 32.6 C 43.2 31.4, 44 30.2, 45 29.4 Z" fill={INK} stroke={PAPER} strokeWidth="0.45" />
      {/* casaque rayée */}
      <path d="M54 19.8 C 55.8 16, 55.2 12, 52.8 9.6 C 50.8 8.6, 47.6 8.8, 45.6 10.2 C 44.6 12.8, 45.6 15.8, 47.4 18.2 C 49.4 19.8, 51.8 20.6, 54 19.8 Z" fill={PAPER} stroke={INK} strokeWidth="0.55" />
      <path d="M46.2 12.4 C 49 12.6, 52 12.2, 54.6 12.8 M 46.6 15.4 C 49.4 15.6, 52.4 15.2, 55 15.8" stroke={SILK} strokeWidth="0.9" fill="none" />
      {/* bras tendu vers l'encolure */}
      <path d="M48 11.6 C 45.6 13.6, 43.4 15.8, 41.4 18" stroke={INK} strokeWidth="2.6" fill="none" />
      <path d="M48 11.6 C 45.6 13.6, 43.4 15.8, 41.4 18" stroke={SILK} strokeWidth="1.3" fill="none" />
      <circle cx="40.9" cy="18.6" r="1.05" fill={INK} />
      {/* tête de profil et casquette */}
      <path d="M45.2 5.4 C 44.4 6.4, 44.4 7.6, 45 8.2 L 44.2 8.8 L 45.2 9.2 C 45.8 10.2, 47.4 10.6, 48.8 10.2 C 50.4 9.6, 50.8 7.4, 50 5.6 Z" fill={SKIN} stroke={INK} strokeWidth="0.55" />
      <path d="M44.6 5.8 C 44.8 3, 48.6 2.2, 50.4 4.6 L 50.4 5.8 Z" fill={SILK} />
      <path d="M45 5.4 L 41.4 6.2 L 44.8 6.6 Z" fill={INK} />
      <circle cx="46.2" cy="7" r="0.35" fill={INK} />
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
