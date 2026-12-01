# CLAUDE.md

Persönliche Website von Lars Michaelis (larmic.de) im Werkstatt-Design: Whiteboard mit feinem Raster, Haftnotizen, Filzstift-Skizzen, Schrift Nunito, hell und dunkel. Astro 7, statische Ausgabe, Sprache Deutsch. Das Kinderspiel lebt in der GitHub-Organisation `mitwachsen-spiele`: Homepage www.mitwachsen-spiele.de (Repo `website`), das Spiel „Weltenbummler“ (früher Mitwachsen) unter weltenbummler.mitwachsen-spiele.de (Repo `weltenbummler`); larmic.de verlinkt es nur.

## Befehle

```bash
npm run dev      # Entwicklungsserver auf http://localhost:4321
npm run check    # Guard-Gate: Typen und Inhalts-Schemas prüfen – muss grün sein
npm test         # Guard-Gate: Unit-Tests (Vitest) mit Mindest-Abdeckung der reinen Module (vitest.config.ts), Bilder in src/assets (WebP, ≤ 1600 px, ≤ 300 KB, ohne EXIF) – muss grün sein
npm run lint     # Guard-Gate: ESLint – muss grün sein
npm run format   # Prettier; `npm run format:check` ist das Guard-Gate
npm run arch     # Guard-Gate: Architekturregeln (dependency-cruiser) – muss grün sein
npm run build    # statische Seite nach dist/
npm run verify   # Guard-Gate nach dem Build: gültiges HTML, keine toten internen Links und Sprungmarken (auch im Blog), Bundle-Gate (jede Seite ≤ 32 KB JS, nirgends Three.js oder Spielcode), Seiten-Gate (keine externen Ressourcen, alte Adressen und /redesign/ leiten weiter, kein Link auf /redesign/)
npm run test:e2e # Guard-Gate nach dem Build: jede Seite im Browser (Playwright, e2e/site.spec.ts): Kopfdaten, Navigation, Pilz-Tür, Blog-Regel, Mail-Links, alte Adressen, Sitemap, Vorschaubild, Handybreite, Barrierefreiheit nach WCAG 2.2 AA hell und dunkel (axe-core); einmalig: npx playwright install chromium
npm run gates    # alle Gates in der Reihenfolge der Pipeline
# Git-Hook .githooks/pre-commit (aktiviert durch npm install) prüft vor jedem Commit Formatierung, Lint, Architektur, Tests
```

Vor jedem Commit `npm run format`, `npm run lint`, `npm run arch`, `npm run check`, `npm test`, `npm run build`, `npm run verify` und `npm run test:e2e` ausführen.

## Aufbau

