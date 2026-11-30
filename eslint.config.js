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
  // Skripte in .astro-Dateien erscheinen als virtuelle Dateien (z. B. MailLink.astro/1_1.ts). Der Typ-Dienst kennt sie
  // nicht und bräche dort mit einem Parserfehler ab, den das Astro-Plugin verschluckt: Sie laufen ohne Typinformation.
  {
    files: ['**/*.ts'],
    ignores: ['**/*.astro/*.ts'],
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
  // Oberfläche von oben nach unten: Seiten nutzen Layouts und Komponenten, Layouts nutzen Komponenten, nie umgekehrt
  {
    files: ['src/layouts/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ regex: '(^|/)pages/', message: 'Layouts importieren keine Seiten.' }] },
      ],
    },
  },
  {
    files: ['src/components/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [{ regex: '(^|/)(pages|layouts)/', message: 'Komponenten importieren keine Layouts oder Seiten.' }],
        },
      ],
    },
  },
  // Browser-Code: Skripte in .astro-Dateien (MailLink, YouTube, Comments) laufen im Browser jeder Seite.
  // Sie importieren nichts aus lib und data (Build-Code, Inhalte) und keine Node-Module; so bleibt jede Seite schlank
  // (Bundle-Gate: höchstens 32 KB). dependency-cruiser sieht diese Skripte nicht, deshalb prüft es ESLint. Steht nach den
  // Regeln für Komponenten, weil in Flat Config der letzte Block mit derselben Regel gilt.
  {
    files: ['src/**/*.astro/*.ts', 'src/**/*.astro/*.js'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '(^|/)(lib|data)/|^node:|^sharp$|^astro:',
              message: 'Browser-Skripte bleiben schlank: nichts aus lib, data, Node, sharp oder astro:* importieren.',
            },
          ],
        },
      ],
    },
  },
  // Inhalte nur über die Lader: Sie filtern Entwürfe und sortieren an einer Stelle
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
