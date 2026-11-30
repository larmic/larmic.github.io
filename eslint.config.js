// Lint-Gate: empfohlene Regeln für JavaScript, TypeScript und Astro. Formatierung übernimmt Prettier.
// TypeScript-Dateien laufen mit Typinformation (typbewusste Regeln, z. B. nicht abgewartete Promises,
// überflüssige Casts). Dazu Grenzen für Größe und Verschachtelung als Sperrklinke: knapp über dem heutigen Stand,
// damit nichts weiter wächst; beim Aufräumen werden sie gesenkt.
import { defineConfig } from 'eslint/config';
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';

export default defineConfig(
  { ignores: ['dist/', '.astro/', 'node_modules/', 'test-results/', 'playwright-report/'] },
  js.configs.recommended,
  tseslint.configs.recommended,
  astro.configs.recommended,
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
  },
  // Grenzen für Größe und Verschachtelung (Tests ausgenommen bei der Länge): neuer Code bleibt klein und flach
  {
    files: ['**/*.ts'],
    rules: {
      complexity: ['error', 20],
      'max-depth': ['error', 4],
      'max-lines': ['error', { max: 400, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['error', { max: 80, skipBlankLines: true, skipComments: true }],
    },
  },
  { files: ['**/*.test.ts', 'e2e/**'], rules: { 'max-lines': 'off', 'max-lines-per-function': 'off' } },
  // Sperrklinke für die großen Dateien von heute: genau ihr jetziger Stand, damit sie nicht weiter wachsen.
  // Wer eine davon verkleinert, senkt hier die Zahl (oder streicht die Zeile).
  {
    files: ['src/lib/voxel/world.ts'],
    rules: { 'max-lines-per-function': ['error', { max: 167, skipBlankLines: true, skipComments: true }] },
  },
  { files: ['src/scripts/larmic-island.ts'], rules: { complexity: ['error', 26] } },
  // Werkstatt-Vorschau (docs/redesign.md). dependency-cruiser liest keine .astro-Dateien, deshalb prüft ESLint die
  // Grenzen auch hier: Die Live-Seite kennt die Vorschau nicht, die Vorschau nutzt keinen Insel-Code.
  {
    files: ['src/**'],
    ignores: ['src/pages/redesign/**', 'src/components/werkstatt/**', 'src/layouts/RedesignPage.astro'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '(^|/)(werkstatt(/|[^/]*\\.css$)|RedesignPage\\.astro$|redesign/)',
              message: 'Die Live-Seite kennt die Werkstatt-Vorschau nicht (live-site-knows-no-preview).',
            },
          ],
        },
      ],
    },
  },
  // Vorschau: kein Insel-Code
  {
    files: ['src/pages/redesign/**', 'src/components/werkstatt/**', 'src/layouts/RedesignPage.astro'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex:
                '(^|/)(layouts/(BaseLayout|IslandPage|PlainPage)|(Island|SiteHeader|SiteFooter|NameTiles|Clouds|SubHero|MailLink)\\.astro$|scripts/|styles/(global|sections|tokens|blog)\\.css$)',
              message: 'Die Vorschau nutzt keinen Insel-Code (preview-without-island); Mail-Links über WsMailLink.',
            },
          ],
        },
      ],
    },
  },
  // Inhalte nur über die Lader: Sie filtern Entwürfe und sortieren an einer Stelle (Live-Seite und Vorschau)
  {
    files: ['src/**'],
    ignores: ['src/data/blog.ts', 'src/data/content.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'CallExpression[callee.name=/^get(Collection|Entry|Entries)$/][arguments.0.value=/^(posts|series)$/]',
          message: 'Blog nur über loadBlog() aus src/data/blog.ts (filtert Entwürfe, prüft die Guards).',
        },
        {
          selector:
            'CallExpression[callee.name=/^get(Collection|Entry|Entries)$/][arguments.0.value=/^(workshops|videos)$/]',
          message:
            'Workshops und Videos nur über loadWorkshops()/loadVideos() aus src/data/content.ts (Entwürfe, Reihenfolge).',
        },
      ],
    },
  },
  // Konfigurationsdateien laufen in Node
  { files: ['*.{js,mjs}'], languageOptions: { globals: { URL: 'readonly', process: 'readonly' } } },
  {
    files: ['*.cjs'],
    languageOptions: { sourceType: 'commonjs', globals: { module: 'writable', require: 'readonly' } },
  },
);
