export const langs = ['es', 'en'] as const;
export type Lang = (typeof langs)[number];

/** Texto traducible. El tipo obliga a escribir los dos idiomas. */
export type L = Record<Lang, string>;

export type Localized<T> = T extends L ? string : T extends readonly (infer U)[] ? Localized<U>[] : T extends object ? { [K in keyof T]: Localized<T[K]> } : T;

const isL = (v: object): v is L => Object.keys(v).length === 2 && 'es' in v && 'en' in v;

/** Devuelve una copia de los datos con cada texto en el idioma pedido. */
export function localize<T>(value: T, lang: Lang): Localized<T> {
  if (Array.isArray(value)) return value.map((v) => localize(v, lang)) as Localized<T>;
  if (value && typeof value === 'object') {
    if (isL(value)) return value[lang] as Localized<T>;
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localize(v, lang)])) as Localized<T>;
  }
  return value as Localized<T>;
}

export const workSegment: L = { es: 'trabajo', en: 'work' };
export const homePath = (lang: Lang) => `/${lang}/`;
export const productPath = (lang: Lang, slug: string) => `/${lang}/${workSegment[lang]}/${slug}/`;
export const retroPath = (lang: Lang) => `/${lang}/toffyboy/`;

/** "2026-05" -> "mayo de 2026" / "May 2026" */
export const formatMonth = (month: string, lang: Lang) =>
  new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${month}-01T00:00:00Z`));
