// Reine Helfer der Werkstatt-Vorschau unter /redesign/ (siehe docs/redesign.md).
// Jeder interne Link der Vorschau entsteht über preview(), nie als Literal.
import type { Material } from '../../data/materials';

/** Bereich einer Seite: markiert den Punkt in der Navigation. 'blog' hat dort heute keinen Punkt (wird überarbeitet)
 *  und hält nur fest, wohin die Seite gehört. */
export type Section = 'start' | 'workshops' | 'videos' | 'blog';

export const PREFIX = '/redesign';

/** Adresse in der Vorschau: preview('/workshops/') → '/redesign/workshops/', preview('/') → '/redesign/' */
export const preview = (path: string): string => `${PREFIX}${path}`;

/** Gegenstück auf der aktuellen Seite: '/redesign/blog/' → '/blog/', '/redesign/' → '/' */
export const livePath = (pathname: string): string => pathname.replace(/^\/redesign(?=\/|$)/, '') || '/';

/** Material (Kürzel aus MATERIALS) → Name der Werkstatt-Materialklasse */
export const MAT = { hw: 'wood', ops: 'metal', ki: 'crystal', gr: 'grass' } as const satisfies Record<Material, string>;

export const matClass = (m: Material): string => `ws-mat-${MAT[m]}`;

/** Sichtbares Thema eines Materials (Dachzeile der Workshops, Etikett an Videos), z. B. 'DevOps und Infrastruktur'.
 *  Materialnamen (Holz, Metall, …) erscheinen in der Vorschau nie als Text, nur als Farbe. */
const TOPIC = {
  hw: 'Architektur',
  ops: 'DevOps und Infrastruktur',
  ki: 'KI und Event Storming',
  gr: 'Testing',
} as const satisfies Record<Material, string>;

export const topicOf = (m: Material): string => TOPIC[m];

/** Play-Symbol in Pixeln (viewBox 0 0 16 16): Video-Karten und Abspielknopf */
export const PLAY_PATH = 'M4 2H6V3H8V4H10V5H12V6H14V10H12V11H10V12H8V13H6V14H4Z';
