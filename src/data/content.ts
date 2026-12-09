import { cases } from './cases';
import { experience } from './experience';
import { localize, type Lang } from './i18n';
import { products } from './products';
import { profile } from './profile';
import { skills } from './skills';
import { tour } from './tour';
import { ui } from './ui';

/** Única puerta de entrada al contenido: la usan las páginas y ToffyBoy. */
export function getContent(lang: Lang) {
  return localize({ profile, products, cases, experience, skills, tour, ui }, lang);
}

/** Nombre visible de una referencia de `skills.usedIn`. */
export function referenceName(id: string): string {
  const name = id === 'argos' ? profile.argos.name : (products.find((p) => p.slug === id)?.name ?? experience.find((j) => j.id === id)?.company);
  if (!name) throw new Error(`Referencia desconocida en skills: ${id}`);
  return name;
}
