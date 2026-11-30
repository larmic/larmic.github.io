// Reine Helfer der Werkstatt-Vorschau unter /redesign/ (siehe docs/redesign.md).
// Jeder interne Link der Vorschau entsteht über preview(), nie als Literal.
import { MATERIALS, type Material } from '../../data/materials';

export type Section = 'start' | 'workshops' | 'videos' | 'blog';

export const PREFIX = '/redesign';

/** Adresse in der Vorschau: preview('/workshops/') → '/redesign/workshops/', preview('/') → '/redesign/' */
export const preview = (path: string): string => `${PREFIX}${path}`;

/** Gegenstück auf der aktuellen Seite: '/redesign/blog/' → '/blog/', '/redesign/' → '/' */
export const livePath = (pathname: string): string => pathname.replace(/^\/redesign(?=\/|$)/, '') || '/';

/** Material (Kürzel aus MATERIALS) → Name der Werkstatt-Materialklasse */
export const MAT = { hw: 'wood', ops: 'metal', ki: 'crystal', gr: 'grass' } as const satisfies Record<Material, string>;

export const matClass = (m: Material): string => `ws-mat-${MAT[m]}`;

/** Thema eines Materials, z. B. 'DevOps, Infrastruktur' (Etikett an Videos) */
export const topicOf = (m: Material): string => MATERIALS[m].theme;

/** Thema eines Workshops in der Dachzeile der Karte, z. B. 'DevOps und Infrastruktur' (wie im Entwurf) */
const WORKSHOP_TOPIC = {
  hw: 'Architektur',
  ops: 'DevOps und Infrastruktur',
  ki: 'KI und Event Storming',
  gr: 'Testing',
} as const satisfies Record<Material, string>;

export const workshopTopicOf = (m: Material): string => WORKSHOP_TOPIC[m];
