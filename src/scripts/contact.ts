/** Envía el formulario. Devuelve `ok` o el código de error de la API. */
async function send(form: HTMLFormElement): Promise<string> {
  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
      signal: AbortSignal.timeout(12_000),
    });
    const result = await response.json();
    return response.ok && result.ok ? 'ok' : String(result.error);
  } catch {
    return 'unavailable';
  }
}

/** Conecta un formulario con sus textos (`data-sending|sent|error|invalid|limited`) y su [role=status]. */
export function bindContact(form: HTMLFormElement) {
  const status = form.querySelector<HTMLElement>('[role=status]')!;
  const button = form.querySelector<HTMLButtonElement>('button')!;
  let busy = false;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;
    busy = true;
    // aria-disabled conserva el foco en el botón; disabled lo perdería.
    button.setAttribute('aria-disabled', 'true');
    form.setAttribute('aria-busy', 'true');
    status.textContent = form.dataset.sending!;
    const result = await send(form);
    const { sent, invalid, limited, error } = form.dataset;
    if (result === 'ok') form.reset();
    status.textContent = (result === 'ok' ? sent : result === 'invalid' || result === 'too_large' ? invalid : result === 'too_many' ? limited : error)!;
    button.removeAttribute('aria-disabled');
    form.removeAttribute('aria-busy');
    busy = false;
  });
}
