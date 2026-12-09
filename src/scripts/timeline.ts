const months = (m: string) => Number(m.slice(0, 4)) * 12 + Number(m.slice(5)) - 1;

/** Posición y ancho de cada empleo, en porcentaje de una escala común por meses. */
export function scale(jobs: { start: string; end?: string | undefined }[], today: string) {
  const from = Math.min(...jobs.map((j) => months(j.start)));
  const to = Math.max(months(today), ...jobs.map((j) => months(j.end ?? today))) + 1;
  const pct = (n: number) => Math.round((n / (to - from)) * 10000) / 100;
  const years = [];
  for (let y = Math.ceil(from / 12); y * 12 < to; y++) years.push({ label: y, x: pct(y * 12 - from) });
  return {
    bars: jobs.map((j) => ({ x: pct(months(j.start) - from), w: pct(months(j.end ?? today) + 1 - months(j.start)) })),
    years,
  };
}
