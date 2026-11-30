# Werkstatt-Vorschau unter /redesign/

Das neue Werkstatt-Design steht live neben der alten Seite, damit Lars es auf echten Inhalten ansehen und gemeinsam anpassen kann. Die Inselwelt bleibt unverändert die Seite unter `/`. Vorlage ist der freigegebene Entwurf (`werkstatt.html` und `werkstatt-system.css`); er liegt nicht im Repo und ist nicht öffentlich (Claude-Artefakt „larmic.de und Mitwachsen“).

## Status

- Vorschau, nicht verlinkt: Keine Seite der Live-Seite verweist auf `/redesign/`, auch nicht aus Markdown (geprüft für jede gebaute Seite durch `npm run verify:dist`; Imports prüfen ESLint und dependency-cruiser).
- `noindex`, kein `canonical`, kein Open Graph, kein JSON-LD. Nicht in der Sitemap (`previewPages` in `astro.config.mjs`).
- Echte Inhalte: Workshops und Videos über `loadWorkshops()`/`loadVideos()` (`src/data/content.ts`), der Blog über `loadBlog()`. Neue Inhalte erscheinen in der Vorschau von selbst.
- Ein Hinweisbalken oben führt auf jeder Seite zum Gegenstück der Live-Seite.

## Routen

| Vorschau                       | Gegenstück              | Inhalt                                                              |
| ------------------------------ | ----------------------- | ------------------------------------------------------------------- |
| `/redesign/`                   | `/`                     | Über mich, Werkzeugkisten, Teaser, Kontakt                          |
| `/redesign/workshops/`         | `/workshops/`           | alle veröffentlichten Workshops, Ablauf, Anfrage                    |
| `/redesign/workshops/<id>/`    | `/workshops/<id>/`      | nur veröffentlichte Workshops (`draft: true` bekommt keine Seite)   |
| `/redesign/videos/`            | `/videos/`              | alle Videos                                                         |
| `/redesign/videos/<id>/`       | `/videos/<id>/`         | Video mit Zwei-Klick-Player                                         |
| `/redesign/blog/`              | `/blog/`                | aktuelle Serie, alle Posts, Feed-Link                               |
| `/redesign/blog/<slug>/`       | `/blog/<slug>/`         | Artikel                                                             |
| `/redesign/blog/serie/<id>/`   | `/blog/serie/<id>/`     | Serienseite                                                         |

Impressum, Datenschutz, 404 und Feed gibt es nur einmal: Die Vorschau verlinkt `/impressum/`, `/datenschutz/` und `/blog/rss.xml` der Live-Seite. Unbekannte Adressen unter `/redesign/` landen auf der normalen 404.

## Dateien und Grenzen

- `src/layouts/RedesignPage.astro` – eigenes Grundgerüst aller Vorschau-Seiten, ohne `BaseLayout` (das zieht Pixelschrift, Insel-Styles, Würfel-Symbole, `ClientRouter`, canonical und OG mit). Props `title`, `description`, `section`; Slots `default` und `head`.
- `src/styles/werkstatt.css` – das Designsystem des Entwurfs (Abschnitte 1–25, alles unter `.ws`), dazu Seitenrahmen, Hinweisbalken und Regeln für gerendertes Markdown in `.ws-prose`. Nur `RedesignPage` importiert die Datei. `.ws` sitzt auf `<body>`: Tokens, Dunkelmodus und der Container `ws` gelten für die ganze Seite.
- `src/styles/werkstatt-blog.css` – nur von den Vorschau-Blogseiten importiert (Code-Farben, Dateileiste).
- `src/components/werkstatt/` – Komponenten der Vorschau; `ws.ts` mit `preview()`, `livePath()`, `matClass()`, `topicOf()`, `PLAY_PATH`. Jeder interne Link entsteht über `preview()`.
- `src/components/werkstatt/Avatar.astro` – Lars als rundes Foto aus `src/assets/lars-avatar.webp` (512 px, über `astro:assets` in 1×/2×/3×), mit Sprechblase in `WsMe.astro`, klein im Fuß.
- Schrift: Nunito lokal über `@fontsource` (400, 600, 700, 800), keine Pixelschrift. Pixel gibt es nur im Grasblock-Signet der Marke (gleicher Würfel wie das Favicon) und im Play-Symbol der Videos.
- Seitenspezifisches CSS steht als scoped `<style>` in der Seite oder Komponente, nicht in `werkstatt.css`.

## Regeln der Vorschau (Abweichungen von CLAUDE.md)

Die Abweichungen gelten nur unter `/redesign/`, bis Lars entscheidet. Die Live-Seite folgt weiter allen Regeln aus `CLAUDE.md`.

