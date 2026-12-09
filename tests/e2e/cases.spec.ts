import { expect, test } from '@playwright/test';

const sections = {
  es: ['Problema', 'Solución', 'De qué me encargué', 'Arquitectura', 'Desafíos y decisiones', 'Seguridad', 'Qué se prueba', 'Resultados verificables', 'Límites y estado actual'],
  en: ['Problem', 'Solution', 'What I was responsible for', 'Architecture', 'Challenges and decisions', 'Security', 'What is tested', 'Verifiable results', 'Limits and current status'],
};

for (const [path, lang] of [['/es/trabajo', 'es'], ['/en/work', 'en']] as const) {
  for (const slug of ['circusclick', 'popclick', 'lirkus']) {
    test(`${path}/${slug}/: todos los apartados e imágenes`, async ({ page }) => {
      await page.goto(`${path}/${slug}/`);
      for (const name of sections[lang]) await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
      await expect(page.locator('.top dl')).toContainText('TypeScript');
      for (const image of await page.locator('main img:visible').all()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
      }
    });
  }
}

test('el diagrama resalta cada recorrido con el teclado', async ({ page }) => {
  await page.goto('/es/trabajo/popclick/');
  const diagram = page.locator('.diagram');
  const active = () => diagram.locator('li').evaluateAll((items) => items.filter((i) => getComputedStyle(i).backgroundColor === 'rgb(18, 22, 27)').map((i) => i.querySelector('b')!.textContent));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await active()).toEqual([]);
  await diagram.getByRole('radio', { name: 'Todo el sistema' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(diagram.getByText('comprueba el permiso firmado')).toBeVisible();
  await expect.poll(active).toEqual(['Pantalla de venta', 'Impresora térmica', 'Permiso de venta firmado', 'Ventas, stock y caja locales', 'Cola numerada', 'Comprobante']);
  await page.keyboard.press('ArrowRight');
  await expect.poll(active).toEqual(['Cola numerada', 'Recepción de ventas', 'Inventario']);
  await expect(diagram.getByText('comprueba el permiso firmado')).toBeHidden();
});

test('se pasa de un caso a los otros dos', async ({ page }) => {
  await page.goto('/en/work/lirkus/');
  const nav = page.getByRole('navigation', { name: 'Other case studies' });
  await expect(nav.getByRole('link')).toHaveCount(2);
  await nav.getByRole('link', { name: /PopClick/ }).click();
  await expect(page).toHaveURL('/en/work/popclick/');
  await expect(page.locator('[data-offline-demo]')).toBeVisible();
});

test('los CV públicos se descargan como PDF', async ({ page }) => {
  for (const [path, name, file] of [['/es/', 'Descargar CV', 'Abraham_Lillo_CV_ES.pdf'], ['/en/', 'Download CV', 'Abraham_Lillo_CV_EN.pdf'], ['/es/', 'CV en inglés', 'Abraham_Lillo_CV_EN.pdf'], ['/en/', 'CV in Spanish', 'Abraham_Lillo_CV_ES.pdf']] as const) {
    await page.goto(path);
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name, exact: true }).click()]);
    expect(download.suggestedFilename()).toBe(file);
    const response = await page.request.get(`/cv/${file}`);
    expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-');
  }
});

test('el formulario explica cada error y no pierde el texto ni el foco', async ({ page }) => {
  let reply = { status: 429, json: { ok: false, error: 'too_many' } as object };
  let calls = 0;
  let release = () => {};
  await page.route('**/api/contact', async (route) => {
    calls++;
    await new Promise<void>((done) => { release = done; });
    await route.fulfill(reply);
  });
  await page.goto('/en/');
  const form = page.locator('#contact form');
  await form.getByLabel('Name').fill('Ana');
  await form.getByLabel('Email').fill('ana@example.com');
  await form.getByLabel('Message').fill('One\n\nTwo');
  const button = form.getByRole('button');
  const status = form.getByRole('status');
  for (const [status_, error, text] of [[429, 'too_many', 'Wait a few minutes'], [400, 'invalid', 'Check your email'], [503, 'unavailable', 'abraham.lillol@gmail.com']] as const) {
    reply = { status: status_, json: { ok: false, error } };
    const before = calls;
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(status).toHaveText('Sending…');
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await page.keyboard.press('Enter'); // un segundo envío no hace nada
    await expect.poll(() => calls).toBe(before + 1);
    release();
    await expect(status).toContainText(text);
    expect(calls).toBe(before + 1);
    await expect(button).toBeFocused();
    await expect(form.getByLabel('Message')).toHaveValue('One\n\nTwo');
  }
});
