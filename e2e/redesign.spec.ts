// Werkstatt-Vorschau unter /redesign/ (docs/redesign.md): Smoke-Test und Barrierefreiheit aller Vorschau-Seiten.
// Die Vorschau ist noindex, nicht in der Sitemap, und ihre Links bleiben in /redesign/ (Ausnahmen: Hinweisbalken,
// Impressum, Datenschutz, Feed, externe Ziele). Fremde Domains werden nie geladen. Dass die Live-Seite die Vorschau
// nicht verlinkt, prüft npm run verify:dist für jede Seite.
import { readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import { livePath } from '../src/components/werkstatt/ws';

// Jede gebaute Vorschau-Seite (jede index.html unter dist/redesign/): Neue Seiten und Inhalte sind ohne Pflege dabei
const pagesIn = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? pagesIn(join(dir, e.name)) : e.name === 'index.html' ? [dir] : [],
  );
const PATHS = pagesIn(join('dist', 'redesign'))
  .map((dir) => `/${relative('dist', dir).split(sep).join('/')}/`)
  .sort();
const WORKSHOPS = PATHS.filter((p) => /^\/redesign\/workshops\/[^/]+\/$/.test(p));
const NAV_HOME = ['/redesign/', '/redesign/workshops/', '/redesign/videos/'];
// Der Blog wird überarbeitet: erreichbar, aber nicht in der Navigation und außerhalb des Blogs nirgends verlinkt
const isBlog = (path: string) => path.startsWith('/redesign/blog/');
const MATERIAL_NAME = /(?<![\p{L}\p{N}])(Holz|Metall|Kristall|Gras)(?![\p{L}\p{N}])/u;
const LIVE_TARGETS = ['/impressum/', '/datenschutz/', '/blog/rss.xml'];
const MITWACHSEN = 'https://www.mitwachsen-spiele.de/';

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  return errors;
}

/**
 * Erlaubte Linkziele der Vorschau. Unter https://larmic.de/ liegen auch Projektseiten anderer Repos
 * (z. B. /workshop_microservices/vorbereitung/): erlaubt nur, wenn diese Seite (dist/) den Pfad nicht selbst ausliefert.
 */
async function allowed(href: string, bar: string, request: APIRequestContext): Promise<boolean> {
  if (href.startsWith('/redesign/') || href.startsWith('#') || href.startsWith('mailto:')) return true;
  if (href === bar || LIVE_TARGETS.includes(href)) return true;
  if (!href.startsWith('https://')) return false;
  const url = new URL(href);
  if (url.hostname !== 'larmic.de' && url.hostname !== 'www.larmic.de') return true;
  return (await request.get(url.pathname, { maxRedirects: 0 })).status() === 404;
}

async function violations(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  return result.violations.map(
    (v) => `${v.impact}: ${v.id} – ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`,
  );
}

for (const path of PATHS)
  test(`Vorschau: ${path}`, async ({ page, request }) => {
    const errors = watchErrors(page);
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1').first()).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);

    // Hinweisbalken führt zum Gegenstück auf der Live-Seite, und das gibt es
    const bar = page.locator('.ws-preview a');
    await expect(bar).toHaveAttribute('href', livePath(path));
    expect((await request.get(livePath(path))).status()).toBe(200);

    // Navigation: genau ein Bereich markiert, "page" nur, wenn der Link die Seite selbst ist; im Blog keiner
    const current = page.locator('.ws-nav a[aria-current]');
    if (isBlog(path)) {
      await expect(current).toHaveCount(0);
    } else {
      await expect(current).toHaveCount(1);
      await expect(current).toHaveAttribute('aria-current', NAV_HOME.includes(path) ? 'page' : 'true');
      expect(await current.getAttribute('href')).toBe(path.match(/^\/redesign\/([^/]+\/)?/)?.[0]);
    }

    // Blog nicht verlinkt: nie in Kopf und Fuß, im Inhalt nur auf den Blog-Seiten selbst
    const blogLinks = page
      .locator(isBlog(path) ? 'header.ws-top, footer.ws-foot' : 'header.ws-top, main, footer.ws-foot')
      .locator('a[href^="/redesign/blog"]');
    await expect(blogLinks).toHaveCount(0);

    // Links bleiben in der Vorschau
    const hrefs = await page
      .locator('header a[href], main a[href], footer a[href]')
      .evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''));
    const leaks = [];
    for (const h of hrefs) if (!(await allowed(h, livePath(path), request))) leaks.push(h);
    expect(leaks).toEqual([]);

    // Pilz-Tür in Kopf und Fuß: dort die einzigen Ausgänge zum Kinderspiel (Blogtexte dürfen es als Inhalt verlinken),
    // gleiche Regeln wie der Pilz-Block der Insel
    await expect(page.locator('header.ws-top, footer.ws-foot').locator(`a[href="${MITWACHSEN}"]`)).toHaveCount(2);
    for (const exit of [page.locator('header a.ws-door'), page.locator('footer a.ws-exit')]) {
      await expect(exit).toHaveCount(1);
      await expect(exit).toBeVisible();
      await expect(exit).toHaveAttribute('href', MITWACHSEN);
      for (const attr of ['target', 'rel', 'aria-label', 'aria-current']) await expect(exit).not.toHaveAttribute(attr);
      await expect(exit).toHaveAccessibleName(/Mitwachsen – eigene Seite: mitwachsen-spiele\.de$/);
      await expect(exit.locator('[aria-hidden="true"]', { hasText: '↗' })).toHaveCount(1);
      await expect(exit.locator('.ws-sr', { hasText: 'mitwachsen-spiele.de' })).toHaveCount(1);
      await expect(exit.locator('.ws-sr')).toHaveCSS('position', 'absolute');
    }

    // Jeder veröffentlichte Workshop hat ein eigenes Motiv, nicht die neutrale Ersatz-Tafel (Motif.astro)
    await expect(page.locator('[data-motif="fallback"]')).toHaveCount(0);

    // Materialfarben stehen für Themen, ihre Namen sind kein sichtbarer Text
    expect((await page.locator('body').innerText()).match(MATERIAL_NAME)?.[0]).toBeUndefined();

    // Kontakt im Fuß: mailto entsteht nach dem Laden
    await expect(page.locator('footer a[href="mailto:mail@larmic.de"]')).toBeAttached();
    expect(errors).toEqual([]);
  });

