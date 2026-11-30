// Voxel-Kopf als flaches Porträt (Werkstatt-Design): ein Würfel aus glatten Flächen statt Pixel-Texturen,
// Farben aus dem Avatar. Ohne id-Attribute, damit er mehrmals auf einer Seite stehen kann.
import type { Avatar } from './avatar';

export const PORTRAIT_VIEWBOX = '0 0 64 64';

/** Dunkelt eine Hex-Farbe (#rrggbb) ab: factor 1 = unverändert, 0 = schwarz */
export function shade(hex: string, factor: number): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m?.[1]) throw new Error(`Farbe im Format #rrggbb erwartet: ${hex}`);
  const n = parseInt(m[1], 16);
  const ch = (shift: number) =>
    Math.round(((n >> shift) & 255) * factor)
      .toString(16)
      .padStart(2, '0');
  return `#${ch(16)}${ch(8)}${ch(0)}`;
}

const poly = (points: string, fill: string, extra = '') => `<polygon points="${points}" fill="${fill}"${extra}/>`;

const EYES = ['9,33.5 14,36 14,40 9,37.5', '21,39.5 26,42 26,46 21,43.5'];
const PUPILS = ['11.5,34.75 14,36 14,40 11.5,38.75', '23.5,40.75 26,42 26,46 23.5,44.75'];
const INK = '#1d2838';

function beard(avatar: Avatar): string {
  if (!avatar.beard) return '';
  return (
    poly('4,40 32,54 32,62 4,48', shade(avatar.hair, 0.95)) + poly('32,54 60,40 60,48 32,62', shade(avatar.hair, 0.7))
  );
}

function glasses(avatar: Avatar): string {
  if (!avatar.glasses) return '';
  const frame = ` stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"`;
  return (
    poly('7.5,31.75 15.5,35.75 15.5,41.25 7.5,37.25', 'none', frame) +
    poly('19.5,37.75 27.5,41.75 27.5,47.25 19.5,43.25', 'none', frame) +
    `<path d="M15.5 37.5 19.5 39.5M27.5 43.5 32 45.75" fill="none"${frame}/>`
  );
}

/** Kopf des Avatars als SVG-Inhalt (ohne äußeres <svg>) samt viewBox. Haar oben, Gesicht links, Seite rechts. */
export function headIconSvg(avatar: Avatar): { viewBox: string; body: string } {
  const { hair, skin } = avatar;
  const body =
    poly('32,4 60,18 32,32 4,18', hair) +
    poly('4,18 32,32 32,62 4,48', skin) +
    poly('60,18 32,32 32,62 60,48', shade(skin, 0.78)) +
    poly('4,18 32,32 32,38 4,24', shade(hair, 0.82)) +
    poly('60,18 32,32 32,44 60,30', shade(hair, 0.69)) +
    poly('41,41 47,38 47,45 41,48', shade(skin, 0.72)) +
    beard(avatar) +
    EYES.map((p) => poly(p, '#fff')).join('') +
    PUPILS.map((p) => poly(p, INK)).join('') +
    poly('12,46 24,52 24,54.5 12,48.5', '#9c5a3c') +
    glasses(avatar);
  return { viewBox: PORTRAIT_VIEWBOX, body };
}
