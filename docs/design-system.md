# Designsystem „Werkstatt“

Die Seite ist ein Whiteboard in einer Werkstatt: feines Raster, Haftnotizen, Skizzen mit dem Filzstift, eine Tafel mit Stiftablage, eine Werkzeugwand. Gold ist die einzige Farbe für Aktionen. Vier Materialfarben ordnen die Themen. Alle Werte stehen als CSS-Variablen in `src/styles/werkstatt.css` (Abschnitt 1 hell, 2 dunkel); alles liegt unter `.ws`, das auf `<body>` sitzt und zugleich Container (`ws`) für die `@container`-Regeln ist.

Vorlage ist der freigegebene Entwurf im Artefakt „larmic.de und Mitwachsen“ (`werkstatt.html`, `werkstatt-system.css`). Seitenspezifisches CSS steht als scoped `<style>` in der Seite oder Komponente, nicht in `werkstatt.css`.

## Grundfarben

| Rolle | Token | Hell | Dunkel | Einsatz |
| --- | --- | --- | --- | --- |
| Whiteboard | `--ws-board` | #f7f8f5 | #141a24 | Seitenfläche; `theme-color` in `SiteLayout.astro` und `html` in Abschnitt 26 müssen dazu passen |
| Raster | `--ws-grid` | 7 % Tinte | 5 % Weiß | 24-px-Raster der Tafel |
| Fläche | `--ws-surface`, `--ws-surface-2` | #ffffff, #f1f3ef | #1c2431, #232d3c | Kopf, Karten, Tafeln, Papier; ruhige Bänder, Inline-Code |
| Linie | `--ws-line` | #d5dae1 | #34404f | 1-px-Linien, gestrichelte Pilz-Tür |
| Tinte | `--ws-ink`, `--ws-muted` | #1d2838, #4b5563 | #e8ecf2, #aab4c3 | Text (15 : 1), Unterzeilen (7 : 1) |
| Filzstift | `--ws-marker`, `--ws-marker-red` | #34506f, #a3221b | #9cc0e6, #ff8a80 | Links, Pfeile, Skizzen, Fokusrahmen; Rot nur für Risiken in Skizzen |
| Textmarker | `--ws-hl` | #a9cdef | #34506f | unter LAR und MIC im Namen (kein Gold) |
| Gold | `--ws-gold`, `--ws-gold-hover`, `--ws-gold-edge`, `--ws-on-gold` | #f0a531 … | gleich | einzige Aktionsfarbe: Buttons (`.ws-btn--gold`), Strich unter dem aktiven Navigationspunkt, aktueller Teil einer Serie, Unterstreichung beim Hover |
| Spuren | `--t-eltern`, `--t-technik`, `--t-beide` | #a3221b, #34506f, #5b3f8f | aufgehellt | Spur-Label im Blog, immer mit Symbol und Text |
| Code | `--ws-code-bg`, `--ws-code-bar`, `--ws-code-text` | #1c2130, #2a3142, #e8ecf2 | gleich | Code-Block und Dateileiste (`werkstatt-blog.css`) |

## Materialien und Themen

Gleiches Thema hat überall dieselbe Farbe: Werkzeugkisten, Schwerpunkte, Workshops, Videos, Serien, Themen im Blog. Eine Klasse `.ws-mat-<name>` (aus `matClass()` in `src/components/ws.ts`) setzt nur Variablen: `--mat` (Streifen, Rand), `--mat-bg` (Fläche), `--mat-ink` (Schrift darauf), `--mat-note` (Zettelpapier). Sichtbar ist immer das Thema (`topicOf()`, Text aus `src/data/materials.ts`), nie der Materialname.

| Kürzel | Material | Klasse | Rand hell / dunkel | Thema |
| --- | --- | --- | --- | --- |
| `hw` | Holz | `ws-mat-wood` | #a0703f / #c08a52 | Architektur |
| `ops` | Metall | `ws-mat-metal` | #7d8ea3 / #8fa1b8 | DevOps und Infrastruktur |
| `ki` | Kristall | `ws-mat-crystal` | #8a63d2 / #b48cf0 | KI und Event Storming |
| `gr` | Gras | `ws-mat-grass` | #3f7f27 / #6cc46f | Testing |

Die Play-Farbe der Video-Karten steht je Material in `MATERIALS` (`src/data/materials.ts`).

## Typografie

Nunito für alles, lokal über `@fontsource` (nur lateinische Zeichen, Gewichte 400, 600, 700, 800), keine Pixelschrift. Überschriften 800, `h1` fließend 32–52 px, `h2` 24–30 px mit Filzstift-Strich darunter (`.ws-scribble`, in `.ws-prose` automatisch), Fließtext 18 px (in `.ws-prose` 19 px ab 720 px), Zeilenlänge höchstens `--ws-measure` (38 em). Keine automatische Silbentrennung außer in schmalem Fließtext (`.ws-prose` unter 560 px, nur Wörter ab 10 Zeichen). Mail-Adressen brechen nie mitten im Wort (`.ws-mail-addr`).

