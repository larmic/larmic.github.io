// Browser-Test der fertigen Seite (Guard-Gate nach dem Build, docs/specs/navigation.md): jede gebaute Seite aus dist/
// (neue Seiten und Inhalte sind ohne Pflege dabei) mit Status, Kopfdaten, Navigation, Pilz-Tür, Blog-Regel, Mail-Links,
// Handybreite und Barrierefreiheit hell und dunkel; dazu alte Adressen, Sitemap, Feed und Vorschaubild.
// Fremde Domains werden nie geladen: Geprüft werden nur Links und Weiterleitungsseiten.
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** Jede index.html unter dist/ als Pfad, getrennt in Seiten und Weiterleitungen (Meta-Refresh) */
const pagesIn = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? pagesIn(join(dir, e.name)) : e.name === 'index.html' ? [dir] : [],
  );
const ALL = pagesIn('dist')
  .map((dir) => `/${relative('dist', dir).split(sep).join('/')}/`.replace(/^\/\/$/, '/'))
  .sort();
const isRedirect = (path: string) =>
  /http-equiv="refresh"/i.test(readFileSync(join('dist', path, 'index.html'), 'utf8'));
const PAGES = ALL.filter((p) => !isRedirect(p));
const REDESIGN = ALL.filter((p) => p.startsWith('/redesign/'));
const NOT_FOUND = '/gibt-es-nicht/';
const WORKSHOPS = PAGES.filter((p) => /^\/workshops\/[^/]+\/$/.test(p));

const NAV = ['/', '/workshops/', '/videos/'];
/** Bereich einer Seite in der Navigation; Blog, Impressum und Datenschutz haben keinen */
const sectionOf = (path: string) => NAV.find((n) => n !== '/' && path.startsWith(n)) ?? (path === '/' ? '/' : null);
const isBlog = (path: string) => path.startsWith('/blog/');
const MATERIAL_NAME = /(?<![\p{L}\p{N}])(Holz|Metall|Kristall|Gras)(?![\p{L}\p{N}])/u;
const MITWACHSEN = 'https://www.mitwachsen-spiele.de/';

/** Fehler der Seite; `own` ist die Adresse der Seite selbst, deren Status (404) der Browser auch als Fehler meldet */
function watchErrors(page: Page, own?: string) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error' && !(own && m.location().url.endsWith(own))) errors.push(`console: ${m.text()}`);
  });
  return errors;
}

async function violations(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  return result.violations.map(
    (v) => `${v.impact}: ${v.id} – ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`,
  );
}

/** Strukturierte Daten der Seite (JSON-LD) */
const jsonLd = async (page: Page) =>
  (await page.locator('script[type="application/ld+json"]').allTextContents()).map(
    (t) => JSON.parse(t) as Record<string, unknown>,
  );

test('alle Seiten gefunden, die Vorschau gibt es nur noch als Weiterleitungen', () => {
  expect(PAGES.length, 'dist/ fehlt: erst npm run build').toBeGreaterThan(12);
  for (const p of ['/', '/workshops/', '/videos/', '/blog/', '/impressum/', '/datenschutz/'])
    expect(PAGES).toContain(p);
  expect(PAGES.filter((p) => p.startsWith('/redesign/'))).toEqual([]);
  expect(REDESIGN.length).toBeGreaterThan(10);
});

