import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// #mirror es la versión en texto de la pantalla: permite comprobar lo que muestra el canvas.
const screen = (page: Page) => page.locator('#mirror');
const start = async (page: Page, lang = 'es') => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/${lang}/toffyboy/`);
  await expect(screen(page)).toContainText('Toffy Dev Quest');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await expect(screen(page)).toContainText(lang === 'es' ? 'Menú. Proyectos' : 'Menu. Projects');
};

for (const [lang, sections, dead] of [
  ['es', ['Proyectos', 'Experiencia', 'Skills', 'ARGOS', 'Sobre mí', 'Contacto', 'Elige tu idioma'], 'Menú'],
  ['en', ['Projects', 'Experience', 'Skills', 'ARGOS', 'About me', 'Contact', 'Choose your language'], 'Menu'],
] as const) {
  test(`${lang}: todas las pantallas abren, muestran datos y vuelven al menú`, async ({ page }) => {
    await start(page, lang);
    for (const [i, title] of sections.entries()) {
      await page.keyboard.press('Enter');
      await expect(screen(page)).toHaveText(new RegExp(`^${title}\\. .+`));
      const list = i < 3;
      if (list) {
        const total = Number((await screen(page).textContent())!.match(/(\d+)$/)![1]);
        for (let n = 0; n < total; n++) {
          await page.keyboard.press('Enter');
          await expect(screen(page)).not.toHaveText(/ 1 (de|of) /);
          await expect(screen(page)).not.toContainText('undefined');
          await page.keyboard.press('Escape');
          await page.keyboard.press('ArrowDown');
        }
        await expect(screen(page)).toContainText(`1 ${lang === 'es' ? 'de' : 'of'} ${total}`); // da la vuelta
      }
      expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id), title).toEqual([]);
      await page.keyboard.press('Escape');
      await expect(screen(page)).toContainText(`${dead}. `);
      await page.keyboard.press('ArrowDown');
    }
    await page.keyboard.press('Enter'); // última opción: salir
    await expect(page).toHaveURL(`/${lang}/`);
  });
}

test('se maneja con los botones de la carcasa y tiene regreso visible', async ({ page, hasTouch }) => {
  await page.goto('/es/toffyboy/');
  await expect(screen(page)).toContainText('Toffy Dev Quest');
  const press = async (name: string) => {
    const button = page.getByRole('button', { name, exact: true });
    await (hasTouch ? button.tap() : button.click());
    await page.waitForTimeout(260); // transición
  };
  await press('START');
  await press('A, elegir');
  await press('Abajo');
  await expect(screen(page)).toHaveText('Experiencia. 2 de 8');
  await press('A, elegir');
  await expect(screen(page)).toContainText('Cirxoft SpA');
  await press('SELECT');
  await expect(screen(page)).toContainText('Menú');
  await page.getByRole('link', { name: 'Volver al portafolio' }).click();
  await expect(page).toHaveURL('/es/');
});

test('en un teléfono bajo, pantalla y botones caben sin desplazarse', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/es/toffyboy/');
  for (const name of ['B, volver', 'Abajo', 'START']) await expect(page.getByRole('button', { name, exact: true })).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#screen')).toBeInViewport({ ratio: 1 });
});

test('un proyecto enlaza con su caso de estudio', async ({ page }) => {
  await start(page);
  for (const key of ['Enter', 'ArrowDown', 'Enter']) await page.keyboard.press(key);
  await expect(page.getByRole('link', { name: 'Ver el caso completo' })).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/es/trabajo/popclick/');
});

test('cambiar el idioma actualiza pantalla, controles y dirección', async ({ page }) => {
  await start(page);
  for (const key of ['ArrowUp', 'ArrowUp', 'Enter', 'ArrowDown', 'Enter']) await page.keyboard.press(key);
  await expect(screen(page)).toContainText('Menu. Projects');
  await expect(page).toHaveURL('/en/toffyboy/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('link', { name: 'Back to the portfolio' })).toHaveAttribute('href', '/en/');
  await expect(page.getByRole('button', { name: 'Up', exact: true })).toBeVisible();
});

test('el sonido espera a la primera acción y el interruptor lo apaga', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { playing: string[] };
    w.playing = [];
    HTMLMediaElement.prototype.play = function () { w.playing.push(this.src); return Promise.resolve(); };
  });
  const played = () => page.evaluate(() => (window as unknown as { playing: string[] }).playing.map((s) => s.split('/').pop()!.split('.')[0]));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/es/toffyboy/');
  await expect(screen(page)).toContainText('Toffy Dev Quest');
  expect(await played()).toEqual([]);
  await page.keyboard.press('Enter');
  expect(await played()).toEqual(['enter', 'turn-music']);
  await page.keyboard.press('ArrowDown');
  expect((await played()).at(-1)).toBe('click');
  const before = (await played()).length;
  await page.locator('.switch-audio').click();
  await page.keyboard.press('ArrowDown');
  expect((await played()).length).toBe(before);
});

test('escribir en el formulario no mueve la consola, y Escape sale', async ({ page }) => {
  let body: Record<string, string> = {};
  await page.route('**/api/contact', async (route) => {
    body = route.request().postDataJSON();
    await route.fulfill({ json: { ok: true } });
  });
  await start(page);
  for (const key of ['ArrowUp', 'ArrowUp', 'ArrowUp', 'Enter']) await page.keyboard.press(key);
  await page.getByLabel('Nombre').pressSequentially('Abba');
  await page.getByLabel('Correo').fill('ana@example.com');
  await page.getByLabel('Mensaje').pressSequentially('a b');
  await page.getByRole('button', { name: 'Enviar mensaje' }).click();
  await expect(page.getByRole('status')).toContainText('Mensaje enviado');
  expect(body).toMatchObject({ name: 'Abba', message: 'a b' });
  // El formulario queda dentro de la pantalla.
  const [form, frame] = await Promise.all([page.locator('#contact-form').boundingBox(), page.locator('#screen').boundingBox()]);
  expect(form!.y + form!.height).toBeLessThan(frame!.y + frame!.height);
  await page.getByLabel('Nombre').focus();
  await page.keyboard.press('Escape');
  await expect(page.locator('#contact-form')).toBeHidden();
  await expect(screen(page)).toContainText('Menú');
});

test('si fallan los datos, avisa y permite reintentar', async ({ page }) => {
  let fail = true;
  await page.route('**/toffyboy/es.json', (route) => (fail ? route.abort() : route.continue()));
  await page.goto('/es/toffyboy/');
  await expect(page.locator('#exit')).toBeVisible();
  await page.waitForTimeout(300);
  fail = false;
  await page.keyboard.press('Enter');
  await expect(screen(page)).toContainText('Toffy Dev Quest');
});
