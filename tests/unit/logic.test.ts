import { describe, expect, it } from 'vitest';
import { LINE, paginate, wrap } from '../../src/retro/layout';
import { createTill } from '../../src/scripts/offline';
import { scale } from '../../src/scripts/timeline';

const measure = (t: string) => t.length;
const both = { label: measure, text: measure };

describe('pantalla de ToffyBoy', () => {
  it('ajusta líneas y parte las palabras que no caben', () => {
    expect(wrap('uno dos tres', 7, measure)).toEqual(['uno dos', 'tres']);
    expect(wrap('ver abcdefghij ya', 4, measure)).toEqual(['ver', 'abcd', 'efgh', 'ij', 'ya']);
    expect(wrap('', 5, measure)).toEqual([]);
  });
  it('no parte un párrafo que cabe entero ni deja un título solo', () => {
    const text = { kind: 'text', text: 'aa bb' } as const;
    const label = { kind: 'label', text: 'T' } as const;
    const pages = paginate([text, label, text], 2, LINE.text * 4, both);
    expect(pages.map((p) => p.map((l) => l.text))).toEqual([['aa', 'bb'], ['T', 'aa', 'bb']]);
  });
  it('reparte un párrafo más largo que la pantalla sin perder líneas', () => {
    const pages = paginate([{ kind: 'text', text: 'a b c d e' }], 1, LINE.text * 2, both);
    expect(pages.map((p) => p.length)).toEqual([2, 2, 1]);
  });
});

it('la caja guarda sin red y sincroniza una sola vez cada venta', () => {
  const till = createTill();
  till.toggle();
  till.sell();
  till.sell();
  expect(till.sales.map((s) => [s.id, s.synced])).toEqual([[101, true], [102, false], [103, false]]);
  till.toggle();
  till.sell();
  expect(till.sales.map((s) => [s.id, s.synced])).toEqual([[101, true], [102, true], [103, true], [104, true]]);
});

it('la cronología usa una escala común e incluye el último mes', () => {
  const { bars, years } = scale([{ start: '2026-07' }, { start: '2025-12', end: '2026-02' }, { start: '2026-01', end: '2026-01' }], '2026-09');
  expect(bars).toEqual([{ x: 70, w: 30 }, { x: 0, w: 30 }, { x: 10, w: 10 }]);
  expect(years).toEqual([{ label: 2026, x: 10 }]);
});
