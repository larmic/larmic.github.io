// Vorschaubild für LinkedIn & Co. (og:image, 1200 × 630) im Werkstatt-Design: Whiteboard mit feinem Raster,
// Grasblock-Signet, Name mit Textmarker unter LAR und MIC, Rolle, Lars als rundes Foto und vier Zettel in den
// Themenfarben. Beim Build mit sharp gesetzt, ohne externen Dienst. Schrift ist Nunito aus @fontsource (wie auf der
// Seite); sharp liest nur TTF/OTF, deshalb wird die WOFF-Datei vorher umgepackt. Farben aus werkstatt.css (1. Tokens).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import { ROLE } from '../data/site';
import { woffToSfnt } from '../lib/font/woff';
import { iconSvg } from '../lib/voxel/icon';

const W = 1200;
const H = 630;
const INK = '#1d2838';
const MUTED = '#4b5563';
const HL = '#a9cdef'; // Textmarker (--ws-hl)
const NOTES = [
  { text: 'Architektur', paper: '#f3ead6', edge: '#a0703f', x: 812, y: 300, turn: -4 },
  { text: 'DevOps', paper: '#e6eaf0', edge: '#7d8ea3', x: 990, y: 318, turn: 3 },
  { text: 'KI mit Leitplanken', paper: '#e9e1fb', edge: '#8a63d2', x: 800, y: 452, turn: 2 },
  { text: 'Testing', paper: '#e3ecd2', edge: '#3f7f27', x: 990, y: 460, turn: -3 },
];

// Vom Projektordner aus: import.meta.url zeigt beim Build auf den gebündelten Code in dist/. Die umgepackten
// Schriften liegen im Cache-Ordner von node_modules (nicht im Repo, nicht in dist).
const FONTS = resolve('node_modules/@fontsource/nunito/files');
const fontDir = resolve('node_modules/.cache/larmic-og');
mkdirSync(fontDir, { recursive: true });
function font(weight: 700 | 800): string {
  const file = join(fontDir, `nunito-${weight}.ttf`);
  writeFileSync(file, woffToSfnt(readFileSync(join(FONTS, `nunito-latin-${weight}-normal.woff`))));
  return file;
}
const FONT = { 700: { file: font(700), name: 'Nunito Bold' }, 800: { file: font(800), name: 'Nunito ExtraBold' } };

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** Text als PNG mit Transparenz; `width` bricht um und zentriert */
async function text(t: string, size: number, weight: 700 | 800, color: string, width?: number) {
  const { data, info } = await sharp({
    text: {
      text: `<span foreground="${color}">${esc(t)}</span>`,
      font: `${FONT[weight].name} ${size}`,
      fontfile: FONT[weight].file,
      rgba: true,
      dpi: 72,
      ...(width && { width, align: 'centre' as const }),
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true });
  return { input: data, width: info.width, height: info.height };
}

/** Zettel: Papier mit Streifen in der Themenfarbe, Schatten, leicht gedreht */
async function note(n: (typeof NOTES)[number]) {
  const [w, h] = [170, 112];
  const label = await text(n.text, 24, 800, INK, w - 24);
  const paper = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w + 12}" height="${h + 12}">` +
      `<rect x="4" y="8" width="${w}" height="${h}" rx="3" fill="#1d2838" opacity="0.18"/>` +
      `<rect x="2" y="2" width="${w}" height="${h}" rx="3" fill="${n.paper}"/>` +
      `<rect x="2" y="2" width="${w}" height="9" rx="2" fill="${n.edge}"/></svg>`,
  );
  const flat = await sharp(paper)
    .composite([
      {
        input: label.input,
        left: Math.round(2 + (w - label.width) / 2),
        top: Math.round(8 + (h - label.height) / 2),
      },
    ])
    .png()
    .toBuffer();
  return {
    input: await sharp(flat)
      .rotate(n.turn, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer(),
    left: n.x,
    top: n.y,
  };
}

/** Lars als rundes Foto mit weißem Rand */
async function photo(size: number) {
  const round = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}"/></svg>`,
  );
  const face = await sharp(resolve('src/assets/lars-avatar.webp'))
    .resize(size - 12, size - 12)
    .composite([
      {
        input: await sharp(round)
          .resize(size - 12, size - 12)
          .png()
          .toBuffer(),
        blend: 'dest-in',
      },
    ])
    .png()
    .toBuffer();
  const ring = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#ffffff"/></svg>`,
  );
  return sharp(ring)
    .composite([{ input: face, left: 6, top: 6 }])
    .png()
    .toBuffer();
}

export async function GET() {
  const grid = [
    ...Array.from({ length: W / 24 }, (_, i) => `<path d="M${i * 24 + 0.5} 0V${H}"/>`),
    ...Array.from({ length: Math.ceil(H / 24) }, (_, i) => `<path d="M0 ${i * 24 + 0.5}H${W}"/>`),
  ].join('');
  const cube = iconSvg(64).replace(/^<svg /, '<svg x="72" y="58" ');

  // Name in zwei Zeilen, Textmarker unter den ersten drei Buchstaben (wie im Kopf der Startseite)
  const [lar, s, mic, haelis] = await Promise.all(['LAR', 'S', 'MIC', 'HAELIS'].map((t) => text(t, 108, 800, INK)));
  const nameX = 72;
  const line1 = 168;
  const line2 = 282;
  const marker = (x: number, y: number, w: number, h: number) =>
    `<rect x="${x - 6}" y="${y + h * 0.5}" width="${w + 12}" height="${h * 0.42}" rx="6" fill="${HL}"/>`;

  const board = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="#f7f8f5"/>
<g stroke="#1d2838" stroke-opacity="0.07" stroke-width="1">${grid}</g>
<rect y="${H - 18}" width="${W}" height="18" fill="#c9ced6"/>
${cube}
${marker(nameX, line1, lar!.width, lar!.height)}
${marker(nameX, line2, mic!.width, mic!.height)}
</svg>`);

  const brand = await text('larmic.de', 40, 800, INK);
  const role = await text(ROLE, 34, 700, MUTED);
  const png = await sharp(board)
    .composite([
      { input: brand.input, left: 152, top: 70 },
      { input: lar!.input, left: nameX, top: line1 },
      { input: s!.input, left: nameX + lar!.width, top: line1 },
      { input: mic!.input, left: nameX, top: line2 },
      { input: haelis!.input, left: nameX + mic!.width, top: line2 },
      { input: role.input, left: nameX, top: 430 },
      { input: await photo(200), left: 900, top: 64 },
      ...(await Promise.all(NOTES.map(note))),
    ])
    .png()
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
}
