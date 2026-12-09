import { getContent } from './content';
import { homePath, langs, productPath, retroPath, type Lang } from './i18n';
import { products } from './products';
import { skills } from './skills';

export const SITE = 'https://toffycaluga-portfolio.cirxoft.app';
export const absolute = (path: string) => new URL(path, SITE).href;

export type OgImage = 'home' | 'toffyboy' | (typeof products)[number]['slug'];
export const ogPath = (lang: Lang, image: OgImage) => `/og/${image}-${lang}.jpg`;

type Paths = Record<Lang, string>;
/** Cada página indexable, con su ruta por idioma. */
export const pages: { paths: Paths; image: OgImage }[] = [
  { paths: { es: homePath('es'), en: homePath('en') }, image: 'home' },
  ...products.map(({ slug }) => ({ paths: { es: productPath('es', slug), en: productPath('en', slug) }, image: slug })),
  { paths: { es: retroPath('es'), en: retroPath('en') }, image: 'toffyboy' },
];

/** `/` elige el idioma del navegador; el resto de páginas usa el inglés para otros idiomas. */
export const alternates = (paths: Paths) => [
  ...langs.map((lang) => ({ lang: lang as string, href: absolute(paths[lang]) })),
  { lang: 'x-default', href: absolute(paths.en === homePath('en') ? '/' : paths.en) },
];

const personId = `${SITE}/#person`;

export function profilePage(lang: Lang) {
  const { profile, ui } = getContent(lang);
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: absolute(homePath(lang)),
    inLanguage: lang,
    name: ui.homeTitle,
    mainEntity: {
      '@type': 'Person',
      '@id': personId,
      name: profile.name,
      alternateName: profile.alias,
      jobTitle: profile.role,
      description: ui.description,
      url: SITE,
      sameAs: [profile.linkedin, profile.github],
      worksFor: { '@type': 'Organization', name: 'Cirxoft SpA', url: 'https://www.cirxoft.com' },
      knowsAbout: ['Software architecture', 'Backend development', 'SaaS', 'Software testing', ...skills.flatMap((g) => g.items.map((s) => s.name))],
      knowsLanguage: ['es', 'pt', 'en', 'it'],
    },
  };
}

export function caseArticle(lang: Lang, slug: (typeof products)[number]['slug']) {
  const { cases, products: localized, profile } = getContent(lang);
  const product = localized.find((p) => p.slug === slug)!;
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: cases[slug].seo.title,
    description: cases[slug].seo.description,
    url: absolute(productPath(lang, slug)),
    image: absolute(ogPath(lang, slug)),
    inLanguage: lang,
    author: { '@type': 'Person', '@id': personId, name: profile.name, url: SITE },
    about: { '@type': 'SoftwareApplication', name: product.name, applicationCategory: 'BusinessApplication', ...(product.url && { url: product.url }) },
    keywords: product.stack.join(', '),
  };
}
