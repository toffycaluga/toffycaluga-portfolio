import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getContent, referenceName } from '../../src/data/content';
import { cases } from '../../src/data/cases';
import { experience } from '../../src/data/experience';
import { formatMonth, langs, localize } from '../../src/data/i18n';
import { products } from '../../src/data/products';
import { profile } from '../../src/data/profile';
import { getRetroContent } from '../../src/data/retro';
import { ogPath, pages } from '../../src/data/seo';
import { skills } from '../../src/data/skills';
import { tour } from '../../src/data/tour';

// Reglas editoriales propias, fuera del repositorio. Si el archivo no está, se omiten.
const rulesFile = 'docs/interno/reglas.json';
const ownRules: [string, RegExp][] = existsSync(rulesFile) ? Object.entries<string>(JSON.parse(readFileSync(rulesFile, 'utf8'))).map(([name, rule]) => [name, new RegExp(rule, 'i')]) : [];

const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);

describe('localize', () => {
  it('elige el idioma en objetos y listas anidados y conserva el resto', () => {
    const data = { a: { es: 'uno', en: 'one' }, list: [{ es: 'dos', en: 'two' }], n: 3, s: 'igual' };
    expect(localize(data, 'en')).toEqual({ a: 'one', list: ['two'], n: 3, s: 'igual' });
  });
  it('formatea meses sin desfase de zona horaria', () => {
    expect(formatMonth('2026-05', 'es')).toBe('mayo de 2026');
    expect(formatMonth('2026-05', 'en')).toBe('May 2026');
  });
});

describe.each(langs)('contenido en %s', (lang) => {
  const all = strings([getContent(lang), getRetroContent(lang)]);
  it('no tiene textos vacíos', () => {
    expect(all.filter((s) => !s.trim())).toEqual([]);
  });
  it.each<[string, RegExp]>([
    ...ownRules,
    ['teléfono', /\+\d{2}|\b614\b/],
    ['cifras económicas', /\bCLP\b|[$€]\s?\d|\d\s?€|millon|million|\bingresos\b|revenue|turnover/i],
  ])('no publica: %s', (_, pattern) => {
    expect(all.filter((s) => pattern.test(s))).toEqual([]);
  });
});

describe('diagramas', () => {
  it.each(Object.entries(cases))('%s: conexiones y recorridos usan piezas existentes', (_, { diagram }) => {
    const ids = diagram.columns.flatMap((c) => c.nodes.map((n) => n.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of [...diagram.edges.flat(), ...diagram.flows.flatMap((f) => f.nodes)]) expect(ids).toContain(id);
    expect(diagram.flows.length).toBeLessThanOrEqual(4); // el CSS resalta hasta cuatro
    for (const id of ids) expect(diagram.edges.flat().includes(id) || diagram.flows.some((f) => f.nodes.includes(id))).toBe(true);
  });
});

describe('SEO', () => {
  const heads = langs.flatMap((lang) => {
    const { cases, ui } = getContent(lang);
    return [{ title: ui.homeTitle, description: ui.description }, { title: ui.retroSeoTitle, description: ui.retroText }, ...Object.values(cases).map((c) => c.seo)];
  });
  it('títulos y descripciones son únicos por página e idioma, y de longitud razonable', () => {
    for (const key of ['title', 'description'] as const) expect(new Set(heads.map((h) => h[key])).size).toBe(heads.length);
    for (const { title, description } of heads) {
      expect(title.length, title).toBeLessThanOrEqual(62);
      expect(description.length, description).toBeLessThanOrEqual(165);
      expect(description.length, description).toBeGreaterThanOrEqual(60);
    }
  });
  it('cada página tiene su imagen para compartir en los dos idiomas', () => {
    for (const { image } of pages) for (const lang of langs) expect(existsSync(`public${ogPath(lang, image)}`), image).toBe(true);
  });
});

describe('datos', () => {
  it('usa las fechas laborales confirmadas', () => {
    const dates = Object.fromEntries(experience.map((j) => [j.id, [j.start, j.end]]));
    expect(dates).toMatchObject({
      cirxoft: ['2026-05', undefined],
      skillnest: ['2026-07', '2026-09'],
      'desafio-tutor': ['2023-12', '2026-10'],
      'desafio-docente': ['2025-09', '2026-10'],
    });
  });
  it('cada habilidad remite a un trabajo existente', () => {
    for (const id of skills.flatMap((g) => g.items.flatMap((s) => s.usedIn))) expect(referenceName(id)).toBeTruthy();
  });
  it('cada captura declarada existe, y no sobra ninguna', () => {
    const files = [...new Set(readdirSync('src/assets/shots').map((f) => f.replace(/(\.en)?\.webp$/, '')))];
    const used = [...new Set([...products.flatMap((p) => p.shots.map((s) => s.id)), ...tour.map((t) => t.shot)]), 'toffyboy-es', 'toffyboy-en'];
    expect(files.sort()).toEqual(used.sort());
  });
  it('los dos CV públicos existen', () => {
    for (const path of Object.values(profile.cv)) expect(existsSync(`public${path}`)).toBe(true);
  });
});
