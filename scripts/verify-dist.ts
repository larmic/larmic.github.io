// Guard-Gate nach dem Build (Teil von npm run verify): Regeln aus CLAUDE.md, die sonst nur Absprache wären.
// – Keine externen Ressourcen ohne Klick auf irgendeiner Seite.
// – Alte Adressen leiten an ihr Ziel weiter, und das Ziel gibt es – oder es liegt auf einer freigegebenen fremden
//   Domain (REDIRECT_HOSTS). (Die Sprungmarken wie /#workshops prüft der Browser-Test, e2e/site.spec.ts.)
// – Alte Bild-Adressen der Hugo-Seite gibt es weiter (LEGACY_FILES).
// – Die frühere Vorschau unter /redesign/ leitet weiter: Jede Seite von Start, Workshops, Videos und Blog hat dort
//   ihre alte Adresse, jede Seite dort führt auf ihr Gegenstück unter /, und keine Seite verlinkt /redesign/.
// Logik und Tests: scripts/dist.ts, scripts/dist.test.ts

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import {
  externalResources,
  fromRedesign,
  redesignLinks,
  redesignPathOf,
  redirectProblem,
  redirectTarget,
} from './dist.ts';

const DIST = 'dist';
/** Alte Adressen und wohin sie führen müssen */
export const LEGACY: [string, string][] = [
  ['/about/', '/'],
  ['/tags/', '/'],
  ['/categories/', '/'],
  // Das Kinderspiel Mitwachsen hat eine eigene Seite
  ['/spiele/', 'https://www.mitwachsen-spiele.de/'],
  ['/spiele/mitwachsen/', 'https://www.mitwachsen-spiele.de/'],
  ['/spiele/mitwachsen/spielen/', 'https://weltenbummler.mitwachsen-spiele.de/'],
  ['/spiele/threeyear/', 'https://weltenbummler.mitwachsen-spiele.de/'],
];
/** Alte Dateien der Hugo-Seite, die es für immer geben muss (Lesezeichen, fremde Links) */
export const LEGACY_FILES = ['/workshop/event_storming.png', '/workshop/ddd_hex_architecture.png'];

const pagesIn = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? pagesIn(join(dir, e.name)) : e.name.endsWith('.html') ? [join(dir, e.name)] : [],
  );
const pageFile = (path: string) => join(DIST, path, 'index.html');

const problems: string[] = [];
const pages = pagesIn(DIST);
/** Pfad einer Seite mit Schrägstrich am Ende ('dist/blog/index.html' → '/blog/'), null für 404.html & Co. */
const pathOf = (file: string) => {
  const rel = relative(DIST, file).split(sep).join('/');
  return rel === 'index.html' ? '/' : rel.endsWith('/index.html') ? `/${rel.slice(0, -'index.html'.length)}` : null;
};
let redesign = 0;
for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const path = pathOf(file);
  for (const r of externalResources(html)) problems.push(`${relative(DIST, file)}: externe Ressource ${r}`);
  for (const l of redesignLinks(html)) problems.push(`${relative(DIST, file)}: Link auf /redesign/ ${l}`);
  if (path === null) continue;
  const target = redirectTarget(html);
  if (path.startsWith('/redesign/')) {
    redesign++;
    const problem = redirectProblem(fromRedesign(path), target, (p) => existsSync(pageFile(p)));
    if (problem) problems.push(`alte Adresse ${path}: ${problem}`);
    continue;
  }
  const old = target === null ? redesignPathOf(path) : null;
  if (old && !existsSync(pageFile(old))) problems.push(`${path}: alte Adresse ${old} fehlt (src/pages/redesign/)`);
}
for (const f of LEGACY_FILES) if (!existsSync(join(DIST, f))) problems.push(`alte Adresse ${f}: Datei fehlt`);
for (const [from, to] of LEGACY) {
  if (!existsSync(pageFile(from))) {
    problems.push(`alte Adresse ${from}: keine Seite`);
    continue;
  }
  const problem = redirectProblem(to, redirectTarget(readFileSync(pageFile(from), 'utf8')), (p) =>
    existsSync(pageFile(p)),
  );
  if (problem) problems.push(`alte Adresse ${from}: ${problem}`);
}

if (problems.length) {
  console.error(`Seiten-Gate: ${problems.length} Verstoß/Verstöße\n` + problems.map((p) => `  ✖ ${p}`).join('\n'));
  process.exit(1);
}
console.log(
  `✓ Seiten-Gate: ${pages.length} Seiten ohne externe Ressourcen und ohne Links auf /redesign/, ` +
    `${LEGACY.length} alte Adressen und ${redesign} Adressen unter /redesign/ leiten weiter, ` +
    `${LEGACY_FILES.length} alte Dateien vorhanden`,
);