## Bausteine

- **Buttons** (`.ws-btn`): Gold für die Hauptaktion einer Stelle, `--line` (Kontur) für alles andere. Mindestens 44 px hoch.
- **Zettel** (`Note.astro`, `.ws-note`): Haftnotiz mit dunkler Tinte, auch im Dunkelmodus helles Papier. Arten wie im Event Storming: Ereignis (orange, Standard), Befehl (blau), Akteur (gelb), Regel (lila), Risiko (rot), neutrales Papier; oder ein Material. Regel aus dem Entwurf: Fakten nie auf schiefe Zettel, Neigung (`tilt`) nur für Deko und Teaser. Ein Zettel ist keine Aktion, auch als Link bleibt er Papier.
- **Tafel** (`.ws-board`): weiße Fläche mit Stiftablage darunter, Rahmen für Skizzen und Motive.
- **Papier** (`.ws-paper`): Blatt mit Klebeband für Impressum und Datenschutz (`PaperPage.astro`).
- **Werkzeugwand** (`.ws-kits`): drei Kisten der Startseite, Lochwand auf der Fläche des Materials.
- **Faktenleiste** (`WorkshopFacts.astro`): Eckdaten gerade, nie auf Zetteln.
- **Ich** (`Me.astro`): Lars als rundes Foto (`src/assets/lars-avatar.webp`, 1×/2×/3×) mit Sprechblase aus `BUBBLES`; klein im Fuß.
- **Grasblock-Signet** (`GrassCube.astro`): der gleiche Würfel wie Favicon und App-Icons (`src/lib/voxel/`). Pixel gibt es sonst nur im Play-Symbol (`PLAY_PATH`).
- **Hinweiszeile** (`.ws-privat`, erstes Element im Kopf jeder Seite): „Meine private Homepage · Workshops biete ich als neusta-Mitarbeiter an“, Text aus `PRIVATE_NOTE` (`src/data/site.ts`). Bewusst ruhig: `--ws-surface-2`, 14 px in `--ws-muted`, Kern fett in Tinte, kein Gold, kein Link, nicht schließbar, damit sie nicht wie ein Cookie-Banner wirkt. Ab 600 px eine Zeile, darunter zwei.
- **Pilz-Tür** (`.ws-door` im Kopf, `.ws-exit` im Fuß): gestrichelter Rahmen, Fliegenpilz, „Mitwachsen ↗“. Regeln in `docs/specs/navigation.md`.
- **404**: ein roter Zettel, der von der Wand gefallen ist.

## Motive der Workshops

Jeder Workshop hat ein Motiv (`components/Motif.astro`): Zeitstrahl aus Zetteln für Event Storming, Hexagon mit Zettelstapel für DDD und hexagonale Architektur, Context Map einer Reisebuchung für Microservices, Domain Story für DDD für Nicht-Techniker:innen. Skizzen sind SVG mit Filzstift-Klassen (`werkstatt.css`, 12.) über `motifs/Sketch.astro`; Zettel- und Materialfarben kommen aus Variablen und passen so hell und dunkel. Auf der Karte ist ein Motiv dekorativ (`aria-hidden`), in der Hero-Tafel trägt es eine Beschreibung (`role="img"`, `aria-label`) und eine Bildunterschrift.

Ein neuer Workshop ohne eigenes Motiv bekommt die neutrale Ersatz-Tafel aus Titel und Kurztext (`data-motif="fallback"`) und hat so sofort eine Seite; veröffentlicht werden darf er so nicht (`e2e/site.spec.ts`). Ein eigenes Motiv kommt als Komponente unter `motifs/` dazu und wird in `MOTIFS` eingetragen.

## Dunkelmodus

Folgt `prefers-color-scheme`, ohne Schalter und ohne Speicher. Abschnitt 2 von `werkstatt.css` überschreibt die Tokens; Zettel bleiben helles Papier mit dunkler Tinte, das Raster wird heller statt dunkler. `color-scheme: dark` sorgt für passende Formularelemente und Scrollbalken. Jede Seite wird hell und dunkel mit axe nach WCAG 2.2 AA geprüft.

## Bewegung

Wenig und kurz: Hover und Tippen holen Fotos nach vorn, Buttons geben beim Drücken nach. Alles hinter `prefers-reduced-motion: no-preference`; nichts bewegt sich von selbst.

## Vorschaubild

`/og.png` (1200 × 630) entsteht beim Build (`src/pages/og.png.ts`): Whiteboard mit Raster und Stiftablage, Grasblock und „larmic.de“, der Name mit Textmarker unter LAR und MIC, die Rolle, das runde Foto und vier Zettel in den Themenfarben. Gesetzt in Nunito; sharp liest nur TTF, `src/lib/font/woff.ts` packt die WOFF-Datei von `@fontsource` dafür um.
