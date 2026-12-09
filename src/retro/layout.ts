/** Cálculo de líneas y páginas. Sin canvas, para poder probarlo. */
export type Measure = (text: string) => number;
export interface Block { kind: 'label' | 'text'; text: string }
export interface Line { kind: Block['kind']; text: string; y: number }

export const LINE = { label: 42, text: 32 } as const;
const GAP = { label: 4, text: 16 } as const;

export function wrap(text: string, width: number, measure: Measure): string[] {
  const lines: string[] = [];
  let line = '';
  for (let word of text.split(/\s+/).filter(Boolean)) {
    if (line && measure(`${line} ${word}`) <= width) {
      line += ` ${word}`;
      continue;
    }
    if (line) lines.push(line);
    // Una palabra más ancha que la pantalla (un correo, una URL) se parte.
    while (measure(word) > width && word.length > 1) {
      let cut = word.length - 1;
      while (cut > 1 && measure(word.slice(0, cut)) > width) cut--;
      lines.push(word.slice(0, cut));
      word = word.slice(cut);
    }
    line = word;
  }
  if (line) lines.push(line);
  return lines;
}

/** Reparte los bloques en páginas. Un párrafo no se parte si cabe entero, y un título nunca queda solo al final. */
export function paginate(blocks: Block[], width: number, height: number, measure: Record<Block['kind'], Measure>): Line[][] {
  const pages: Line[][] = [[]];
  let y = 0;
  for (const [i, { kind, text }] of blocks.entries()) {
    const lines = wrap(text, width, measure[kind]);
    const own = lines.length * LINE[kind];
    const following = blocks[i + 1];
    const next = kind === 'label' && following ? GAP.label + wrap(following.text, width, measure[following.kind]).length * LINE[following.kind] : 0;
    if (y > 0 && y + own + next > height) { pages.push([]); y = 0; }
    for (const line of lines) {
      if (y + LINE[kind] > height) { pages.push([]); y = 0; }
      pages.at(-1)!.push({ kind, text: line, y });
      y += LINE[kind];
    }
    y += GAP[kind];
  }
  return pages;
}