for (const path of WORKSHOPS)
  test(`Vorschau: Anfrage-Button auf ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('a[href^="mailto:l.michaelis@neusta.de?subject=Workshop%3A"]').first()).toBeAttached();
    await expect(page.locator('#anfrage')).toHaveCount(1);
  });

test.describe('Vorschau ohne JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('Inhalte lesbar, Anfrage führt zum Anfrageblock', async ({ page }) => {
    await page.goto('/redesign/workshops/event_storming/');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('a[href="#anfrage"]', { hasText: 'Workshop anfragen' }).first()).toBeVisible();
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
    await expect(page.locator('footer')).toContainText('mail[at]larmic.de');
  });
});

// Ganze Karte klickbar (stretched link), aber je Karte nur ein fokussierbarer Link
test('Vorschau: Klick aufs Motiv einer Workshop-Karte führt zur Detailseite', async ({ page }) => {
  await page.goto('/redesign/workshops/');
  const cards = page.locator('.ws-cards > .ws-card');
  expect(await cards.count()).toBeGreaterThan(0);
  for (const card of await cards.all()) {
    const links = card.locator('a[href], button, [tabindex]:not([tabindex="-1"])');
    await expect(links).toHaveCount(1);
    await expect(links.first()).toHaveAttribute('href', /^\/redesign\/workshops\/[^/]+\/$/);
  }
  const href = await cards.first().locator('a').getAttribute('href');
  // Echter Mausklick in die Mitte des Motivs: Dort liegt das ::after des Links (locator.click() sähe den Link „davor“)
  const box = await cards.first().locator('.ws-card__art').boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await expect(page).toHaveURL(href!);
  await expect(page.locator('h1')).toBeVisible();
});

test('Vorschau: Entwurf eines Workshops hat keine Seite', async ({ page }) => {
  const res = await page.goto('/redesign/workshops/ddd_for_non_devs/');
  expect(res?.status()).toBe(404);
});

test('Vorschau: Video-Player lädt nichts ohne Klick', async ({ page }) => {
  await page.goto('/redesign/videos/testcontainers/');
  await expect(page.locator('.ws-player[data-yt] button')).toBeVisible();
  await expect(page.locator('main iframe')).toHaveCount(0);
  await expect(page.locator('main a[href="/datenschutz/"]').first()).toBeAttached();
});

test('Vorschau: alle Seiten geprüft, Sitemap kennt sie nicht', async ({ request }) => {
  expect(PATHS.length, 'dist/redesign/ fehlt: erst npm run build').toBeGreaterThan(10);
  expect(await (await request.get('/sitemap-0.xml')).text()).not.toContain('/redesign/');
});

for (const width of [360, 375])
  test.describe(`Vorschau auf dem Handy (${width} px)`, () => {
    test.use({ viewport: { width, height: 740 } });
    for (const path of PATHS)
      test(`Kein seitliches Scrollen: ${path}`, async ({ page }) => {
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow).toBeLessThanOrEqual(0);
      });
  });

// Sichtbare Mail-Adressen (Fuß, Anfrageblock) stehen am Stück in einer Zeile, ohne Trennstrich
for (const width of [360, 375, 768, 1280])
  test.describe(`Mail-Adressen ungetrennt (${width} px)`, () => {
    test.use({ viewport: { width, height: 800 } });
    for (const path of ['/redesign/', ...WORKSHOPS, '/redesign/workshops/'])
      test(path, async ({ page }) => {
        await page.goto(path);
        const addrs = page.locator('a[href^="mailto:"] .ws-mail-addr');
        expect(await addrs.count()).toBeGreaterThan(0);
        const lines = await addrs.evaluateAll((els) =>
          els.map((el) => ({
            text: el.textContent ?? '',
            lines: new Set([...el.getClientRects()].map((r) => Math.round(r.top))).size,
            hyphens: getComputedStyle(el).hyphens,
          })),
        );
        for (const l of lines) {
          expect(l.text).toMatch(/^[^\s]+@[^\s]+$/);
          expect(l, l.text).toMatchObject({ lines: 1 });
          expect(l.hyphens, l.text).not.toBe('auto');
        }
      });
  });

for (const colorScheme of ['light', 'dark'] as const)
  test.describe(`Barrierefrei (${colorScheme})`, () => {
    test.use({ colorScheme, contextOptions: { reducedMotion: 'reduce' } });
    for (const path of PATHS)
      test(`${path}`, async ({ page }) => {
        await page.goto(path);
        expect(await violations(page)).toEqual([]);
      });
  });
