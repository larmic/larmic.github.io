// WOFF (1.0) → SFNT (TrueType/OpenType): Der Text im Vorschaubild (og.png) wird beim Build mit sharp gesetzt, und
// dessen Schriftsuche liest nur TTF/OTF. Die Schrift der Seite liegt aber nur als WOFF/WOFF2 vor (@fontsource).
// WOFF ist eine SFNT, deren Tabellen einzeln mit zlib gepackt sind: auspacken und wieder zusammensetzen.
// Aufbau nach https://www.w3.org/TR/WOFF/ (Kopf 44 Byte, je Tabelle 20 Byte Verzeichnis).
import { inflateSync } from 'node:zlib';

const WOFF_HEADER = 44;
const WOFF_ENTRY = 20;
const SFNT_HEADER = 12;
const SFNT_ENTRY = 16;

/** Wandelt eine WOFF-Datei in eine SFNT-Datei (gleiche Tabellen, ungepackt, 4-Byte-ausgerichtet). */
export function woffToSfnt(woff: Buffer): Buffer {
  if (woff.toString('latin1', 0, 4) !== 'wOFF') throw new Error('Keine WOFF-Datei (Signatur wOFF fehlt)');
  const flavor = woff.readUInt32BE(4);
  const count = woff.readUInt16BE(12);
  const tables = Array.from({ length: count }, (_, i) => {
    const at = WOFF_HEADER + i * WOFF_ENTRY;
    const offset = woff.readUInt32BE(at + 4);
    const compLength = woff.readUInt32BE(at + 8);
    const origLength = woff.readUInt32BE(at + 12);
    const raw = woff.subarray(offset, offset + compLength);
    return {
      tag: woff.readUInt32BE(at),
      checksum: woff.readUInt32BE(at + 16),
      data: compLength < origLength ? inflateSync(raw) : raw,
    };
  });

  // Suchhilfen im SFNT-Kopf: größte Zweierpotenz ≤ Anzahl der Tabellen
  const power = 2 ** Math.floor(Math.log2(Math.max(count, 1)));
  const head = Buffer.alloc(SFNT_HEADER + SFNT_ENTRY * count);
  head.writeUInt32BE(flavor, 0);
  head.writeUInt16BE(count, 4);
  head.writeUInt16BE(power * SFNT_ENTRY, 6);
  head.writeUInt16BE(Math.log2(power), 8);
  head.writeUInt16BE(count * SFNT_ENTRY - power * SFNT_ENTRY, 10);

  const parts: Buffer[] = [head];
  let offset = head.length;
  tables.forEach((t, i) => {
    const at = SFNT_HEADER + i * SFNT_ENTRY;
    head.writeUInt32BE(t.tag, at);
    head.writeUInt32BE(t.checksum, at + 4);
    head.writeUInt32BE(offset, at + 8);
    head.writeUInt32BE(t.data.length, at + 12);
    const pad = (4 - (t.data.length % 4)) % 4;
    parts.push(t.data, Buffer.alloc(pad));
    offset += t.data.length + pad;
  });
  return Buffer.concat(parts);
}
