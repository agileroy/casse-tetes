// Génère public/kit-5-carres.pdf : règles, patron des 5 carrés et préparation, pour jouer en salle.
// Les formes viennent de src/geometry/pieces.ts, comme dans le jeu en ligne.
import { mkdirSync, writeFileSync } from 'node:fs';
import { PDFDocument, PDFFont, PDFPage, rgb, StandardFonts } from 'pdf-lib';
import { DEBRIEF_QUESTIONS, RULES } from '../src/game/content';
import { PIECE_DEFS, SIDE } from '../src/geometry/pieces';

const MM = 72 / 25.4;
const A4 = { w: 210 * MM, h: 297 * MM };
const MARGIN = 18 * MM;
/** Côté imprimé d'un carré. */
export const SQUARE_CM = 13;
const SQ = SQUARE_CM * 10 * MM;

const INK = rgb(0.11, 0.1, 0.09);
const MUTED = rgb(0.37, 0.35, 0.32);
const ACCENT = rgb(0.63, 0.38, 0.03);
const LIGHT = rgb(0.965, 0.886, 0.478); // #F6E27A
const DARK = rgb(0.788, 0.69, 0.216); // #C9B037

/** Teintes du patron : mélangées dans chaque carré, sans logique, comme dans le jeu en ligne. */
const PRINT_SHADES: Record<string, 'clair' | 'fonce'> = {
  '1a': 'fonce', '1b': 'fonce', '1c': 'clair',
  '2a': 'clair', '2b': 'clair', '2c': 'fonce',
  '3a': 'clair', '3b': 'clair', '3c': 'fonce',
  '4a': 'fonce', '4b': 'fonce', '4c': 'clair',
  '5a': 'clair', '5b': 'clair', '5c': 'fonce',
};

function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) > width && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

class Writer {
  y = A4.h - MARGIN;
  constructor(public page: PDFPage, public font: PDFFont, public bold: PDFFont) {}
  title(text: string, size = 26) {
    this.page.drawText(text, { x: MARGIN, y: this.y - size, size, font: this.bold, color: INK });
    this.y -= size + 10;
  }
  heading(text: string) {
    this.y -= 8;
    this.page.drawText(text, { x: MARGIN, y: this.y - 15, size: 15, font: this.bold, color: ACCENT });
    this.y -= 24;
  }
  para(text: string, { size = 11.5, bullet = false, color = INK } = {}) {
    const indent = bullet ? 14 : 0;
    const lines = wrap(text, this.font, size, A4.w - 2 * MARGIN - indent);
    lines.forEach((l, i) => {
      if (bullet && i === 0) this.page.drawText('•', { x: MARGIN + 2, y: this.y - size, size, font: this.font, color: ACCENT });
      this.page.drawText(l, { x: MARGIN + indent, y: this.y - size, size, font: this.font, color });
      this.y -= size * 1.45;
    });
    this.y -= 4;
  }
}

function squarePath(square: number): { id: string; d: string }[] {
  return PIECE_DEFS.filter((p) => p.square === square).map((p) => ({
    id: p.id,
    d: 'M ' + p.outline.map(([x, y]) => `${x} ${y}`).join(' L ') + ' Z',
  }));
}

function drawSquare(page: PDFPage, font: PDFFont, square: number, x: number, top: number) {
  const scale = SQ / SIDE;
  page.drawText(`Carré ${square}`, { x, y: top + 6, size: 10, font, color: MUTED });
  for (const p of squarePath(square)) {
    page.drawSvgPath(p.d, {
      x,
      y: top,
      scale,
      color: PRINT_SHADES[p.id] === 'clair' ? LIGHT : DARK,
      borderColor: INK,
      borderWidth: 1.6 / scale,
    });
  }
}

async function main() {
  const doc = await PDFDocument.create();
  doc.setTitle('Jeu des 5 carrés : kit pour jouer en salle');
  doc.setAuthor('agileroy.github.io');
  doc.setLanguage('fr-FR');
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  // Page 1 : règles
  let w = new Writer(doc.addPage([A4.w, A4.h]), font, bold);
  w.title('Jeu des 5 carrés');
  w.para('Coopérer sans communiquer. Règles à lire à voix haute, puis à laisser sur chaque table.', { color: MUTED });
  w.heading('Préparation');
  RULES.preparation.forEach((r) => w.para(r, { bullet: true }));
  w.heading('Objectif');
  w.para(RULES.objective);
  w.heading('Règles');
  RULES.rules.forEach((r) => w.para(r, { bullet: true }));
  w.heading('Rôle de l’animateur');
  [
    'Faire respecter le silence : pas un mot, pas un geste, pas un regard appuyé.',
    'Ne jamais dire à quelqu’un que son carré est juste : la partie se termine quand les 5 carrés sont faits.',
    'Noter ce qu’il voit pour le débrief : qui donne, qui garde, qui a fini tôt et attend.',
  ].forEach((r) => w.para(r, { bullet: true }));
  w.para('Version en ligne et kit à jour : https://agileroy.github.io/jeu-5-carres/', { size: 10, color: MUTED });

  // Pages 2 à 4 : patron, 2 carrés par page
  const x = (A4.w - SQ) / 2;
  for (let first = 1; first <= 5; first += 2) {
    const page = doc.addPage([A4.w, A4.h]);
    page.drawText(`Patron : carrés de ${SQUARE_CM} cm. Imprimer à 100 %, sans « ajuster à la page ».`, {
      x: MARGIN, y: A4.h - 9 * MM, size: 9.5, font, color: MUTED,
    });
    const top1 = A4.h - 17 * MM;
    drawSquare(page, font, first, x, top1);
    if (first + 1 <= 5) drawSquare(page, font, first + 1, x, top1 - SQ - 9 * MM);
  }

  // Page 5 : fabrication et débrief
  w = new Writer(doc.addPage([A4.w, A4.h]), font, bold);
  w.title('Fabriquer et animer', 22);
  w.heading('Fabriquer un jeu (par équipe de 5)');
  [
    'Imprimer les 3 pages du patron en couleur, sur papier épais si possible, puis coller sur du carton léger.',
    'Sans imprimante couleur : imprimer en noir et blanc sur deux couleurs de papier, et découper certaines pièces dans l’une, les autres dans l’autre. Les couleurs servent seulement à brouiller les pistes.',
    'Découper soigneusement le long des traits : un carré mal découpé ne se reconstitue plus.',
    'Ne pas écrire de numéro de carré sur les pièces.',
  ].forEach((r) => w.para(r, { bullet: true }));
  w.heading('Remplir les 5 enveloppes');
  [
    'Mélanger les 15 pièces, puis en mettre 3 au hasard dans chaque enveloppe.',
    'Vérifier qu’aucune enveloppe ne contient les 3 pièces d’un même carré : sinon, refaire le tirage.',
    'Chaque joueur reçoit une enveloppe et ne l’ouvre qu’au signal de départ.',
  ].forEach((r) => w.para(r, { bullet: true }));
  w.heading('Questions pour le débrief');
  DEBRIEF_QUESTIONS.forEach((q) => w.para(q, { bullet: true }));

  mkdirSync('public', { recursive: true });
  writeFileSync('public/kit-5-carres.pdf', await doc.save());
  console.log('public/kit-5-carres.pdf généré');
}

main();
