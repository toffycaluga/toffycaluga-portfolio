import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { test } from '@playwright/test';
import { getContent } from '../src/data/content';
import { langs, type Lang } from '../src/data/i18n';
import { ogPath, pages, type OgImage } from '../src/data/seo';

const base64 = (path: string) => readFileSync(path).toString('base64');
const font = (name: string) => `data:font/woff2;base64,${base64(`node_modules/@fontsource-variable/${name}/files/${name}-latin-wght-normal.woff2`)}`;
const shot = (id: string) => `data:image/webp;base64,${base64(`src/assets/shots/${id}.webp`)}`;
const css = `
  @font-face { font-family: D; src: url(${font('funnel-display')}); font-weight: 300 800; }
  @font-face { font-family: T; src: url(${font('funnel-sans')}); font-weight: 300 800; }
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; overflow: hidden; position: relative; background: #12161b; color: #eef2f5; font: 500 27px/1.35 T; }
  .t { position: absolute; left: 56px; top: 52px; bottom: 48px; width: 560px; display: flex; flex-direction: column; }
  h1 { font: 500 70px/1 D; letter-spacing: -.04em; text-wrap: balance; }
  p { margin-top: 24px; color: #b1bdc8; }
  .n { margin-top: auto; font: 600 30px/1.2 D; color: #eef2f5; }
  .r { color: #b5d3f2; font-size: 24px; }
  img { position: absolute; display: block; }
`;
const art: Record<OgImage, (lang: Lang) => string> = {
  home: () => `<img src="${shot('circusclick-pos')}" style="left:660px;top:56px;width:760px;height:320px;object-fit:cover;object-position:top"><img src="${shot('lirkus-red')}" style="left:660px;top:392px;width:230px"><img src="${shot('popclick-venta')}" style="left:906px;top:392px;width:560px">`,
  circusclick: () => `<img src="${shot('circusclick-pos')}" style="left:660px;top:56px;height:590px"><img src="${shot('circusclick-acceso')}" style="left:862px;top:150px;width:290px;outline:14px solid #12161b">`,
  popclick: () => `<img src="${shot('popclick-venta')}" style="left:450px;top:56px;height:620px;clip-path:inset(0 0 0 210px)">`,
  // Sin las fotos CC BY: una imagen compartida no puede llevar el crédito al lado.
  lirkus: (lang) => `<img src="${shot('lirkus-inicio')}" style="left:660px;top:56px;height:590px;object-fit:cover;object-position:8% top;width:560px"><img src="${shot(lang === 'en' ? 'lirkus-red.en' : 'lirkus-red')}" style="left:900px;top:190px;width:290px;outline:14px solid #12161b">`,
  toffyboy: (lang) => `<img src="${shot(`toffyboy-${lang}`)}" style="left:730px;top:48px;width:400px;border-radius:26px">`,
};

test('imágenes Open Graph', async ({ page }) => {
  mkdirSync('public/og', { recursive: true });
  await page.setViewportSize({ width: 1200, height: 630 });
  for (const lang of langs) {
    const { profile, products, ui } = getContent(lang);
    for (const { image } of pages) {
      const product = products.find((p) => p.slug === image);
      const title = product?.name ?? (image === 'toffyboy' ? 'ToffyBoy' : profile.headline.replace(/(?<=\.) /g, '<br>').replace('real-world', '<span style="white-space:nowrap">real-world</span>'));
      const text = product?.kind ?? (image === 'toffyboy' ? ui.retroText : '');
      const size = image === 'home' ? 47 : 92;
      const retro = image === 'toffyboy' ? 'body{background:#cbc6be;color:#1c1b19}p,.r{color:#45423c!important}.n{color:#1c1b19!important}' : '';
      await page.setContent(`<style>${css}h1{font-size:${size}px}${retro}</style>${art[image](lang)}<div class="t"><h1>${title}</h1>${text && `<p>${text}</p>`}<div class="n">${profile.name}<div class="r">${profile.role}</div></div></div>`);
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `public${ogPath(lang, image)}`, type: 'jpeg', quality: 86 });
    }
  }
});

test('iconos', async ({ page }) => {
  const icon = async (size: number) => {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<style>@font-face{font-family:D;src:url(${font('funnel-display')});font-weight:300 800}*{margin:0}body{background:#b5d3f2;color:#12161b;display:grid;place-items:center;height:100vh;font:700 ${size * 0.66}px/1 D;letter-spacing:-.07em}span{transform:translate(-2%,-3%)}</style><span>AL</span>`);
    await page.evaluate(() => document.fonts.ready);
    return page.screenshot();
  };
  writeFileSync('public/apple-touch-icon.png', await icon(180));
  writeFileSync('public/icon-192.png', await icon(192));
  // Un .ico puede contener un PNG tal cual: cabecera de 22 bytes y la imagen.
  const png = await icon(32);
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  header.writeUInt8(32, 6);
  header.writeUInt8(32, 7);
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(22, 18);
  writeFileSync('public/favicon.ico', Buffer.concat([header, png]));
});
