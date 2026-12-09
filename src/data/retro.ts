import { getContent, referenceName } from './content';
import { formatMonth, homePath, localize, productPath, retroPath, type Lang } from './i18n';

/** Textos propios de la consola. */
const text = {
  presents: { es: 'presentado por Toffy Caluga', en: 'presented by Toffy Caluga' },
  loading: { es: 'Cargando', en: 'Loading' },
  start: { es: 'Pulsa START o (A) para empezar', en: 'Press START or (A) to begin' },
  loadError: { es: 'Sin conexión. Pulsa (A) para reintentar', en: 'No connection. Press (A) to retry' },
  chooseLanguage: { es: 'Elige tu idioma', en: 'Choose your language' },
  menu: { es: 'Menú', en: 'Menu' },
  projects: { es: 'Proyectos', en: 'Projects' },
  experience: { es: 'Experiencia', en: 'Experience' },
  skills: { es: 'Skills', en: 'Skills' },
  lab: { es: 'Laboratorio', en: 'Lab' },
  about: { es: 'Sobre mí', en: 'About me' },
  contact: { es: 'Contacto', en: 'Contact' },
  language: { es: 'Cambiar idioma', en: 'Change language' },
  exit: { es: 'Salir al portafolio', en: 'Exit to portfolio' },
  move: { es: '▲▼ Mover', en: '▲▼ Move' },
  select: { es: 'A: Elegir', en: 'A: Select' },
  back: { es: 'B: Volver', en: 'B: Back' },
  page: { es: '◀▶ Página', en: '◀▶ Page' },
  openCase: { es: 'A: Ver caso', en: 'A: Open case' },
  of: { es: 'de', en: 'of' },
  role: { es: 'Mi papel', en: 'My role' },
  results: { es: 'Resultados', en: 'Results' },
  stack: { es: 'Tecnologías', en: 'Technologies' },
  usedIn: { es: 'Usado en', en: 'Used in' },
  area: { es: 'Área', en: 'Area' },
  name: { es: 'Nombre', en: 'Name' },
  alias: { es: 'Nombre artístico', en: 'Stage name' },
  bio: { es: 'Biografía', en: 'Biography' },
  education: { es: 'Formación', en: 'Education' },
  languages: { es: 'Idiomas', en: 'Languages' },
  caseStudy: { es: 'Ver el caso completo', en: 'Read the full case study' },
  visit: { es: 'Visitar', en: 'Visit' },
  // Elementos HTML alrededor de la pantalla
  backToSite: { es: 'Volver al portafolio', en: 'Back to the portfolio' },
  console: { es: 'Consola ToffyBoy', en: 'ToffyBoy console' },
  sound: { es: 'Sonido', en: 'Sound' },
  up: { es: 'Arriba', en: 'Up' },
  down: { es: 'Abajo', en: 'Down' },
  left: { es: 'Izquierda', en: 'Left' },
  right: { es: 'Derecha', en: 'Right' },
  a: { es: 'A, elegir', en: 'A, select' },
  b: { es: 'B, volver', en: 'B, back' },
  help: {
    es: 'Flechas para moverte, Enter o A para elegir, Escape o B para volver.',
    en: 'Arrow keys to move, Enter or A to select, Escape or B to go back.',
  },
  noscript: { es: 'ToffyBoy necesita JavaScript. El portafolio se lee completo sin él.', en: 'ToffyBoy needs JavaScript. The portfolio reads in full without it.' },
};

/** Contenido de ToffyBoy. Sale de la misma fuente que la web: aquí no se escribe ningún dato profesional. */
export function getRetroContent(lang: Lang) {
  const { profile, products, experience, skills, ui } = getContent(lang);
  return {
    lang,
    home: homePath(lang),
    path: retroPath(lang),
    text: localize(text, lang),
    form: { name: ui.name, email: ui.email, message: ui.message, send: ui.send, sending: ui.sending, sent: ui.sent, error: ui.sendError, invalid: ui.sendInvalid, limited: ui.sendLimited },
    profile: {
      name: profile.name,
      alias: profile.alias,
      role: profile.role,
      about: profile.about,
      email: profile.email,
      education: profile.education.map((e) => `${e.title}, ${e.place}`),
      languages: profile.languages,
    },
    lab: { name: profile.argos.name, status: profile.argos.status, text: profile.argos.text, stack: profile.argos.stack },
    projects: products.map((p) => ({
      name: p.name, kind: p.kind, status: p.status, summary: p.summary, role: p.role, results: p.results, stack: p.stack, url: p.url, case: productPath(lang, p.slug),
    })),
    experience: experience.map((j) => ({
      company: j.company,
      role: j.role,
      dates: j.start === j.end ? formatMonth(j.start, lang) : `${formatMonth(j.start, lang)} – ${j.end ? formatMonth(j.end, lang) : ui.present}`,
      note: j.note,
      points: j.points,
    })),
    skills: skills.flatMap((g) => g.items.map((s) => ({ name: s.name, icon: s.icon, area: g.area, usedIn: [...new Set(s.usedIn.map(referenceName))] }))),
  };
}

export type RetroContent = ReturnType<typeof getRetroContent>;