for (const path of PAGES)
  test(`Seite ${path}`, async ({ page }) => {
    const errors = watchErrors(page);
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toBeVisible();

    // Kopfdaten: canonical, Open Graph, Vorschaubild, indexierbar
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://larmic.de${path}`);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', `https://larmic.de${path}`);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://larmic.de/og.png');
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');

    // Hinweiszeile im Kopf jeder Seite: private Homepage, Workshops über neusta; reiner Text ohne Links oder Knöpfe
    const note = page.locator('header.ws-top .ws-privat');
    await expect(note).toHaveCount(1);
    await expect(note).toBeVisible();
    await expect(note).toContainText('Meine private Homepage');
    await expect(note).toContainText('neusta');
    await expect(note.locator('a, button')).toHaveCount(0);
    // Skip-Link bleibt erstes Fokusziel
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toHaveClass(/ws-skip/);

    // Navigation: höchstens ein Bereich markiert, "page" nur, wenn der Link die Seite selbst ist
    const current = page.locator('.ws-nav a[aria-current]');
    const section = sectionOf(path);
    if (section === null) await expect(current).toHaveCount(0);
    else {
      await expect(current).toHaveCount(1);
      await expect(current).toHaveAttribute('href', section);
      await expect(current).toHaveAttribute('aria-current', path === section ? 'page' : 'true');
    }
    await expect(page.locator('.ws-nav a')).toHaveText(['Start', 'Workshops', 'Videos']);
    // Brotkrumen: der letzte Eintrag ist die Seite selbst, ohne Link
    const crumbs = page.locator('.ws-crumbs li');
    if ((await crumbs.count()) > 0) {
      await expect(crumbs.last().locator('a')).toHaveCount(0);
      await expect(crumbs.last().locator('[aria-current="page"]')).toHaveCount(1);
      await expect(crumbs.first().locator('a')).toHaveAttribute('href', '/');
    }

    // Blog nicht verlinkt: nie in Kopf und Fuß, im Inhalt nur auf den Blog-Seiten selbst
    const blogLinks = page
      .locator(isBlog(path) ? 'header.ws-top, footer.ws-foot' : 'header.ws-top, main, footer.ws-foot')
      .locator('a[href^="/blog"], a[href^="https://larmic.de/blog"]');
    await expect(blogLinks).toHaveCount(0);

    // Pilz-Tür in Kopf und Fuß: dort die einzigen Ausgänge zum Kinderspiel (Blogtexte dürfen es als Inhalt verlinken)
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
    // Kontakt im Fuß: mailto entsteht nach dem Laden; Impressum und Datenschutz verlinkt
    await expect(page.locator('footer a[href="mailto:mail@larmic.de"]')).toBeAttached();
    for (const legal of ['/impressum/', '/datenschutz/'])
      await expect(page.locator(`footer a[href="${legal}"]`)).toBeAttached();
    expect(errors).toEqual([]);
  });

test('404: eigene Seite im Werkstatt-Design, nicht indexiert, ohne Fehler', async ({ page }) => {
  const errors = watchErrors(page, NOT_FOUND);
  const res = await page.goto(NOT_FOUND);
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Dieser Zettel ist von der Wand gefallen');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('.ws-nav a[aria-current]')).toHaveCount(0);
  await expect(page.locator('header a.ws-door')).toHaveAttribute('href', MITWACHSEN);
  expect(errors).toEqual([]);
});

test('Strukturierte Daten: Person auf der Startseite, Course je Workshop, BlogPosting je Post', async ({ page }) => {
  await page.goto('/');
  const [person] = await jsonLd(page);
  expect(person).toMatchObject({ '@type': 'Person', name: 'Lars Michaelis' });
  expect(person!.sameAs).toContain('https://github.com/larmic');
  expect(JSON.stringify(person)).not.toContain('mitwachsen-spiele');
  for (const path of WORKSHOPS) {
    await page.goto(path);
    expect(await jsonLd(page)).toEqual([
      expect.objectContaining({ '@type': 'Course', url: `https://larmic.de${path}` }),
    ]);
  }
  await page.goto('/blog/erst-die-zaeune/');
  expect(await jsonLd(page)).toEqual([expect.objectContaining({ '@type': 'BlogPosting' })]);
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
});

