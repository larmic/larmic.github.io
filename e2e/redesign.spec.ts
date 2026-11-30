// Werkstatt-Vorschau unter /redesign/ (docs/redesign.md): Smoke-Test und Barrierefreiheit aller Vorschau-Seiten.
// Die Vorschau ist noindex, nicht in der Sitemap, von der Live-Seite nicht verlinkt, und ihre Links bleiben in /redesign/
// (Ausnahmen: Hinweisbalken, Impressum, Datenschutz, Feed, externe Ziele). Fremde Domains werden nie geladen.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type APIRequestContext, type Page } from '@playwright/test';

const PATHS = [
  '/redesign/',
  '/redesign/workshops/',
  '/redesign/workshops/event_storming/',
  '/redesign/workshops/ddd_hexagonal_architecture_for_devs/',
  '/redesign/workshops/microservices/',
  '/redesign/videos/',
  '/redesign/videos/testcontainers/',
  '/redesign/blog/',
  '/redesign/blog/erst-die-zaeune/',
  '/redesign/blog/serie/mitwachsen/',
];
const WORKSHOPS = PATHS.filter((p) => /^\/redesign\/workshops\/[^/]+\/$/.test(p));
const NAV_HOME = ['/redesign/', '/redesign/workshops/', '/redesign/videos/', '/redesign/blog/'];
const LIVE_TARGETS = ['/impressum/', '/datenschutz/', '/blog/rss.xml'];
const MITWACHSEN = 'https://www.mitwachsen-spiele.de/';

const livePath = (path: string) => path.replace(/^\/redesign(?=\/|$)/, '') || '/';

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

    // Navigation: genau ein Bereich markiert, "page" nur, wenn der Link die Seite selbst ist
    const current = page.locator('.ws-nav a[aria-current]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveAttribute('aria-current', NAV_HOME.includes(path) ? 'page' : 'true');
    expect(await current.getAttribute('href')).toBe(path.match(/^\/redesign\/([^/]+\/)?/)?.[0]);

    // Links bleiben in der Vorschau
    const hrefs = await page
      .locator('header a[href], main a[href], footer a[href]')
      .evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''));
    const leaks = [];
    for (const h of hrefs) if (!(await allowed(h, livePath(path), request))) leaks.push(h);
    expect(leaks).toEqual([]);

    // Pilz-Tür: einziger Ausgang zum Kinderspiel, gleiche Regeln wie der Pilz-Block der Insel
    const exit = page.locator('a.ws-exit');
    await expect(exit).toHaveCount(1);
    await expect(exit).toHaveAttribute('href', MITWACHSEN);
    for (const attr of ['target', 'rel', 'aria-label', 'aria-current']) await expect(exit).not.toHaveAttribute(attr);
    await expect(exit).toHaveAccessibleName(/Mitwachsen – eigene Seite: mitwachsen-spiele\.de$/);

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

test('Live-Seite verlinkt die Vorschau nicht, Sitemap kennt sie nicht', async ({ page, request }) => {
  for (const path of ['/', '/blog/']) {
    await page.goto(path);
    await expect(page.locator('a[href^="/redesign"]')).toHaveCount(0);
  }
  expect(await (await request.get('/sitemap-0.xml')).text()).not.toContain('/redesign/');
});

test.describe('Vorschau auf dem Handy', () => {
  test.use({ viewport: { width: 375, height: 740 } });
  for (const path of PATHS)
    test(`Kein seitliches Scrollen: ${path}`, async ({ page }) => {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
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
