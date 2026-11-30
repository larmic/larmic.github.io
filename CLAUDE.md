# CLAUDE.md

Persönliche Website von Lars Michaelis (larmic.de) im Voxel-Stil „Inselwelt“. Astro 7, statische Ausgabe, Sprache Deutsch. Das Kinderspiel lebt in der GitHub-Organisation `mitwachsen-spiele`: Homepage www.mitwachsen-spiele.de (Repo `website`), das Spiel „Weltenbummler“ (früher Mitwachsen) unter weltenbummler.mitwachsen-spiele.de (Repo `weltenbummler`); larmic.de verlinkt es nur.

## Befehle

```bash
npm run dev      # Entwicklungsserver auf http://localhost:4321
npm run check    # Guard-Gate: Typen und Inhalts-Schemas prüfen – muss grün sein
npm test         # Guard-Gate: Unit-Tests (Vitest) mit Mindest-Abdeckung der reinen Module (vitest.config.ts), Bilder in src/assets (WebP, ≤ 1600 px, ≤ 300 KB, ohne EXIF) – muss grün sein
npm run lint     # Guard-Gate: ESLint – muss grün sein
npm run format   # Prettier; `npm run format:check` ist das Guard-Gate
npm run arch     # Guard-Gate: Architekturregeln (dependency-cruiser) – muss grün sein
npm run build    # statische Seite nach dist/
npm run verify   # Guard-Gate nach dem Build: gültiges HTML, keine toten internen Links und Sprungmarken, Bundle-Gate (jede Seite ≤ 32 KB JS, nirgends Three.js oder Spielcode), Seiten-Gate (keine externen Ressourcen, alte Adressen leiten weiter, Live-Seite verlinkt /redesign/ nicht)
npm run test:e2e # Guard-Gate nach dem Build: Smoke-Test im Browser (Playwright, e2e/): Insel samt Pilz-Ausgang, Detailseiten, Blog samt Feed, alte Adressen, ohne Konsolenfehler; Barrierefreiheit nach WCAG 2.2 AA (axe-core, e2e/a11y.spec.ts); einmalig: npx playwright install chromium
npm run gates    # alle Gates in der Reihenfolge der Pipeline
# Git-Hook .githooks/pre-commit (aktiviert durch npm install) prüft vor jedem Commit Formatierung, Lint, Architektur, Tests
```

Vor jedem Commit `npm run format`, `npm run lint`, `npm run arch`, `npm run check`, `npm test`, `npm run build`, `npm run verify` und `npm run test:e2e` ausführen.

## Aufbau