1. **Navigation.** Auf der Live-Seite ist die Insel die einzige Navigation. Die Vorschau ist eine eigene Welt ohne Insel: Kopf mit Text-Navigation (Start, Workshops, Videos) und Brotkrumen. Der Blog steht vorerst nicht in der Navigation und wird von keiner Vorschau-Seite außerhalb des Blogs verlinkt (er wird überarbeitet); unter `/redesign/blog/` ist er erreichbar, dort ist kein Navigationspunkt aktiv. Damit entfallen `rest`, `restFor()`, `IslandPage` und die Ruheblock-Logik. `aria-current` folgt sinngemäß der Ruheblock-Regel: `"page"` nur, wenn der Link die Seite selbst ist, sonst `"true"` für den Bereich.
2. **Ausgang zum Kinderspiel.** Aus dem Pilz-Block wird die gestrichelte Pilz-Tür, groß im Fuß (`a.ws-exit`) und kompakt im Kopf (`a.ws-door`), beide mit denselben Regeln: normaler Link im selben Tab, kein `target`, kein `rel`, kein `aria-label`, nie `aria-current`, ↗ mit `aria-hidden`, Domain als `sr-only`-Text, Ziel `MITWACHSEN.home`. Profile im Fuß, team neusta, Markdown-Links und der YouTube-Direktlink sind wie auf der Live-Seite normale Inhaltslinks. `personLd` wird in der Vorschau gar nicht ausgegeben.
3. **Blog.** Unverändert nur über `loadBlog()`; ESLint verbietet überall `getCollection('posts' | 'series')` außerhalb des Laders. Keine Entwürfe, keine Links auf unveröffentlichte Teile, keine Spur- oder Themenseiten, Spur-Label immer mit Symbol und Text. Querverweise zeigen auf `/redesign/blog/…`, nur der Feed bleibt `/blog/rss.xml`.
4. **Layouts.** Vorschau-Seiten nutzen ausschließlich `RedesignPage.astro`, nie `BaseLayout`, `IslandPage` oder `PlainPage`.
5. **Kein ClientRouter.** Ohne Insel, die stehen bleiben müsste, gibt es volle Seitenwechsel. `astro:page-load` feuert dann nicht, deshalb setzt `MailLink.astro` dort kein `mailto`. Die Vorschau nutzt `WsMailLink.astro`: gleiches Prinzip (keine Adresse am Stück im HTML), das Skript läuft direkt beim Laden. Klicks werden trotzdem über `document` delegiert.
6. **Farben.** Die Vorschau hat eigene `--ws-*`-Tokens aus dem Entwurf in `werkstatt.css` (nicht `tokens.css`), mit Dunkelmodus nach `prefers-color-scheme`. Gold bleibt die einzige Aktionsfarbe; Materialfarben stehen weiter für Themen (über `MAT` aus `MATERIALS`); sichtbar ist nur das Thema (`topicOf`), nie der Materialname.
7. Alles andere gilt unverändert: keine externen Ressourcen ohne Klick, höchstens 32 KB JavaScript, kein Three.js, Inhalte ohne JavaScript lesbar, `prefers-reduced-motion`, keine Grafik aus Minecraft oder Hytale, alte Adressen bleiben.

## Gates

- **ESLint** (`eslint.config.js`): Die Live-Seite importiert nichts aus der Vorschau; die Vorschau importiert keine Insel-Layouts, -Komponenten (auch nicht `MailLink`), -Skripte oder -Styles; Inhalte auf beiden Seiten nur über die Lader (`loadBlog()`, `loadWorkshops()`, `loadVideos()`). ESLint prüft das auch in `.astro`-Dateien.
- **dependency-cruiser** (`live-site-knows-no-preview`, `preview-without-island`): dieselben Grenzen für `.ts`-Module. dependency-cruiser liest keine `.astro`-Dateien, deshalb trägt ESLint die Grenzen für Komponenten und Seiten. Mutationsprobe: ein Import von `components/werkstatt/ws` aus `src/data/` schlägt an.
- **verify:links**: Ein Lauf ab `dist` erreicht die Vorschau nie, weil die Live-Seite sie nicht verlinkt. Deshalb ein zweiter Lauf `linkinator redesign --server-root dist --recurse` (der Ort ist relativ zur `--server-root`; `dist/redesign` findet nichts). Er crawlt nur unter `/redesign/` und meldet tote Vorschau-Links (Mutationsprobe: Links auf noch nicht gebaute Vorschau-Seiten wurden als 404 gemeldet).
- **verify:dist** (`previewLinks` in `scripts/dist.ts`, getestet): Keine Seite außerhalb von `dist/redesign/` verlinkt `/redesign…` oder `https://(www.)larmic.de/redesign…`. Mutationsprobe: ein Link auf `/redesign/` im Markdown eines Videos schlägt an.
- **verify:html**, **verify:bundles**: decken die Vorschau ohne Änderung ab. Deshalb ist der `<title>` wie auf der Live-Seite (ein Zusatz „Vorschau“ sprengt bei langen Blogtiteln 70 Zeichen), und Kopf und Grasblock kommen ohne ids aus.
- **e2e/redesign.spec.ts**: alle Vorschau-Seiten (aus `dist/redesign/**/index.html` gelesen, neue Seiten und Inhalte sind ohne Pflege dabei) mit Status, kein Ersatz-Motiv, `noindex`, Hinweisbalken, erlaubten Linkzielen, Pilz-Tür in Kopf und Fuß, Blog nicht in Navigation, Kopf, Fuß und Startseite, kein Materialname im Text, Mail-Adressen ungetrennt, `mailto` nach dem Laden, ohne JavaScript, Entwurf ohne Seite, Player ohne externe Verbindung, keine Vorschau in der Sitemap, Handybreite 360 und 375 px ohne seitliches Scrollen, axe nach WCAG 2.2 AA hell und dunkel.
- **Unit-Tests**: `src/components/werkstatt/ws.test.ts`; das Avatar-Foto prüft `src/assets/assets.test.ts` wie alle Bilder.

