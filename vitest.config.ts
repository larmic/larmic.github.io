// Unit-Tests für die reine Logik (Voxel-Generator, Blog, Zustandsmaschine der Figur, Gates, Inselplan, Vorschau-Helfer)
// und die Bilder in src/assets. Kein DOM, kein Astro nötig.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
    environment: 'node',
    // Feste Zeitzone östlich von UTC: Ein Datum, das lokal statt in UTC gerechnet wird, fällt so auf jedem Rechner auf
    env: { TZ: 'Europe/Berlin' },
    // Der Runner der Pipeline ist mit Abdeckung gut dreimal langsamer als ein Entwickler-Rechner; die Simulationen
    // (tausende Takte, ganze Welten) brauchen dort mehr als die üblichen 5 s. Langsame Tests trotzdem billig halten.
    testTimeout: 15_000,
    // Abdeckung für die reinen Module mit Tests – die Web Component der Insel prüft der Browser-Test (e2e/)
    coverage: {
      provider: 'v8',
      include: [
        'src/lib/**/*.ts',
        'src/scripts/island-state.ts',
        'src/data/{island-layout,structured-data}.ts',
        'src/components/werkstatt/ws.ts',
        'scripts/{bundles,dist}.ts',
      ],
      reporter: [['text', { skipFull: true }], 'text-summary'],
      // Knapp unter dem gemessenen Stand: Sinkt die Abdeckung, fällt das Gate. Steigt sie, die Schwellen mitziehen.
      thresholds: {
        statements: 96,
        branches: 94,
        functions: 96,
        lines: 96,
        // Die Figur auf der Insel enger
        'src/scripts/**/*.ts': { statements: 98, branches: 98, functions: 98, lines: 98 },
        // Voll abgedeckt: bleibt so
        'src/{components/werkstatt/ws,data/structured-data}.ts': {
          statements: 100,
          branches: 100,
          functions: 100,
          lines: 100,
        },
      },
    },
  },
});
