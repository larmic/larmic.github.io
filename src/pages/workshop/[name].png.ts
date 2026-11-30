// Alte Bild-Adressen der Hugo-Seite (/workshop/<name>.png) bleiben erreichbar: PNG aus dem WebP-Original,
// verkleinert und mit Farbpalette (die alten PNGs hatten zusammen 22 MB). Nur die Namen, die es auf Hugo gab:
// Neue Fotos bekommen keine PNG-Adresse. scripts/verify-dist.ts (LEGACY_FILES) prüft, dass alle da sind.
import { resolve } from 'node:path';
import sharp from 'sharp';

// Vom Projektordner aus: import.meta.url zeigt beim Build auf den gebündelten Code in dist/
const DIR = resolve('src/assets/workshops');

const HUGO_NAMES = ['event_storming', 'ddd_hex_architecture'];

export function getStaticPaths() {
  return HUGO_NAMES.map((name) => ({ params: { name } }));
}

export async function GET({ params }: { params: { name: string } }) {
  const png = await sharp(resolve(DIR, `${params.name}.webp`))
    .resize({ width: 1200, withoutEnlargement: true })
    .png({ palette: true })
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
}
