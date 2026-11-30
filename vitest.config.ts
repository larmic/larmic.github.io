// Unit-Tests für die reine Logik (Grasblock, Schrift fürs Vorschaubild, Blog, Gates, strukturierte Daten, Helfer der
// Oberfläche)
// und die Bilder in src/assets. Kein DOM, kein Astro nötig.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
    environment: 'node',
    // Feste Zeitzone östlich von UTC: Ein Datum, das lokal statt in UTC gerechnet wird, fällt so auf jedem Rechner auf
    env: { TZ: 'Europe/Berlin' },
    // Der Runner der Pipeline ist mit Abdeckung gut dreimal langsamer als ein Entwickler-Rechner; die Bild-Tests
    // (sharp) brauchen dort mehr als die üblichen 5 s. Langsame Tests trotzdem billig halten.
    testTimeout: 15_000,
    // Abdeckung für die reinen Module mit Tests – Seiten und Komponenten prüft der Browser-Test (e2e/)
    coverage: {
      provider: 'v8',
      include: ['src/lib/**/*.ts', 'src/data/structured-data.ts', 'src/components/ws.ts', 'scripts/{bundles,dist}.ts'],
      reporter: [['text', { skipFull: true }], 'text-summary'],
      // Knapp unter dem gemessenen Stand: Sinkt die Abdeckung, fällt das Gate. Steigt sie, die Schwellen mitziehen.
      thresholds: {
        statements: 96,
        branches: 94,
        functions: 96,
        lines: 96,
        // Voll abgedeckt: bleibt so
        'src/{components/ws,data/structured-data,lib/font/woff}.ts': {
          statements: 100,
          branches: 100,
          functions: 100,
          lines: 100,
        },
      },
    },
  },
});
