import type { Lang } from '../data/i18n';
import type { RetroContent } from '../data/retro';
import { bindContact } from '../scripts/contact';
import type { Block, Line } from './layout';
import { createScreen, WIDTH, type Item } from './screen';
import { play, setSound, startMusic } from './sound';

type Action = 'up' | 'down' | 'left' | 'right' | 'a' | 'b';
interface Option extends Item { run: () => void }
interface Link { text: string; href: string }
interface Choices { title: string; items: Option[]; selected: number; scroll: number }
type View =
  | { kind: 'intro' }
  | ({ kind: 'menu' } & Choices)
  | ({ kind: 'list' } & Choices)
  | { kind: 'detail'; title: string; pages: Line[][]; page: number; links: Link[] }
  | { kind: 'contact'; title: string; pages: Line[][] };

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const root = $('.console-shell');
const links = $('#links');
const form = $<HTMLFormElement>('#contact-form');
const mirror = $('#mirror');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

let content: RetroContent | undefined;
let failed = false;
let dots = 0;
const stack: View[] = [{ kind: 'intro' }];
let slide: { from: View; direction: 1 | -1; start: number } | undefined;
const current = () => stack.at(-1)!;

const screen = createScreen($<HTMLCanvasElement>('#screen'), () => render());

// --- Dibujo ---------------------------------------------------------------

function draw(view: View) {
  const t = content?.text;
  if (view.kind === 'intro') {
    const boot = root.dataset;
    screen.intro(content?.profile.role ?? '', t?.presents ?? boot.presents!, t ? t.start : failed ? boot.error! : boot.loading! + '.'.repeat((dots % 3) + 1));
    return;
  }
  screen.title(view.title);
  if (view.kind === 'menu') screen.menu(view.items, view.selected);
  else if (view.kind === 'list') screen.list(view.items, view.selected, view.scroll);
  else screen.page(view.pages[view.kind === 'detail' ? view.page : 0]!);

  if (view.kind === 'menu' || view.kind === 'list') screen.hints(t!.move, stack.length > 2 ? `${t!.select}  ${t!.back}` : t!.select);
  else if (view.kind === 'detail') {
    const pages = view.pages.length > 1 ? `${t!.page} ${view.page + 1}/${view.pages.length}` : '';
    screen.hints(pages, view.links.length ? `${t!.openCase}  ${t!.back}` : t!.back);
  } else screen.hints('', t!.back);
}

function render(now = performance.now()) {
  screen.frame();
  if (slide) {
    const p = Math.min(1, (now - slide.start) / 220);
    const eased = 1 - (1 - p) ** 3;
    const { from, direction } = slide;
    if (p < 1) {
      screen.slide(-direction * eased * WIDTH, () => draw(from));
      screen.slide(direction * (1 - eased) * WIDTH, () => draw(current()));
      requestAnimationFrame(render);
      return;
    }
    slide = undefined;
  }
  draw(current());
  overlay();
}

/** Enlaces y formulario son HTML real sobre la pantalla. */
function overlay() {
  const view = current();
  form.hidden = view.kind !== 'contact';
  const wanted = view.kind === 'detail' ? view.links : [];
  if (links.dataset.shown === JSON.stringify(wanted)) return;
  links.dataset.shown = JSON.stringify(wanted);
  links.replaceChildren(...wanted.map(({ text, href }) => Object.assign(document.createElement('a'), { textContent: text, href })));
}

/** Versión en texto de la pantalla, para lectores de pantalla. */
function announce(entering: boolean) {
  const view = current();
  if (view.kind === 'intro') mirror.textContent = content ? `Toffy Dev Quest. ${content.text.start}. ${content.text.help}` : '';
  else if (view.kind === 'menu' || view.kind === 'list') {
    const item = view.items[view.selected]!;
    const position = `${item.label}${item.sub ? `, ${item.sub}` : ''}. ${view.selected + 1} ${content!.text.of} ${view.items.length}`;
    mirror.textContent = entering ? `${view.title}. ${position}` : position;
  } else mirror.textContent = `${view.title}. ${view.pages[view.kind === 'detail' ? view.page : 0]!.map((l) => l.text).join(' ')}`;
}

