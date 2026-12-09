import { paginate, type Block, type Line } from './layout';

/** Pantalla de ToffyBoy: colores, medidas y marco de la consola original. */
export const WIDTH = 700;
export const HEIGHT = 800;
const PAD = 40;
const TOP = 112;
const BOTTOM = 690;
const color = { bg: '#000', panel: '#001a12', green: '#00ff88', yellow: '#ffff00', text: '#ccc', hint: '#7fae97', row: '#12352a' };
const font = (size: number) => `${size}px monospace`;

const icons = import.meta.glob<string>('./icons/*.png', { eager: true, query: '?url', import: 'default' });
const loaded = new Map<string, HTMLImageElement>();

export interface Item { label: string; sub?: string | undefined; icon?: string | undefined; count?: number }

export function createScreen(canvas: HTMLCanvasElement, redraw: () => void) {
  const ctx = canvas.getContext('2d')!;

  const write = (text: string, x: number, y: number, size: number, fill: string, align: CanvasTextAlign = 'left') => {
    ctx.font = font(size);
    ctx.fillStyle = fill;
    ctx.textAlign = align;
    ctx.textBaseline = 'top';
    ctx.fillText(text, x, y);
  };
  const width = (text: string, size: number) => { ctx.font = font(size); return ctx.measureText(text).width; };
  /** Reduce el cuerpo hasta que el texto cabe. */
  const fit = (text: string, size: number, max: number) => { while (size > 16 && width(text, size) > max) size--; return size; };

  function icon(name: string, x: number, y: number) {
    const src = icons[`./icons/${name}.png`];
    if (!src) return;
    let image = loaded.get(name);
    if (!image) {
      loaded.set(name, (image = new Image()));
      image.onload = redraw;
      image.src = src;
    }
    if (!image.complete || !image.naturalWidth) return;
    const ratio = 30 / Math.max(image.naturalWidth, image.naturalHeight);
    const [w, h] = [image.naturalWidth * ratio, image.naturalHeight * ratio];
    ctx.drawImage(image, x + (30 - w) / 2, y + (30 - h) / 2, w, h);
  }

  return {
    frame() {
      ctx.fillStyle = color.bg;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.fillStyle = color.panel;
      ctx.fillRect(15, 15, WIDTH - 30, HEIGHT - 30);
      ctx.strokeStyle = color.green;
      ctx.lineWidth = 2;
      ctx.strokeRect(15, 15, WIDTH - 30, HEIGHT - 30);
      ctx.lineWidth = 1;
      ctx.strokeRect(18, 18, WIDTH - 36, HEIGHT - 36);
    },

    /** Dibuja el contenido desplazado y recortado dentro del marco. */
    slide(offset: number, draw: () => void) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(20, 20, WIDTH - 40, HEIGHT - 40);
      ctx.clip();
      ctx.translate(offset, 0);
      draw();
      ctx.restore();
    },

    title(text: string) {
      const title = `=== ${text.toUpperCase()} ===`;
      write(title, WIDTH / 2, 45, fit(title, 40, WIDTH - PAD * 2), color.green, 'center');
    },

    hints(left: string, right: string) {
      const size = fit(left + right, 22, WIDTH - PAD * 2 - 24);
      write(left, PAD, HEIGHT - 58, size, color.hint);
      write(right, WIDTH - PAD, HEIGHT - 58, size, color.hint, 'right');
    },

    intro(name: string, sub: string, status: string) {
      const max = WIDTH - PAD * 2;
      write('TOFFY DEV QUEST', WIDTH / 2, HEIGHT / 2 - 90, 56, color.green, 'center');
      write(sub, WIDTH / 2, HEIGHT / 2 - 10, fit(sub, 32, max), color.text, 'center');
      write(name, WIDTH / 2, HEIGHT / 2 + 36, fit(name, 26, max), color.hint, 'center');
      write(status, WIDTH / 2, HEIGHT / 2 + 130, fit(status, 28, max), color.yellow, 'center');
    },

    menu(items: Item[], selected: number) {
      items.forEach((item, i) => {
        const y = 140 + i * 62;
        if (i === selected) {
          ctx.fillStyle = color.row;
          ctx.fillRect(PAD, y - 11, WIDTH - PAD * 2, 56);
        }
        write(item.label, WIDTH / 2, y, 35, i === selected ? color.yellow : color.green, 'center');
      });
    },

    /** Filas visibles según tengan o no segunda línea. */
    rows: (items: Item[]) => Math.floor((BOTTOM - TOP) / (items.some((i) => i.sub) ? 82 : 57)),

    list(items: Item[], selected: number, scroll: number) {
      const tall = items.some((i) => i.sub);
      const height = tall ? 82 : 57;
      const visible = this.rows(items);
      items.slice(scroll, scroll + visible).forEach((item, n) => {
        const active = n + scroll === selected;
        const y = TOP + n * height;
        if (active) {
          ctx.fillStyle = color.row;
          ctx.fillRect(PAD - 10, y, WIDTH - PAD * 2 + 20, height - 5);
        }
        const x = item.icon || item.count ? PAD + 44 : PAD;
        if (item.icon) icon(item.icon, PAD, y + 11);
        const room = item.count ? 260 : WIDTH - x - PAD - 40;
        write(item.label, x, y + (tall ? 8 : 12), fit(item.label, 30, room), active ? color.yellow : color.green);
        if (item.sub) write(item.sub, x, y + 46, fit(item.sub, 22, room), color.text);
        // Un bloque por cada trabajo donde se usó la tecnología.
        for (let b = 0; b < (item.count ?? 0); b++) {
          ctx.fillStyle = color.green;
          ctx.fillRect(370 + b * 36, y + 16, 30, 20);
        }
        write('>', WIDTH - PAD - 14, y + (tall ? 24 : 12), 28, active ? color.yellow : color.hint);
      });
      if (scroll > 0) write('▲', WIDTH / 2, TOP - 22, 18, color.hint, 'center');
      if (scroll + visible < items.length) write('▼', WIDTH / 2, BOTTOM + 8, 18, color.hint, 'center');
    },

    pages: (blocks: Block[], reserved = 0) =>
      paginate(blocks, WIDTH - PAD * 2, BOTTOM - TOP - reserved, { label: (t) => width(t, 32), text: (t) => width(t, 25) }),

    page(lines: Line[]) {
      for (const l of lines) write(l.text, PAD, TOP + l.y, l.kind === 'label' ? 32 : 25, l.kind === 'label' ? color.yellow : color.text);
    },
  };
}
