import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { productPath, type Lang } from '../../src/data/i18n';

const slugs = ['circusclick', 'popclick', 'lirkus'];
const pages = (['es', 'en'] as Lang[]).flatMap((lang) => [`/${lang}/`, ...slugs.map((s) => productPath(lang, s)), `/${lang}/toffyboy/`].map((path) => ({ lang, path })));

for (const { lang, path } of pages) {
  test(`${path}: idioma, título, ancho y accesibilidad`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('el selector de idioma lleva a la misma página', async ({ page }) => {
  await page.goto('/es/trabajo/popclick/');
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL('/en/work/popclick/');
  await expect(page.locator('link[hreflang="es"]')).toHaveAttribute('href', /\/es\/trabajo\/popclick\/$/);
});

test('todos los enlaces internos responden y sus anclas existen', async ({ page, request }) => {
  const seen = new Set<string>();
  for (const { path } of pages) {
    await page.goto(path);
    const links = await page.locator('a[href^="/"], a[href^="#"]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
    links.forEach((l) => seen.add(l));
  }
  for (const link of seen) {
    const response = await request.get(link);
    expect(response.status(), link).toBe(200);
    const id = new URL(link).hash.slice(1);
    if (id) expect(await response.text(), link).toContain(`id="${id}"`);
  }
});

test('la portada no carga el motor ni los sonidos de ToffyBoy', async ({ page }) => {
  let urls: string[] = [];
  page.on('request', (r) => urls.push(new URL(r.url()).pathname));
  await page.goto('/es/', { waitUntil: 'networkidle' });
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await page.waitForLoadState('networkidle');
  const home = urls;
  urls = [];
  await page.goto('/es/toffyboy/', { waitUntil: 'networkidle' });
  const retro = urls.filter((u) => /\.(js|css|json)$/.test(u));
  expect(retro.length).toBeGreaterThan(1);
  // Solo pueden compartir el módulo del formulario de contacto.
  expect(home.filter((u) => /\.(wav|mp3|json)$/.test(u) || (retro.includes(u) && !/contact/.test(u)))).toEqual([]);
});

test('el rol, el CV y el modo retro se ven sin desplazarse', async ({ page }) => {
  await page.goto('/es/');
  await expect(page.getByText('Full Stack Software Engineer · Backend')).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('link', { name: 'Descargar CV' })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('link', { name: 'Modo retro' })).toBeInViewport({ ratio: 1 });
});

test('ToffyBoy recibe los mismos productos que la web', async ({ page, request }) => {
  const data = await (await request.get('/toffyboy/en.json')).json();
  await page.goto('/en/');
  for (const p of data.projects) await expect(page.getByRole('heading', { name: p.name, exact: true })).toBeVisible();
});

test('el recorrido de CircusClick se maneja con el teclado', async ({ page }) => {
  await page.goto('/es/');
  const tour = page.getByRole('group', { name: 'El recorrido de una entrada' });
  await expect(tour.getByText('reserva los lugares')).toBeVisible();
  await tour.getByRole('radio', { name: /^Compra/ }).focus();
  for (const text of ['confirmación es idempotente', 'genera la boleta electrónica', 'la marca como usada']) {
    await page.keyboard.press('ArrowRight');
    await expect(tour.getByText(text)).toBeVisible();
    await expect(tour.locator('.panel:visible')).toHaveCount(1);
    await expect(tour.locator('.panel:visible img')).toBeVisible();
  }
});

test('la demostración offline guarda, espera y sincroniza', async ({ page }) => {
  await page.goto('/en/');
  const demo = page.locator('[data-offline-demo]');
  await demo.getByRole('button', { name: 'Cut the connection' }).click();
  await demo.getByRole('button', { name: 'Record a sale' }).click();
  await expect(demo.getByRole('status')).toHaveText('Offline, 1 to sync');
  await expect(demo.getByText('Sale 102, pending')).toBeVisible();
  await expect(demo.getByText('Sale 102, reconciled')).toHaveCount(0);
  expect((await new AxeBuilder({ page }).include('[data-offline-demo]').analyze()).violations).toEqual([]);
  await demo.getByRole('button', { name: 'Restore the connection' }).click();
  await expect(demo.getByText('Sale 102, reconciled')).toBeVisible();
});

test('el formulario envía, confirma y avisa si falla', async ({ page }) => {
  let body: unknown;
  let ok = false;
  await page.route('**/api/contact', async (route) => {
    body = route.request().postDataJSON();
    await route.fulfill({ status: ok ? 200 : 502, json: { ok } });
  });
  await page.goto('/es/');
  const form = page.locator('#contact form');
  await form.getByLabel('Nombre').fill('Ana');
  await form.getByLabel('Correo').fill('ana@example.com');
  await form.getByLabel('Mensaje').fill('Hola');
  await form.getByRole('button').click();
  await expect(form.getByRole('status')).toContainText('No se pudo enviar');
  await expect(form.getByLabel('Mensaje')).toHaveValue('Hola');
  ok = true;
  await form.getByRole('button').click();
  await expect(form.getByRole('status')).toContainText('Mensaje enviado');
  expect(body).toEqual({ name: 'Ana', email: 'ana@example.com', message: 'Hola', website: '' });
});

test('las entradas al desplazarse funcionan y terminan en su sitio', async ({ page }) => {
  await page.goto('/es/');
  test.skip(!(await page.evaluate(() => CSS.supports('animation-timeline: view()'))), 'este motor muestra el contenido sin animación');
  for (const selector of ['.method .rise', '.timeline .track span']) {
    const item = page.locator(selector).first();
    const at = (fromTop: number) => item.evaluate(async (el, y) => {
      scrollTo({ top: 0, behavior: 'instant' });
      let top = 0;
      for (let n: HTMLElement | null = el as HTMLElement; n; n = n.offsetParent as HTMLElement | null) top += n.offsetTop;
      scrollTo({ top: top - innerHeight * y, behavior: 'instant' });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return getComputedStyle(el).transform;
    }, fromTop);
    expect(await at(0.99), selector).not.toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
    expect(await at(0.4), selector).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
  }
});

test('con movimiento reducido no hay animaciones', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/es/');
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('se puede recorrer la cabecera con el tabulador', async ({ page }) => {
  await page.goto('/es/');
  for (const name of ['Saltar al contenido', 'Abraham Lillo', 'Productos', 'Experiencia', 'Sobre mí', 'Contacto', 'EN, English', 'Modo retro']) {
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toHaveAccessibleName(name);
    await expect(page.locator(':focus')).toBeInViewport();
  }
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('el contenido se lee completo', async ({ page }) => {
    await page.goto('/es/');
    for (const id of ['products', 'experience', 'skills', 'retro', 'lab', 'about', 'contact']) await expect(page.locator(`#${id}`)).toBeVisible();
    await page.getByRole('radio', { name: /^Acceso/ }).check();
    await expect(page.getByText('la marca como usada')).toBeVisible();
  });
});
