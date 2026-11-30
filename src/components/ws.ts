// Reine Helfer der Oberfläche im Werkstatt-Design (Klassen .ws-*, siehe docs/design-system.md).
import { MATERIALS, type Material } from '../data/materials';

/** Bereich einer Seite: markiert den Punkt in der Navigation. 'blog' hat dort keinen Punkt (der Blog steht bewusst
 *  nicht in der Navigation) und hält nur fest, wohin die Seite gehört. */
export type Section = 'start' | 'workshops' | 'videos' | 'blog';

/** Material (Kürzel aus MATERIALS) → Name der Werkstatt-Materialklasse */
const MAT = { hw: 'wood', ops: 'metal', ki: 'crystal', gr: 'grass' } as const satisfies Record<Material, string>;

export const matClass = (m: Material): string => `ws-mat-${MAT[m]}`;

/** Sichtbares Thema eines Materials (Dachzeile der Workshops, Etikett an Videos), z. B. 'DevOps und Infrastruktur'.
 *  Materialnamen (Holz, Metall, …) erscheinen nie als Text, nur als Farbe. */
export const topicOf = (m: Material): string => MATERIALS[m].topic;

/** Play-Symbol in Pixeln (viewBox 0 0 16 16): Video-Karten und Abspielknopf */
export const PLAY_PATH = 'M4 2H6V3H8V4H10V5H12V6H14V10H12V11H10V12H8V13H6V14H4Z';
