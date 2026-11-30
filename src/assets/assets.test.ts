// Fotos und Bilder unter src/assets: klein, ohne Kamera-Metadaten. Die Originale (JPEG mit EXIF, 4032 px) dürfen
// lokal liegen, aber nicht ins Repo: Geprüft wird, was git kennt (eingecheckt oder vorgemerkt), also auch im
// pre-commit-Hook, bevor ein Original eingecheckt wird.
import { execFileSync } from 'node:child_process';
import { statSync } from 'node:fs';
import { extname } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

/** Erlaubte Formate (Endung → sharp-Format); weitere nur mit Grund */
const FORMATS: Record<string, string> = { '.webp': 'webp' };
const MAX_SIDE = 1600; // px, lange Seite: reicht für die breiteste Darstellung samt hoher Pixeldichte
const MAX_BYTES = 300 * 1024;

const files = execFileSync('git', ['ls-files', '-z', 'src/assets'], { encoding: 'utf8' })
  .split('\0')
  .filter((f) => f && !f.endsWith('.test.ts'));

describe('Bilder in src/assets', () => {
  it('git kennt Bilder (sonst prüft dieser Test nichts)', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)('%s: Format, Größe, keine Metadaten', async (file) => {
    const format = FORMATS[extname(file).toLowerCase()];
    expect(format, `Endung von ${file} nicht erlaubt, erlaubt: ${Object.keys(FORMATS).join(', ')}`).toBeDefined();
    const meta = await sharp(file).metadata();
    expect(meta.format).toBe(format);
    expect(Math.max(meta.width, meta.height), 'lange Seite in px').toBeLessThanOrEqual(MAX_SIDE);
    expect(statSync(file).size, 'Dateigröße in Bytes').toBeLessThanOrEqual(MAX_BYTES);
    expect({ exif: !!meta.exif, xmp: !!meta.xmp, icc: !!meta.icc }).toEqual({ exif: false, xmp: false, icc: false });
  });
});