for (const path of WORKSHOPS)
  test(`Anfrage-Button auf ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('a[href^="mailto:l.michaelis@neusta.de?subject=Workshop%3A"]').first()).toBeAttached();
    await expect(page.locator('#anfrage')).toHaveCount(1);
  });

test.describe('ohne JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('Inhalte lesbar, Anfrage führt zum Anfrageblock, keine Mail-Adresse am Stück', async ({ page }) => {
    await page.goto('/workshops/event_storming/');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('a[href="#anfrage"]', { hasText: 'Workshop anfragen' }).first()).toBeVisible();
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
    await expect(page.locator('footer')).toContainText('mail[at]larmic.de');
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Über mich' })).toBeVisible();
    await page.goto('/impressum/');
    await expect(page.locator('address').first()).toContainText('28307 Bremen');
  });

  test('Blogpost: Text, Dateileiste, Zettel und Inhaltsverzeichnis stehen im HTML', async ({ page }) => {
    await page.goto('/blog/erst-die-zaeune/');
    await expect(page.getByRole('heading', { level: 1, name: 'Erst die Zäune, dann der Spielplatz' })).toBeVisible();
    await expect(page.locator('figure.code figcaption')).toHaveText('.dependency-cruiser.cjs');
    await expect(page.getByRole('note')).toContainText('Das Muster in einem Satz');
    const toc = page.getByRole('navigation', { name: 'Inhalt' }).getByRole('link');
    await expect(toc).toHaveCount(7);
    for (const link of await toc.all()) {
      await expect(link).toBeVisible();
      await expect(page.locator(`[id="${(await link.getAttribute('href'))!.slice(1)}"]`)).toBeVisible();
    }
  });
});

// Ganze Karte klickbar (stretched link), aber je Karte nur ein fokussierbarer Link
test('Klick aufs Motiv einer Workshop-Karte führt zur Detailseite', async ({ page }) => {
  await page.goto('/workshops/');
  const cards = page.locator('.ws-cards > .ws-card');
  expect(await cards.count()).toBeGreaterThan(0);
  for (const card of await cards.all()) {
    const links = card.locator('a[href], button, [tabindex]:not([tabindex="-1"])');
    await expect(links).toHaveCount(1);
    await expect(links.first()).toHaveAttribute('href', /^\/workshops\/[^/]+\/$/);
  }
  const href = await cards.first().locator('a').getAttribute('href');
  // Echter Mausklick in die Mitte des Motivs: Dort liegt das ::after des Links (locator.click() sähe den Link „davor“)
  const box = await cards.first().locator('.ws-card__art').boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await expect(page).toHaveURL(href!);
  await expect(page.locator('h1')).toBeVisible();
});

test('Entwurf eines Workshops hat keine Seite und keine alte Adresse', async ({ page }) => {
  expect((await page.goto('/workshops/ddd_for_non_devs/'))?.status()).toBe(404);
  expect((await page.goto('/redesign/workshops/ddd_for_non_devs/'))?.status()).toBe(404);
});

test('Video-Player lädt nichts ohne Klick', async ({ page }) => {
  await page.goto('/videos/testcontainers/');
  await expect(page.locator('.ws-player[data-yt] button')).toBeVisible();
  await expect(page.locator('main iframe')).toHaveCount(0);
  await expect(page.locator('main a[href="/datenschutz/"]').first()).toBeAttached();
});

test('Blog: erreichbar, Feed listet den Post und ist im Kopf der Seite verlinkt', async ({ page, request }) => {
  const res = await request.get('/blog/rss.xml');
  expect(res.status()).toBe(200);
  const xml = await res.text();
  expect(xml).toContain('<item>');
  expect(xml).toContain('<link>https://larmic.de/blog/erst-die-zaeune/</link>');
  await page.goto('/blog/');
  await expect(page.locator('head link[rel="alternate"][type="application/rss+xml"]')).toHaveAttribute(
    'href',
    '/blog/rss.xml',
  );
});

test('Sitemap: alle Seiten samt Blog, keine Weiterleitungen, nichts unter /redesign/', async ({ request }) => {
  const xml = await (await request.get('/sitemap-0.xml')).text();
  const locs = [...xml.matchAll(/<loc>https:\/\/larmic\.de([^<]*)<\/loc>/g)].map((m) => m[1]);
  expect(locs.sort()).toEqual([...PAGES].sort());
  expect(locs).toContain('/blog/erst-die-zaeune/');
  expect(xml).not.toContain('/redesign');
});

test('Vorschaubild: PNG mit 1200 × 630 Pixeln', async ({ request }) => {
  const res = await request.get('/og.png');
  expect(res.status()).toBe(200);
  const png = await res.body();
  expect(png.subarray(1, 4).toString('latin1')).toBe('PNG');
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
});

// Alte Adressen für immer (Lesezeichen, auch auf dem Startbildschirm)
const OLD: [string, string][] = [
  ['/about/', '/'],
  ['/#workshops', '/workshops/'],
  ['/#videos', '/videos/'],
  ['/workshops/#workshop-event_storming', '/workshops/event_storming/'],
  ['/videos/#video-testcontainers', '/videos/testcontainers/'],
  ...REDESIGN.map((p): [string, string] => [p, p.replace(/^\/redesign/, '')]),
];
for (const [from, to] of OLD)
  test(`alte Adresse ${from} führt auf ${to}`, async ({ page, baseURL }) => {
    await page.goto(from);
    await expect(page).toHaveURL(`${baseURL}${to}`);
    await expect(page.locator('h1')).toBeVisible();
  });

// Alte Adressen des Kinderspiels zeigen auf die eigene Seite des Spiels: Geprüft wird die Weiterleitungsseite
// (Meta-Refresh und canonical), ohne ihr auf die fremde Domain zu folgen
const GAME: [string, string][] = [
  ['/spiele/', 'https://www.mitwachsen-spiele.de/'],
  ['/spiele/mitwachsen/', 'https://www.mitwachsen-spiele.de/'],
  ['/spiele/mitwachsen/spielen/', 'https://weltenbummler.mitwachsen-spiele.de/'],
  ['/spiele/threeyear/', 'https://weltenbummler.mitwachsen-spiele.de/'],
];
for (const [from, to] of GAME)
  test(`alte Adresse ${from} leitet direkt auf ${to} weiter`, async ({ request }) => {
    const res = await request.get(from);
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toContain(`<meta http-equiv="refresh" content="0;url=${to}">`);
    expect(html).toContain(`<link rel="canonical" href="${to}">`);
    expect(html).toContain('<meta name="robots" content="noindex">');
  });

test('alte Bild-Adressen der Hugo-Seite liefern ein PNG', async ({ request }) => {
  for (const name of ['event_storming', 'ddd_hex_architecture']) {
    const res = await request.get(`/workshop/${name}.png`);
    expect(res.status(), name).toBe(200);
    expect(res.headers()['content-type']).toBe('image/png');
  }
});

for (const width of [360, 375])
  test.describe(`Handy (${width} px)`, () => {
    test.use({ viewport: { width, height: 740 } });
    for (const path of [...PAGES, NOT_FOUND])
      test(`Kein seitliches Scrollen: ${path}`, async ({ page }) => {
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow).toBeLessThanOrEqual(0);
      });
  });

// Sichtbare Mail-Adressen (Fuß, Anfrageblock, Impressum, Datenschutz) stehen am Stück in einer Zeile, ohne Trennstrich
for (const width of [360, 375, 768, 1280])
  test.describe(`Mail-Adressen ungetrennt (${width} px)`, () => {
    test.use({ viewport: { width, height: 800 } });
    for (const path of ['/', ...WORKSHOPS, '/workshops/', '/impressum/', '/datenschutz/'])
      test(path, async ({ page }) => {
        await page.goto(path);
        const addrs = page.locator('.ws-mail-addr');
        expect(await addrs.count()).toBeGreaterThan(0);
        const lines = await addrs.evaluateAll((els) =>
          els.map((el) => ({
            text: el.textContent ?? '',
            lines: new Set([...el.getClientRects()].map((r) => Math.round(r.top))).size,
            hyphens: getComputedStyle(el).hyphens,
          })),
        );
        for (const l of lines) {
          expect(l.text).toMatch(/^[^\s]+(@|\[at\])[^\s]+$/);
          expect(l, l.text).toMatchObject({ lines: 1 });
          expect(l.hyphens, l.text).not.toBe('auto');
        }
      });
  });

for (const colorScheme of ['light', 'dark'] as const)
  test.describe(`Barrierefrei (${colorScheme})`, () => {
    test.use({ colorScheme, contextOptions: { reducedMotion: 'reduce' } });
    for (const path of [...PAGES, NOT_FOUND])
      test(`${path}`, async ({ page }) => {
        await page.goto(path);
        expect(await violations(page)).toEqual([]);
      });
  });
