import { readFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { woffToSfnt } from './woff';

/** Kleine WOFF-Datei aus Tabellen [Tag, Inhalt, packen?] */
function woff(tables: [string, Buffer, boolean][]): Buffer {
  const head = Buffer.alloc(44 + 20 * tables.length);
  head.write('wOFF', 0, 'latin1');
  head.writeUInt32BE(0x00010000, 4);
  head.writeUInt16BE(tables.length, 12);
  const parts: Buffer[] = [head];
  let offset = head.length;
  tables.forEach(([tag, data, pack], i) => {
    const stored = pack ? deflateSync(data) : data;
    const at = 44 + i * 20;
    head.write(tag, at, 'latin1');
    head.writeUInt32BE(offset, at + 4);
    head.writeUInt32BE(stored.length, at + 8);
    head.writeUInt32BE(data.length, at + 12);
    head.writeUInt32BE(0xc0ffee + i, at + 16);
    parts.push(stored);
    offset += stored.length;
  });
  return Buffer.concat(parts);
}

/** Tabellen einer SFNT-Datei: Tag → [Prüfsumme, Offset, Inhalt] */
function tablesOf(sfnt: Buffer) {
  const out = new Map<string, [number, number, Buffer]>();
  for (let i = 0; i < sfnt.readUInt16BE(4); i++) {
    const at = 12 + i * 16;
    const offset = sfnt.readUInt32BE(at + 8);
    out.set(sfnt.toString('latin1', at, at + 4), [
      sfnt.readUInt32BE(at + 4),
      offset,
      sfnt.subarray(offset, offset + sfnt.readUInt32BE(at + 12)),
    ]);
  }
  return out;
}

describe('WOFF in SFNT', () => {
  it('packt gepackte Tabellen aus, übernimmt ungepackte und richtet jede auf 4 Byte aus', () => {
    const big = Buffer.alloc(300, 'a');
    const odd = Buffer.from('xyz');
    const sfnt = woffToSfnt(
      woff([
        ['glyf', big, true],
        ['name', odd, false],
        ['post', odd, false],
      ]),
    );
    expect(sfnt.readUInt32BE(0)).toBe(0x00010000);
    expect([sfnt.readUInt16BE(4), sfnt.readUInt16BE(6), sfnt.readUInt16BE(8), sfnt.readUInt16BE(10)]).toEqual([
      3, 32, 1, 16,
    ]);
    const t = tablesOf(sfnt);
    expect(t.get('glyf')![2]).toEqual(big);
    expect(t.get('name')![2]).toEqual(odd);
    expect(t.get('post')![0]).toBe(0xc0ffee + 2);
    for (const [, offset] of t.values()) expect(offset % 4).toBe(0);
    expect(sfnt.length % 4).toBe(0);
  });

  it('liest die Schrift der Seite: Nunito mit gültiger head-Tabelle', () => {
    const file = 'node_modules/@fontsource/nunito/files/nunito-latin-800-normal.woff';
    const head = tablesOf(woffToSfnt(readFileSync(file))).get('head')![2];
    expect(head.readUInt32BE(12), 'magicNumber der head-Tabelle').toBe(0x5f0f3cf5);
  });

  it('lehnt andere Dateien ab', () => {
    expect(() => woffToSfnt(Buffer.from('wOF2-und-mehr'))).toThrow(/Keine WOFF-Datei/);
  });
});