- `src/pages/` – Seiten: `/` (Start: Über mich, Werkzeugkisten, Workshops), `/workshops/`, `/workshops/<id>/`, `/videos/`, `/videos/<id>/`, `/blog/`, `/blog/<slug>/`, `/blog/serie/<id>/`, Feed `/blog/rss.xml`, `/impressum/`, `/datenschutz/`, 404; dazu `og.png` (Vorschaubild), Favicon und Icons, `sitemap.xml` (alte Adresse) und `/workshop/<name>.png` (alte Bild-Adressen). `src/pages/redesign/[...path].astro` erzeugt nur Weiterleitungen der früheren Vorschau. Unter `/spiele/` gibt es keine Seiten, nur Weiterleitungen auf mitwachsen-spiele.de (`astro.config.mjs`)
- `src/layouts/SiteLayout.astro` – Grundgerüst jeder Seite: Kopfdaten (canonical, Open Graph, Twitter-Card, JSON-LD über `jsonLd`), Kopf, Fuß. Props `title`, `description`, `section` (Punkt der Navigation), `noindex` (404), `ogType`; Slots `default` und `head`. `PaperPage.astro` darauf für Impressum und Datenschutz (Text als Blatt Papier)
- `src/components/` – `SiteHeader.astro` (Hinweiszeile „private Homepage“, Marke, Navigation, kompakte Pilz-Tür), `SiteFooter.astro` (Profile, große Pilz-Tür, Kontakt, Impressum, Datenschutz), `MailLink.astro` (Mail-Link ohne Adresse am Stück im HTML), `Note.astro` (Zettel), `Motif.astro` mit `motifs/` (Motiv je Workshop), `Me.astro`/`Avatar.astro` (Foto mit Sprechblase), `GrassCube.astro` (Signet), `Crumbs.astro`, `Track.astro`, Unterordner `workshops/`, `videos/`, `blog/`; `ws.ts` (reine Helfer: Materialklasse, Thema, Play-Symbol)
- `src/content/` – Workshops, Videos, Blogposts (`posts/`, Dateiname = Slug) und Blog-Serien (`series/`, Text = Vorwort) als Markdown, Schema in `src/content.config.ts`
- `src/lib/voxel/` – Grasblock beim Build: `textures.ts` (Pixel-Raster), `render.ts`, `cube.ts` (Würfel-Geometrie), `icon.ts` (Favicon und App-Icons)
- `src/lib/font/woff.ts` – WOFF in TTF umpacken, damit sharp den Text im Vorschaubild in Nunito setzt
- `src/lib/blog/` – reine Blog-Logik, getestet: `reading-time.ts` (Wörter, Minuten, Obergrenze), `posts.ts` (Entwürfe, Reihenfolge, Guards über alle Posts; `assemble` baut daraus den Blog), `rss.ts`, `code-title.ts` (Shiki-Transformer: Dateileiste aus ```` ```js title="…" ````)
- `src/data/` – `site.ts` (Links, Adressen von mitwachsen-spiele.de, Werkzeugkisten, Schwerpunkte, Sprechblasen, giscus), `materials.ts` (Thema und Play-Farbe je Material, einzige Quelle), `content.ts` (Lader `loadWorkshops()` ohne Entwürfe und `loadVideos()`, sortiert), `structured-data.ts` (schema.org als JSON-LD), `blog.ts` (Lader `loadBlog()` für Posts und Serien), `blog-taxonomy.ts` (Spuren, Themen, reservierte Slugs)
- `src/styles/` – `werkstatt.css` (Designsystem: Tokens hell und dunkel, alles unter `.ws`; nur `SiteLayout` importiert es), `werkstatt-blog.css` (nur von den Blog-Seiten importiert: Code-Farben, Dateileiste)
- `docs/design-system.md` – Tokens, Typografie, Zettel, Motive, Materialien, Dunkelmodus
- `docs/specs/navigation.md` – Regeln für Navigation, Pilz-Tür, Blog und alte Adressen mit den Tests, die sie prüfen. Bei Änderungen am Verhalten Spec und Tests mitziehen

## Entwürfe

Konzepte und Entwürfe zu larmic.de und zum Spiel Mitwachsen liegen gesammelt im Artefakt „larmic.de und Mitwachsen“: https://claude.ai/artifact/7vR4q4XrCDj6eoeNkrwVtm. Meint der Nutzer „das Artefakt“, ist dieses gemeint. Neue Entwürfe kommen als eigene HTML-Seite dorthin (Eintrag im Array `G` der `index.html`), nicht in ein eigenes Artefakt. Das Werkstatt-Design steht dort als `werkstatt.html` und `werkstatt-system.css`, die Höhlenwelt mit Zug in `gleisbahn.html`, die Fahrzeuge je Welt in `reisewege.html`.

## Regeln

- Schichten (geprüft durch `npm run arch`): `src/lib` ist generisch, importiert nichts aus `src/data`, `components`, `layouts`, `pages` und nichts aus `astro:*`. `src/data` kennt keine Oberfläche. dependency-cruiser liest keine `.astro`-Dateien; dort prüft ESLint: Komponenten importieren keine Layouts oder Seiten, Layouts keine Seiten, Browser-Skripte in `.astro`-Dateien nichts aus `lib`, `data`, Node, sharp oder `astro:*`.
- Navigation: Kopf mit Start, Workshops, Videos (`SiteHeader.astro`), Brotkrumen auf Unterseiten. Jede Seite nutzt `SiteLayout.astro` (direkt oder über `PaperPage.astro`) und setzt `section`. `aria-current="page"` nur, wenn der Link die Seite selbst ist, sonst `"true"` für den Bereich. Impressum, Datenschutz, Blog und 404 markieren keinen Punkt.
- Der Blog steht nicht in der Navigation und wird außerhalb des Blogs nirgends verlinkt (nicht von Start, Workshops, Videos, Kopf oder Fuß); unter `/blog/` ist er voll erreichbar, im Feed und in der Sitemap. Geprüft durch `e2e/site.spec.ts`; `verify:links` crawlt deshalb ab `/` und ab `/blog/`.
- Die Pilz-Tür zum Kinderspiel steht groß im Fuß (`a.ws-exit`) und kompakt im Kopf (`a.ws-door`): ein normaler Link im selben Tab auf `MITWACHSEN.home` (kein `target`, kein `rel`, kein `aria-label`, nie `aria-current`), ↗ mit `aria-hidden`, Domain als `sr-only`-Text. mitwachsen-spiele.de gehört nicht in `personLd.sameAs`.
- Farben nur aus den Tokens in `werkstatt.css` (`--ws-*`, Zettel `--n-*`, Materialien `--m-*`), keine neuen Farben ohne Grund. Gold ist die einzige Aktionsfarbe (Buttons, aktive Navigation). Zettel sind keine Aktion.
- Materialfarben stehen für Themen: Holz = Architektur, Metall = DevOps/Infrastruktur, Kristall = KI und Event Storming, Gras = Testing. Sichtbar ist nur das Thema (`topicOf()`), nie der Materialname (geprüft in `e2e/site.spec.ts`). Thema und Play-Farbe nur in `src/data/materials.ts`, Flächen und Ränder in `werkstatt.css` (5. Materialien).
- Dunkelmodus folgt `prefers-color-scheme`; jede Farbe hat einen Wert in den dunklen Tokens (`werkstatt.css`, 2.), `theme-color` in `SiteLayout.astro` passt zu `--ws-board`. axe prüft jede Seite hell und dunkel.
- Jeder veröffentlichte Workshop hat ein eigenes Motiv (`components/motifs/`, eingetragen in `MOTIFS` in `Motif.astro`). Die neutrale Ersatz-Tafel (`data-motif="fallback"`) lässt `e2e/site.spec.ts` auf keiner Seite zu.
- Alle Inhalte bleiben im HTML; Interaktion ist Zusatz (Seite muss ohne JavaScript lesbar sein).
- Keine Logos, Figuren oder Texturen aus Minecraft oder Hytale – nur eigene Grafik. Pixel gibt es nur im Grasblock-Signet und im Play-Symbol.
- Keine externen Ressourcen ohne Klick des Nutzers (Schriften lokal, YouTube und Kommentare per Zwei-Klick). Geprüft durch `npm run verify:dist` (Logik in `scripts/dist.ts`).
- Animationen respektieren `prefers-reduced-motion`.
- Jede Seite bleibt schlank (geprüft durch `npm run verify:bundles`, Logik in `scripts/bundles.ts`): höchstens 32 KB JavaScript beim Laden, kein Spielcode, und Three.js gibt es nirgends, auch nicht nachgeladen.
- Mail-Adressen nur über `MailLink.astro`: keine Adresse am Stück im HTML, `mailto` setzt das Skript beim Laden; ohne JavaScript steht „mail[at]larmic.de“ da. Sichtbare Adressen brechen nie mitten im Wort um (`.ws-mail-addr`).
- Workshops und Videos nur über `loadWorkshops()`/`loadVideos()` aus `src/data/content.ts` (ESLint). Alle Inhalts-Schemas sind strikt (`z.strictObject`).
- Blog: Posts und Serien nur über `loadBlog()` aus `src/data/blog.ts` holen, nie `getCollection('posts')` direkt (ESLint). Der Lader liest nur ein; `assemble` (`src/lib/blog/posts.ts`, getestet) filtert Entwürfe (keine Seite, nicht im Feed, nicht in der Sitemap) und ruft die Guards: Lesezeit höchstens 6 Minuten (1200 Wörter), veröffentlichte Teile einer Serie lückenlos ab 1, kein Teil doppelt, `pattern` bei Serienteilen, `counterpart` nur auf veröffentlichte Posts. Spur (`track`) und Themen (`tags`, geschlossene Liste) prüft das Schema; es ist für Posts und Serien strikt (unbekannte Schlüssel brechen ab) und nimmt als Datum nur den reinen Tag (`2026-11-22`).
- Slugs von Posts und Serien gelten für immer: Der Dateiname ist die Adresse, ohne Datum und ohne Serien-Präfix. Reservierte Namen stehen in `RESERVED_SLUGS`.
- Querverweise im Blog (Serienzeile, Inhaltsverzeichnis, Serienliste, „Weiterlesen“, „Alle Posts“) sind Inhalt, keine Navigation. Verlinkt wird nur, was es gibt: keine Links auf unveröffentlichte Teile, keine Spur- oder Themenseiten.
- Der Blog bringt kein eigenes JavaScript mit. Spur-Label zeigen immer Symbol und Text, nie nur Farbe. Der orange Zettel „Das Muster in einem Satz“ ist keine Aktion.
- TypeScript prüft jeden Index-Zugriff (`noUncheckedIndexedAccess`): fehlende Einträge behandeln. `!` nur, wo die Stelle selbst zeigt, dass der Eintrag existiert, und in Tests.
- Kein ClientRouter: volle Seitenwechsel, Skripte laufen direkt beim Laden. Klicks über `document` delegieren, nicht an Elemente hängen.
- Alte Adressen müssen für immer funktionieren (Lesezeichen, auch auf dem Startbildschirm): `/#workshops`, `/#videos`, `/workshops/#workshop-<id>`, `/videos/#video-<id>` (kleine Inline-Skripte in den Seiten), `/about/`, die Bilder `/workshop/<name>.png`; dazu leiten `/spiele/` und `/spiele/mitwachsen/` direkt auf https://www.mitwachsen-spiele.de/, `/spiele/mitwachsen/spielen/` und `/spiele/threeyear/` direkt auf https://weltenbummler.mitwachsen-spiele.de/ (ohne Umweg). Jede Adresse der früheren Vorschau unter `/redesign/` leitet auf ihr Gegenstück unter `/` (aus den Ladern erzeugt, nicht in der Sitemap). Geprüft durch `npm run verify:dist` (fremde Ziele nur aus `REDIRECT_HOSTS`) und `e2e/site.spec.ts`.
