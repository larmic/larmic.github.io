# Spec: Navigation

Wie man sich auf larmic.de bewegt: Kopf mit Navigation, Brotkrumen, die Pilz-Tür zum Kinderspiel, der Blog abseits der Navigation und alte Adressen, die für immer funktionieren. Umgesetzt in [`SiteHeader.astro`](../../src/components/SiteHeader.astro), [`SiteFooter.astro`](../../src/components/SiteFooter.astro) und [`SiteLayout.astro`](../../src/layouts/SiteLayout.astro); geprüft von [`e2e/site.spec.ts`](../../e2e/site.spec.ts) für jede gebaute Seite und von `npm run verify` ([`scripts/verify-dist.ts`](../../scripts/verify-dist.ts), Logik in [`scripts/dist.ts`](../../scripts/dist.ts)).

## Regeln

| Nr. | Regel | Geprüft durch |
| --- | --- | --- |
| N1 | Der Kopf jeder Seite nennt genau Start, Workshops, Videos, in dieser Reihenfolge. | „Seite …“ |
| N2 | Höchstens ein Punkt ist markiert: der Bereich der Seite (`section` im Layout). `aria-current="page"`, wenn der Link die Seite selbst ist, sonst `"true"`. Blog, Impressum, Datenschutz und 404 markieren keinen Punkt. | „Seite …“, „404 …“ |
| N3 | Der Blog steht nicht in der Navigation. Kopf und Fuß verlinken ihn nie, Start, Workshops, Videos, Impressum und Datenschutz auch nicht im Inhalt. Nur Blog-Seiten verlinken Blog-Seiten. | „Seite …“ |
| N4 | Der Blog ist trotzdem voll da: `/blog/`, jeder veröffentlichte Post und jede Serie haben eine Seite, stehen in der Sitemap, der Feed `/blog/rss.xml` listet die Posts und ist im Kopf der Blog-Seiten verlinkt. | „Sitemap …“, „Blog: erreichbar …“; `verify:links` crawlt ab `/` und ab `/blog/` |
| N5 | Die Pilz-Tür steht in Kopf (`a.ws-door`) und Fuß (`a.ws-exit`), dort die einzigen Links zum Kinderspiel. Normaler Link im selben Tab auf `https://www.mitwachsen-spiele.de/`: kein `target`, kein `rel`, kein `aria-label`, nie `aria-current`; ↗ mit `aria-hidden`, Domain als `sr-only`-Text; zugänglicher Name endet auf „Mitwachsen – eigene Seite: mitwachsen-spiele.de“. | „Seite …“ |
| N6 | Brotkrumen auf Unterseiten (`Crumbs.astro`): Links auf die Ebenen darüber, der letzte Eintrag ist die Seite selbst (`aria-current="page"`, kein Link). | axe, „Seite …“ |
| N7 | Jede Seite hat genau eine `h1`, ein `canonical` auf sich selbst, Open Graph mit `/og.png` (1200 × 630) und ist indexierbar; die 404 hat `noindex` und kein `canonical`. | „Seite …“, „404 …“, „Vorschaubild …“ |
| N8 | Ohne JavaScript bleibt alles lesbar und jeder Link ein Link; Mail-Links führen dann zum Anfrageblock bzw. zeigen „mail[at]larmic.de“. | „ohne JavaScript“ |
| N9 | Kein Punkt der Navigation und keine Seite verlinkt `/redesign/`. | `verify:dist` (`redesignLinks`) |

## Alte Adressen

| Nr. | Alte Adresse | Ziel | Umsetzung | Geprüft durch |
| --- | --- | --- | --- | --- |
| A1 | `/#workshops`, `/#videos` | `/workshops/`, `/videos/` | Inline-Skript im Kopf der Startseite | „alte Adresse …“ |
| A2 | `/workshops/#workshop-<id>`, `/videos/#video-<id>` | Seite des Workshops bzw. Videos | Inline-Skript im Kopf der Übersicht | „alte Adresse …“ |
| A3 | `/about/`, `/tags/`, `/categories/` | `/` | `redirects` in `astro.config.mjs` | `verify:dist` (`LEGACY`), „alte Adresse …“ |
| A4 | `/spiele/`, `/spiele/mitwachsen/` | https://www.mitwachsen-spiele.de/ | `redirects`, direkt ohne Umweg | `verify:dist` (`REDIRECT_HOSTS`), „alte Adresse … leitet direkt …“ |
| A5 | `/spiele/mitwachsen/spielen/`, `/spiele/threeyear/` | https://weltenbummler.mitwachsen-spiele.de/ | `redirects`, direkt ohne Umweg | wie A4 |
| A6 | `/workshop/<name>.png` (Hugo) | PNG aus dem WebP-Foto | `src/pages/workshop/[name].png.ts` | `verify:dist` (`LEGACY_FILES`), „alte Bild-Adressen …“ |
| A7 | `/redesign/…` (frühere Vorschau) | Gegenstück unter `/` | `src/pages/redesign/[...path].astro`, aus den Ladern erzeugt; nicht in der Sitemap | `verify:dist`: jede Seite unter `/redesign/` leitet auf eine vorhandene Seite, jede Seite von Start, Workshops, Videos und Blog hat dort ihre alte Adresse; „alte Adresse …“ für jede |

Weiterleitungen sind Seiten mit Meta-Refresh, `canonical` aufs Ziel und `noindex`. Entwürfe haben weder eine Seite noch eine alte Adresse („Entwurf eines Workshops …“).
