import { expect, test } from '@playwright/test';
import { absolute, alternates, ogPath, pages } from '../../src/data/seo';
import { langs } from '../../src/data/i18n';

// Estas comprobaciones no dependen del ancho de pantalla.
test.beforeEach(({}, info) => test.skip(info.project.name !== 'escritorio'));

for (const { paths, image } of pages) {
  for (const lang of langs) {
    test(`${paths[lang]}: metadatos completos y coherentes`, async ({ page, request }) => {
      await page.goto(paths[lang]);
      const meta = (selector: string, attribute = 'content') => page.locator(selector).getAttribute(attribute);
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', absolute(paths[lang]));
      expect(await page.locator('link[hreflang][rel=alternate]').evaluateAll((l) => l.map((e) => ({ lang: e.getAttribute('hreflang'), href: e.getAttribute('href') })))).toEqual(alternates(paths));
      expect(await meta('meta[property="og:title"]')).toBe(await page.title());
      expect(await meta('meta[property="og:description"]')).toBe(await meta('meta[name=description]'));
      expect(await meta('meta[property="og:url"]')).toBe(absolute(paths[lang]));
      expect(await meta('meta[property="og:image"]')).toBe(absolute(ogPath(lang, image)));
      await expect(page.locator('meta[name=robots]')).toHaveCount(0);
      for (const path of [ogPath(lang, image), ...(await page.locator('link[rel*=icon]').evaluateAll((l) => l.map((e) => e.getAttribute('href')!)))]) {
        const response = await request.get(path);
        expect(response.status(), path).toBe(200);
        expect(response.headers()['content-type'], path).toMatch(/^image\//);
      }
      // Los encabezados no saltan de nivel.
      const levels = await page.locator('h1,h2,h3,h4').evaluateAll((h) => h.map((e) => Number(e.tagName[1])));
      levels.forEach((level, i) => expect(level - (levels[i - 1] ?? 0), `encabezado ${i}`).toBeLessThanOrEqual(1));
      for (const raw of await page.locator('script[type="application/ld+json"]').allTextContents()) {
        const data = JSON.parse(raw);
        expect(data).toMatchObject({ '@context': 'https://schema.org', inLanguage: lang, url: absolute(paths[lang]) });
      }
      await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(image === 'toffyboy' ? 0 : 1);
    });
  }
}

test('sitemap y robots.txt describen las páginas que existen', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  const urls = [...xml.matchAll(/<loc>(.+?)<\/loc>/g)].map((m) => m[1]!);
  expect(urls.sort()).toEqual(pages.flatMap((p) => langs.map((l) => absolute(p.paths[l]))).sort());
  for (const url of urls) expect((await request.get(new URL(url).pathname)).status(), url).toBe(200);
  expect(await (await request.get('/robots.txt')).text()).toContain(`Sitemap: ${absolute('/sitemap.xml')}`);
});

test('la raíz respeta el idioma y una dirección inexistente da 404 sin indexar', async ({ request, page }) => {
  for (const [accept, target] of [['es-ES,es;q=0.9', '/es/'], ['en-GB,en;q=0.9', '/en/'], ['fr', '/en/']] as const) {
    const response = await request.get('/', { headers: { 'accept-language': accept }, maxRedirects: 0 });
    expect([response.status(), response.headers().location]).toEqual([307, target]);
  }
  const response = await page.goto('/no-existe/');
  expect(response!.status()).toBe(404);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
  await page.getByRole('link', { name: 'Back to the portfolio' }).click();
  await expect(page).toHaveURL('/en/');
});

test('cabeceras de seguridad y caché', async ({ request }) => {
  const html = await request.get('/es/');
  const headers = html.headers();
  expect(headers['content-security-policy']).toMatch(/default-src 'none'.*script-src 'self';.*frame-ancestors 'none'/);
  expect(headers['content-security-policy']).not.toMatch(/script-src[^;]*unsafe/);
  expect(headers).toMatchObject({
    'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'strict-origin-when-cross-origin',
    'strict-transport-security': expect.stringMatching(/^max-age=\d{8}/), 'permissions-policy': expect.stringContaining('camera=()'),
  });
  const asset = (await html.text()).match(/\/_astro\/[^"]+\.woff2/)![0];
  expect((await request.get(asset)).headers()['cache-control']).toContain('immutable');
  expect(headers['cache-control']).toContain('must-revalidate');
});

test('la CSP bloquea scripts incrustados y no estorba a la web ni a ToffyBoy', async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).blocked = [];
    document.addEventListener('securitypolicyviolation', (e) => (window as any).blocked.push(`${e.violatedDirective} ${e.blockedURI}`));
  });
  const blocked = () => page.evaluate(() => (window as any).blocked as string[]);
  for (const path of pages.flatMap((p) => Object.values(p.paths))) {
    await page.goto(path, { waitUntil: 'networkidle' });
    expect(await blocked(), path).toEqual([]);
  }
  // Sonido real de la consola, no simulado.
  await page.goto('/es/toffyboy/');
  await expect(page.locator('#mirror')).toContainText('Toffy Dev Quest');
  const [sound] = await Promise.all([page.waitForResponse(/\.(mp3|wav)$/), page.keyboard.press('Enter')]);
  expect(sound.ok()).toBe(true);
  expect(await blocked()).toEqual([]);
  await page.evaluate(() => { const s = document.createElement('script'); s.textContent = 'window.injected = true'; document.body.append(s); });
  expect(await page.evaluate(() => (window as any).injected)).toBeUndefined();
  await expect.poll(blocked).toHaveLength(1);
});

test('presupuesto de rendimiento de la portada', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'usa el protocolo de Chromium');
  const client = await page.context().newCDPSession(page);
  await client.send('Network.enable');
  let bytes = 0;
  client.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; });
  await page.addInitScript(() => {
    (window as any).cls = 0;
    new PerformanceObserver((l) => l.getEntries().forEach((e: any) => { if (!e.hadRecentInput) (window as any).cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto('/es/', { waitUntil: 'networkidle' });
  expect(bytes).toBeLessThan(350_000);
  expect(await page.evaluate(() => (window as any).cls)).toBeLessThan(0.05);
});
