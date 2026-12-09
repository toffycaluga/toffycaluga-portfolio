export interface Sale { id: number; synced: boolean }

/** Modelo de la demostración: sin red la venta queda pendiente y se sincroniza al volver. */
export function createTill() {
  const sales: Sale[] = [{ id: 101, synced: true }];
  let online = true;
  return {
    get online() { return online; },
    get sales(): readonly Sale[] { return sales; },
    sell() { sales.push({ id: sales.at(-1)!.id + 1, synced: online }); },
    toggle() {
      online = !online;
      if (online) for (const s of sales) s.synced = true;
    },
  };
}