- `src/pages/` – Seiten: `/` (Über mich), `/workshops/`, `/workshops/<id>/`, `/videos/`, `/videos/<id>/`, `/blog/`, `/blog/<slug>/`, `/blog/serie/<id>/`, Feed `/blog/rss.xml`, `/impressum/`, `/datenschutz/`, 404. Unter `/spiele/` gibt es keine Seiten mehr, nur Weiterleitungen auf mitwachsen-spiele.de (`astro.config.mjs`)
- `src/layouts/PlainPage.astro` – Layout der Seiten ohne Insel (Impressum, Datenschutz, 404)
- `src/layouts/IslandPage.astro` – Layout aller Seiten mit Insel: Kopf bleibt beim Seitenwechsel stehen (`transition:persist`), `rest` sagt der Figur, wo sie steht. Slots `head`, `aside` (Seitenleiste eines Blogposts), `after` (unter dem Panel)
- `src/content/` – Workshops, Videos, Blogposts (`posts/`, Dateiname = Slug) und Blog-Serien (`series/`, Text = Vorwort) als Markdown, Schema in `src/content.config.ts`
- `src/components/` – Astro-Komponenten, die Insel in `Island.astro`, der Kopf ohne Insel (Impressum) in `SubHero.astro`
- `src/scripts/island-state.ts` – Zustandsmaschine der Figur (rein, getestet); `larmic-island.ts` – Web Component dazu (DOM, Takt, Kopfblick, Zurück aus dem Cache)
- `src/lib/voxel/` – Voxel-Generator, läuft beim Build: `textures.ts` (Pixel-Raster), `render.ts`, `figure.ts`, `world.ts` (generische Szenen-Engine), `head.ts` (drehbarer Kopf, auch im Browser genutzt), `avatar.ts` (Avatar als Parameter), `cube.ts` (Würfel-Geometrie), `icon.ts` (Grasblock als Favicon und App-Icons), `portrait.ts` (flaches Porträt für die Vorschau)
- `src/lib/blog/` – reine Blog-Logik, getestet: `reading-time.ts` (Wörter, Minuten, Obergrenze), `posts.ts` (Entwürfe, Reihenfolge, Guards über alle Posts; `assemble` baut daraus den Blog), `rss.ts`, `code-title.ts` (Shiki-Transformer: Dateileiste aus ```` ```js title="…" ````)
- `src/data/` – `site.ts` (Links, Adressen von mitwachsen-spiele.de, Werkzeugkisten, Sprechblasen, giscus), `materials.ts` (Block und Farben je Material, einzige Quelle), `avatar.ts` (Aussehen der Figur), `island-layout.ts` (die konkrete Insel: Wege, Kisten-Plätze, Baum, Pilz-Ausgang), `island.ts` (lädt Workshops, Videos und Blog-Serien dafür), `content.ts` (Lader `loadWorkshops()` ohne Entwürfe und `loadVideos()`, sortiert), `structured-data.ts` (schema.org als JSON-LD), `blog.ts` (Lader `loadBlog()` für Posts und Serien, `restFor()` für den Ruheblock der Blog-Seiten), `blog-taxonomy.ts` (Spuren, Themen, reservierte Slugs)
- `src/styles/` – `tokens.css` (Design-Tokens), `global.css`, `sections.css`, `blog.css` (nur von den Blog-Seiten importiert)
- `docs/design-system.md` – Farben, Materialien, Typografie, Interaktionen
- Vorschau Werkstatt-Design unter `/redesign/` (`src/pages/redesign/`, `src/layouts/RedesignPage.astro`, `src/components/werkstatt/`, `src/styles/werkstatt*.css`, `e2e/redesign.spec.ts`): noindex, von der Live-Seite nicht verlinkt, Details und Abbau in `docs/redesign.md`
- `docs/specs/insel.md` – Spec der Figur auf der Insel (Ereignisse, Regeln, Invarianten, zugehörige Tests). Bei Änderungen am Verhalten Spec und Tests mitziehen

## Entwürfe

Konzepte und Entwürfe zu larmic.de und zum Spiel Mitwachsen liegen gesammelt im Artefakt „larmic.de und Mitwachsen“: https://claude.ai/artifact/7vR4q4XrCDj6eoeNkrwVtm. Meint der Nutzer „das Artefakt“, ist dieses gemeint. Neue Entwürfe kommen als eigene HTML-Seite dorthin (Eintrag im Array `G` der `index.html`), nicht in ein eigenes Artefakt. Die Höhlenwelt mit Zug steht in `gleisbahn.html`, die Fahrzeuge je Welt in `reisewege.html`.

## Regeln

- Schichten (geprüft durch `npm run arch`): `src/lib` ist generisch und importiert nichts aus `src/data`, `components`, `layouts`, `pages`, `scripts`. `src/data` kennt keine Oberfläche. Browser-Code in `src/scripts` nutzt aus `lib` nur `head.ts` und `textures.ts`, nichts aus Node.
- Design-Tokens aus `tokens.css` nutzen, keine neuen Farben ohne Grund. Gold ist die einzige Aktionsfarbe.
- Materialfarben stehen für Themen: Holz = Architektur, Metall = DevOps/Infrastruktur, Kristall = KI und Event Storming, Gras = Testing. Block und Icon-Farben nur in `src/data/materials.ts` ändern, Flächen/Slots/Rahmen in `tokens.css`.
- Alle Inhalte bleiben im HTML; Interaktion ist Zusatz (Seite muss ohne JavaScript lesbar sein).
- Keine Logos, Figuren oder Texturen aus Minecraft oder Hytale – nur eigene Voxel-Grafik.
- Keine externen Ressourcen ohne Klick des Nutzers (Schriften lokal, YouTube und Kommentare per Zwei-Klick). Geprüft durch `npm run verify:dist` (Logik in `scripts/dist.ts`).
- Animationen respektieren `prefers-reduced-motion`.
- Jede Seite bleibt schlank (geprüft durch `npm run verify:bundles`, Logik in `scripts/bundles.ts`): höchstens 32 KB JavaScript beim Laden, kein Spielcode, und Three.js gibt es nirgends, auch nicht nachgeladen.
- Die Insel ist auf allen Seiten der Live-Seite die einzige Navigation (Ausnahme nur die Vorschau unter `/redesign/`, siehe unten). Neue Seiten mit Insel nutzen `IslandPage.astro` und setzen `rest`. Keine Text-Navigation einbauen.
- Der Pilz-Ausgang `mitwachsen` ist der einzige Block, der von der Seite wegführt: ein normaler Link im selben Tab (kein `target`, kein `rel`), Etikett mit ↗ (`aria-hidden`) und Domain als `sr-only`-Text, kein `aria-label`. Er ist nie Ruheblock (`outside`, siehe `docs/specs/insel.md`). mitwachsen-spiele.de gehört nicht in `personLd.sameAs`.
- Unter `/redesign/` gelten die Abweichungen aus `docs/redesign.md` (Text-Navigation, Pilz-Tür, `RedesignPage` statt `IslandPage`, kein `rest`); die Live-Seite folgt allen Regeln hier.
- Workshops und Videos nur über `loadWorkshops()`/`loadVideos()` aus `src/data/content.ts` (ESLint). Alle Inhalts-Schemas sind strikt (`z.strictObject`).
- Blog: Posts und Serien nur über `loadBlog()` aus `src/data/blog.ts` holen, nie `getCollection('posts')` direkt (ESLint). Der Lader liest nur ein; `assemble` (`src/lib/blog/posts.ts`, getestet) filtert Entwürfe (keine Seite, nicht im Feed, nicht in der Sitemap) und ruft die Guards: Lesezeit höchstens 6 Minuten (1200 Wörter), veröffentlichte Teile einer Serie lückenlos ab 1, kein Teil doppelt, `pattern` bei Serienteilen, `counterpart` nur auf veröffentlichte Posts. Spur (`track`) und Themen (`tags`, geschlossene Liste) prüft das Schema; es ist für Posts und Serien strikt (unbekannte Schlüssel brechen ab) und nimmt als Datum nur den reinen Tag (`2026-11-22`).
- Slugs von Posts und Serien gelten für immer: Der Dateiname ist die Adresse, ohne Datum und ohne Serien-Präfix. Reservierte Namen stehen in `RESERVED_SLUGS`.
- Querverweise im Blog (Serienzeile, Inhaltsverzeichnis, Serienliste, „Weiterlesen“, „Alle Posts“) sind Inhalt, keine Navigation. Verlinkt wird nur, was es gibt: keine Links auf unveröffentlichte Teile, keine Spur- oder Themenseiten.
- Blog-Seiten setzen `rest` nie selbst, sondern über `restFor()`: Posts einer Serie mit Kiste und die Serienseite stehen auf `blog/<serie>`, alles andere auf `blog`. Auf der Insel gibt es eine Kiste pro Serie (`featured: true`, mindestens ein veröffentlichter Teil, ein Platz in `CHILD_SLOTS`), nie pro Post.
- Jeder Block der Insel ist ein Link (`NavMeta.href` ist Pflicht), auch der Blog; Buttons gibt es dort nicht. Der Ruheblock trägt `aria-current="page"` nur, wenn sein Link die Seite selbst ist, sonst `"true"`.
- Der Blog bringt kein eigenes JavaScript mit. Spur-Label zeigen immer Symbol und Text, nie nur Farbe. Der orange Zettel (`--note`) ist keine Aktion; Gold bleibt Aktionsfarbe.
- TypeScript prüft jeden Index-Zugriff (`noUncheckedIndexedAccess`): fehlende Einträge behandeln. `!` nur, wo die Stelle selbst zeigt, dass der Eintrag existiert, und in Tests.
- Skripte laufen wegen der View Transitions nur einmal: Klicks über `document` delegieren, nicht an Elemente hängen.
- Alte Adressen müssen für immer funktionieren (Lesezeichen, auch auf dem Startbildschirm): `/#workshops`, `/#videos`, `/workshops/#workshop-<id>`, `/videos/#video-<id>`, `/about/`; dazu leiten `/spiele/` und `/spiele/mitwachsen/` direkt auf https://www.mitwachsen-spiele.de/, `/spiele/mitwachsen/spielen/` und `/spiele/threeyear/` direkt auf https://weltenbummler.mitwachsen-spiele.de/ (ohne Umweg). Geprüft durch `npm run verify:dist` (fremde Ziele nur aus `REDIRECT_HOSTS`) und `e2e/smoke.spec.ts`.
