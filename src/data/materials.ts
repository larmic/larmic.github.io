// Materialien: Jedes steht für ein Thema und hat überall dieselbe Farbe – auf Zetteln, Karten, Werkzeugkisten und
// Videos. Holz (hw) = Architektur, Metall (ops) = DevOps und Infrastruktur, Kristall (ki) = KI und Event Storming,
// Gras (gr) = Testing. Sichtbar ist nur das Thema (`topic`), nie der Materialname.
// Einzige Quelle für Thema und Play-Farbe; Flächen, Ränder und Zettelfarben stehen in werkstatt.css (5. Materialien).
export const MATERIALS = {
  hw: { topic: 'Architektur', play: '#f0a531' },
  ops: { topic: 'DevOps und Infrastruktur', play: '#6b9bff' },
  ki: { topic: 'KI und Event Storming', play: '#b48cf0' },
  gr: { topic: 'Testing', play: '#6cc46f' },
} as const;

export type Material = keyof typeof MATERIALS;

/** Für das Schema der Inhalte (z. B. `material: "hw"` in einem Workshop) */
export const MATERIAL_IDS = Object.keys(MATERIALS) as [Material, ...Material[]];
