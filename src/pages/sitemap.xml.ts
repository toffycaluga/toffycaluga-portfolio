import type { APIRoute } from 'astro';
import { langs } from '../data/i18n';
import { absolute, alternates, pages } from '../data/seo';

export const GET: APIRoute = () => {
  const urls = pages.flatMap(({ paths }) =>
    langs.map((lang) => `<url><loc>${absolute(paths[lang])}</loc>${alternates(paths).map((a) => `<xhtml:link rel="alternate" hreflang="${a.lang}" href="${a.href}"/>`).join('')}</url>`),
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