## Motive der Workshops

Jeder Workshop hat ein Motiv (`components/werkstatt/Motif.astro`): Zeitstrahl für Event Storming, Hexagon für DDD und hexagonale Architektur, Context Map für Microservices, Domain Story für DDD für Nicht-Techniker:innen. Ein neuer Workshop ohne eigenes Motiv bekommt eine neutrale Tafel aus Titel und Kurztext und hat so sofort eine Seite. Ein eigenes Motiv kommt als Komponente unter `motifs/` dazu (SVG-Skizzen über `motifs/Sketch.astro`) und wird in `MOTIFS` eingetragen. Die Ersatz-Tafel trägt `data-motif="fallback"`; `e2e/redesign.spec.ts` lässt sie auf keiner Seite zu, ein veröffentlichter Workshop braucht also ein eigenes Motiv. Auf der Karte ist jedes Motiv dekorativ (`aria-hidden`), in der Hero-Tafel trägt es eine Beschreibung.

## Offene Punkte

- **Bald-Karte**: Der Entwurf zeigt den Workshop „DDD für Nicht-Techniker:innen“ als „Bald“-Karte. Entwürfe gibt es in der Vorschau nicht, die Karte entfällt. Soll es eine Bald-Karte für Entwürfe geben?
- **Dunkelmodus** gibt es nur in der Vorschau, nicht auf der Live-Seite.
- **Kommentare**: `Comments.astro` wird wiederverwendet, weil `GISCUS` leer ist und nichts rendert. Sobald giscus eingetragen ist, fehlen in der Vorschau die Stile (Klassen aus `global.css`; der Zwei-Klick-Stil des Entwurfs liegt im Artefakt).
- **Inhalte aus dem Entwurf**, die es im Markdown nicht gibt (Ablauf-Schritte, Zettel im Anfrageblock), stehen in den Vorschau-Seiten; Quelle für Workshop-Inhalte bleibt das Markdown.

## Entfernen

1. Ordner `src/pages/redesign/` und `src/components/werkstatt/` löschen, dazu `src/layouts/RedesignPage.astro`, `src/styles/werkstatt.css`, `src/styles/werkstatt-blog.css`, `src/assets/lars-avatar.webp` (falls die Live-Seite es nicht nutzt) und `e2e/redesign.spec.ts`.
2. In `astro.config.mjs` die Regex `previewPages` streichen, in `package.json` den zweiten `linkinator`-Lauf aus `verify:links`.
3. Die Regeln `live-site-knows-no-preview` und `preview-without-island` aus `.dependency-cruiser.cjs`, die Vorschau-Blöcke aus `eslint.config.js` und die Prüfung `previewLinks` aus `scripts/dist.ts`, `dist.test.ts` und `verify-dist.ts` entfernen.
4. Diese Datei löschen.

## Zur Hauptseite machen

1. Seiten aus `src/pages/redesign/` nach `src/pages/` verschieben (alte Insel-Seiten ersetzen), `preview()` durch die echten Pfade ersetzen bzw. `PREFIX` leeren, Hinweisbalken und `noindex` entfernen.
2. In `RedesignPage.astro` canonical, Open Graph und JSON-LD (`personLd`, ohne mitwachsen-spiele.de in `sameAs`) aus `BaseLayout` übernehmen, dann `BaseLayout`, `IslandPage`, `PlainPage` und die Insel-Engine (`Island.astro`, `src/scripts/`, `lib/voxel/world.ts`, Insel-Teile in `src/data/`) samt Tests, Specs und Bundle-Regeln entfernen.
3. Impressum, Datenschutz und 404 auf das neue Layout umziehen (`werkstatt.css`, Abschnitt 24, hält dafür `.ws-paper`, `.ws-address` und `.ws-404` vor).
4. `previewPages` und den zweiten `linkinator`-Lauf entfernen, die ESLint- und depcruise-Grenzen auf die neuen Schichten umstellen, `e2e/smoke.spec.ts` und `e2e/a11y.spec.ts` mit `e2e/redesign.spec.ts` zusammenführen.
5. `CLAUDE.md` und `docs/design-system.md` neu schreiben: Navigation, Pilz-Tür, Tokens, Dunkelmodus.
