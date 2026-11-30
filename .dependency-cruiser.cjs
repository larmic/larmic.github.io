// Architekturregeln (Guard-Gate, `npm run arch`): die Schichten der Seite, maschinell geprüft.
//   src/lib       generische Bausteine (Grasblock, Schrift fürs Vorschaubild, Blog-Logik) – kennt keine Seiteninhalte
//   src/data      Inhalte und Konfiguration der Seite – nutzt lib, kennt keine Oberfläche
//   components, layouts, pages – Oberfläche, darf alles darunter nutzen
// dependency-cruiser liest keine .astro-Dateien: Grenzen für Komponenten, Layouts und Browser-Skripte prüft ESLint
// (eslint.config.js).
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      comment: 'Zyklen machen Module untrennbar und die Ladereihenfolge zufällig.',
      from: {},
      to: { circular: true },
    },
    {
      name: 'lib-is-generic',
      severity: 'error',
      comment: 'src/lib ist der generische Unterbau. Inhalte, Avatar & Co. kommen als Parameter, nicht per Import.',
      from: { path: '^src/lib/' },
      to: { path: '^src/(data|components|layouts|pages)/' },
    },
    {
      name: 'data-knows-no-ui',
      severity: 'error',
      comment: 'Daten und Konfiguration hängen nicht von Komponenten, Layouts oder Seiten ab.',
      from: { path: '^src/data/' },
      to: { path: '^src/(components|layouts|pages)/' },
    },
    {
      name: 'lib-without-astro',
      severity: 'error',
      comment:
        'src/lib bleibt reines TypeScript, ohne Astro testbar: Inhalte kommen über die Lader in src/data, nie über astro:content.',
      from: { path: '^src/lib/' },
      to: { path: '^astro($|:|/)' },
    },
    {
      name: 'no-test-in-production',
      severity: 'error',
      comment: 'Tests werden nur von Tests importiert.',
      from: { pathNot: '\\.test\\.ts$' },
      to: { path: '\\.test\\.ts$' },
    },
    {
      name: 'not-to-unresolvable',
      severity: 'error',
      comment: 'Jeder Import muss auflösbar sein (Astro-Module wie astro:content ausgenommen).',
      from: {},
      to: { couldNotResolve: true, pathNot: '^astro:' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '^(dist|\\.astro)/' },
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,
    // Paket-Unterpfade wie astro/zod über das exports-Feld auflösen
    enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'types', 'default'] },
  },
};
