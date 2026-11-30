// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { codeTitle } from './src/lib/blog/code-title.ts';

// Reine Weiterleitungen gehören nicht in die Sitemap, auch nichts unter /spiele/ (das Spiel hat eine eigene Seite)
const redirectPages = /^\/(about|tags|categories)\/$|^\/spiele\//;
// Die Werkstatt-Vorschau (docs/redesign.md) gehört nie in die Sitemap: noindex, nur zum gemeinsamen Anpassen
const previewPages = /^\/redesign\//;

export default defineConfig({
  site: 'https://larmic.de',
  trailingSlash: 'ignore',
  // Bilder (auch in Markdown) mit Breite/Höhe, lazy und in passenden Größen (srcset), höchstens so breit wie der Text
  image: { layout: 'constrained' },
  // Code-Blöcke: Farben aus eigenen Tokens (blog.css) statt eines fertigen Themes, dessen Kommentare zu blass wären;
  // ```js title="datei.ts" bekommt eine Dateileiste
  markdown: { shikiConfig: { theme: 'css-variables', transformers: [codeTitle()] } },
  integrations: [
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname;
        return !redirectPages.test(path) && !previewPages.test(path);
      },
    }),
  ],
  // Alte Adressen weiterleiten, für immer (Lesezeichen, auch auf dem Startbildschirm). Ziele direkt, ohne Umweg.
  redirects: {
    // Hugo
    '/about': '/',
    '/tags': '/',
    '/categories': '/',
    // Das Kinderspiel lebt heute auf eigenen Seiten (Organisation mitwachsen-spiele): die Homepage auf www, das Spiel
    // „Weltenbummler“ (früher Mitwachsen) auf seiner Subdomain. Ohne Umweg über www.mitwachsen-spiele.de/spielen/
    '/spiele': 'https://www.mitwachsen-spiele.de/',
    '/spiele/mitwachsen': 'https://www.mitwachsen-spiele.de/',
    '/spiele/mitwachsen/spielen': 'https://weltenbummler.mitwachsen-spiele.de/',
    '/spiele/threeyear': 'https://weltenbummler.mitwachsen-spiele.de/', // Arbeitstitel des Spiels
  },
});