// --- Navegación -----------------------------------------------------------

function transition(from: View, direction: 1 | -1) {
  links.replaceChildren();
  delete links.dataset.shown;
  form.hidden = true;
  if (!calm.matches) slide = { from, direction, start: performance.now() };
  render();
  announce(true);
}

function open(view: View) {
  const from = current();
  stack.push(view);
  transition(from, 1);
}

function back() {
  if (stack.length <= 2) return; // intro y menú son la base
  play('back');
  if (form.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
  const from = stack.pop()!;
  transition(from, -1);
}

const label = (text: string): Block => ({ kind: 'label', text });
const text = (value: string): Block => ({ kind: 'text', text: value });
const bullets = (values: string[]) => values.map((v) => text(`• ${v}`));

const list = (title: string, items: Option[], kind: 'menu' | 'list' = 'list', selected = 0): View => ({ kind, title, items, selected, scroll: 0 });
const detail = (title: string, blocks: Block[], to: Link[] = []): View => ({ kind: 'detail', title, pages: screen.pages(blocks, to.length * 48), page: 0, links: to });

function mainMenu(): View {
  const c = content!;
  const t = c.text;
  return list(t.menu, [
    {
      label: t.projects,
      run: () => open(list(t.projects, c.projects.map((p) => ({
        label: p.name,
        sub: p.kind,
        run: () => open(detail(p.name, [text(`${p.kind}. ${p.status}.`), text(p.summary), label(t.role), text(p.role), label(t.results), ...bullets(p.results), label(t.stack), text(p.stack.join(', '))], [
          { text: t.caseStudy, href: p.case },
          ...(p.url ? [{ text: `${t.visit} ${p.name}`, href: p.url }] : []),
        ])),
      })))),
    },
    {
      label: t.experience,
      run: () => open(list(t.experience, c.experience.map((j) => ({
        label: j.company,
        sub: j.role,
        run: () => open(detail(j.company, [label(j.role), text(j.dates), ...(j.note ? [text(`${j.note}.`)] : []), ...bullets(j.points)])),
      })))),
    },
    {
      label: t.skills,
      run: () => open(list(t.skills, c.skills.map((s) => ({
        label: s.name,
        icon: s.icon,
        count: s.usedIn.length,
        run: () => open(detail(s.name, [label(t.area), text(s.area), label(t.usedIn), ...bullets(s.usedIn)])),
      })))),
    },
    { label: t.lab, run: () => open(detail(c.lab.name, [text(`${c.lab.status}.`), text(c.lab.text), label(t.stack), text(c.lab.stack.join(', '))])) },
    {
      label: t.about,
      run: () => open(detail(t.about, [label(t.name), text(c.profile.name), label(t.alias), text(c.profile.alias), label(t.bio), text(c.profile.about), label(t.education), ...bullets(c.profile.education), label(t.languages), ...bullets(c.profile.languages)])),
    },
    { label: t.contact, run: () => open({ kind: 'contact', title: t.contact, pages: screen.pages([text(c.profile.email)]) }) },
    { label: t.language, run: () => open(languageMenu()) },
    { label: t.exit, run: () => location.assign(c.home) },
  ], 'menu');
}

function languageMenu(): View {
  const choose = async (lang: Lang) => {
    if (lang !== content!.lang && !(await load(lang))) return;
    const from = current();
    stack.length = 1;
    stack.push(mainMenu());
    transition(from, 1);
  };
  return list(content!.text.chooseLanguage, [
    { label: 'Español', run: () => choose('es') },
    { label: 'English', run: () => choose('en') },
  ], 'menu', content!.lang === 'es' ? 0 : 1);
}

function act(action: Action) {
  if (slide) return;
  const view = current();
  if (view.kind === 'intro') {
    if (action !== 'a') return;
    if (!content) { if (failed) void boot(); return; }
    play('enter');
    startMusic();
    open(languageMenu());
    return;
  }
  if (action === 'b') return back();

  if (view.kind === 'menu' || view.kind === 'list') {
    const n = view.items.length;
    if (action === 'a' || (action === 'right' && view.kind === 'list')) {
      play('enter');
      view.items[view.selected]!.run();
    } else if (action === 'left' && view.kind === 'list') back();
    else if (action === 'up' || action === 'down') {
      play('click');
      view.selected = (view.selected + (action === 'up' ? n - 1 : 1)) % n;
      if (view.kind === 'list') {
        const visible = screen.rows(view.items);
        view.scroll = Math.max(Math.min(view.scroll, view.selected), view.selected - visible + 1);
      }
      render();
      announce(false);
    }
    return;
  }

  if (view.kind === 'detail') {
    const next = view.page + (action === 'right' || action === 'down' ? 1 : action === 'left' || action === 'up' ? -1 : 0);
    if (action === 'a') {
      const link = view.links[0];
      if (link) { play('enter'); location.assign(link.href); }
    } else if (next !== view.page && view.pages[next]) {
      play('click');
      view.page = next;
      render();
      announce(false);
    }
  }
}

// --- Idioma y datos -------------------------------------------------------

async function load(lang: Lang) {
  try {
    const response = await fetch(`/toffyboy/${lang}.json`);
    if (!response.ok) throw new Error(String(response.status));
    content = (await response.json()) as RetroContent;
  } catch {
    return false;
  }
  const { text: t, form: f } = content;
  const words: Record<string, string> = { ...t, ...Object.fromEntries(Object.entries(f).map(([k, v]) => [`form.${k}`, v])) };
  document.documentElement.lang = lang;
  for (const el of document.querySelectorAll<HTMLElement>('[data-t]')) el.textContent = words[el.dataset.t!]!;
  for (const el of document.querySelectorAll<HTMLElement>('[data-label]')) el.setAttribute('aria-label', words[el.dataset.label!]!);
  Object.assign(form.dataset, { sending: f.sending, sent: f.sent, error: f.error, invalid: f.invalid, limited: f.limited });
  form.querySelector('[role=status]')!.textContent = '';
  $<HTMLAnchorElement>('#exit').href = content.home;
  if (location.pathname !== content.path) history.replaceState(null, '', content.path);
  return true;
}

async function boot() {
  failed = false;
  const timer = setInterval(() => { dots++; render(); }, 500);
  render();
  failed = !(await load(document.documentElement.lang as Lang));
  clearInterval(timer);
  render();
  announce(true);
}

// --- Controles ------------------------------------------------------------

const keys: Record<string, Action> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'a', a: 'a', A: 'a', Escape: 'b', b: 'b', B: 'b' };

window.addEventListener('keydown', (event) => {
  const action = keys[event.key];
  if (!action || event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target as HTMLElement;
  if (target.matches('input:not([type=checkbox]), textarea') && event.key !== 'Escape') return;
  if (event.key === 'Enter' && target.closest('a, button, input')) return; // lo activa el navegador
  event.preventDefault();
  press(action);
  act(action);
});

function press(action: Action) {
  const button = root.querySelector<HTMLElement>(`.btn[data-action=${action}]`);
  button?.classList.add('pressed');
  setTimeout(() => button?.classList.remove('pressed'), 110);
}

for (const button of root.querySelectorAll<HTMLButtonElement>('[data-action]')) {
  button.addEventListener('click', (event) => {
    if (event.detail > 0) button.blur(); // tras un toque, el teclado vuelve a la consola
    act(button.dataset.action as Action);
  });
}
$<HTMLInputElement>('#sound').addEventListener('change', (event) => setSound((event.target as HTMLInputElement).checked));
setSound($<HTMLInputElement>('#sound').checked);
bindContact(form);
void boot();
