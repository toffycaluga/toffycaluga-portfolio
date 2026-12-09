import { createHash } from 'node:crypto';
import { checkRateLimit } from '@vercel/firewall';
import { Resend } from 'resend';

// Todo vive en este archivo: Vercel compila cada función de api/ por separado.
// Requiere en Vercel una regla de rate limit con este ID (docs/contacto.md).
const RATE_LIMIT_ID = 'contact-form';
const MAX_BODY = 20_000; // bytes; 4000 caracteres caben incluso si ocupan 4 bytes
const LIMITS = { name: 80, email: 120, message: 4000 } as const;

type Failure = 'invalid' | 'too_large' | 'too_many' | 'forbidden' | 'unavailable';
const STATUS: Record<Failure, number> = { invalid: 400, forbidden: 403, too_large: 413, too_many: 429, unavailable: 503 };

const respond = (body: object, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const fail = (error: Failure) => respond({ ok: false, error }, STATUS[error]);

/** Solo códigos: nunca el nombre, el correo, el mensaje ni la IP. */
const log = (event: string, detail?: string | number | null) => console.error(`[contact] ${event}${detail ? `: ${detail}` : ''}`);

export const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Lee el cuerpo sin pasar del máximo, aunque Content-Length falte o mienta. */
async function readBody(request: Request): Promise<string | null> {
  if (Number(request.headers.get('content-length')) > MAX_BODY) return null;
  const decoder = new TextDecoder();
  let size = 0;
  let text = '';
  for await (const chunk of (request.body ?? []) as AsyncIterable<Uint8Array>) {
    size += chunk.byteLength;
    if (size > MAX_BODY) return null;
    text += decoder.decode(chunk, { stream: true });
  }
  return text + decoder.decode();
}

/** Devuelve los datos limpios, o null si algo no es válido. Rechaza lo largo en vez de recortarlo. */
export function parseMessage(data: Record<string, unknown>) {
  const { name, email, message } = data;
  if (typeof name !== 'string' || typeof email !== 'string' || typeof message !== 'string') return null;
  const clean = {
    name: name.replace(/[\p{Cc}\s]+/gu, ' ').trim(), // una línea: va en el asunto
    email: email.trim(),
    message: message.replace(/\r\n?/g, '\n').replace(/[^\P{Cc}\n\t]/gu, '').trim(),
  };
  for (const key of ['name', 'email', 'message'] as const) if (!clean[key] || clean[key].length > LIMITS[key]) return null;
  return /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\]+$/.test(clean.email) ? clean : null;
}

export async function POST(request: Request): Promise<Response> {
  try {
    // Solo el formulario de este mismo sitio. Los navegadores siempre envían Origin en un POST.
    const origin = request.headers.get('origin');
    const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? new URL(request.url).host;
    if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return fail('forbidden');
    if (!request.headers.get('content-type')?.startsWith('application/json')) return fail('invalid');

    const limit = await checkRateLimit(RATE_LIMIT_ID, { request, timeout: 2000 });
    if (limit.rateLimited) return fail('too_many');
    if (limit.error) {
      // Sin límite activo no se envía nada: mejor un aviso visible que un formulario sin protección.
      log('rate_limit', limit.error);
      return fail('unavailable');
    }

    const body = await readBody(request);
    if (body === null) return fail('too_large');
    let data: unknown;
    try { data = JSON.parse(body); } catch { return fail('invalid'); }
    if (!data || typeof data !== 'object') return fail('invalid');

    // Campo trampa: se responde como si todo fuera bien para no dar pistas.
    if ((data as Record<string, unknown>).website) return respond({ ok: true });

    const message = parseMessage(data as Record<string, unknown>);
    if (!message) return fail('invalid');

    const { RESEND_API_KEY: key, CONTACT_TO_EMAIL: to, CONTACT_FROM_EMAIL: from } = process.env;
    if (!key || !to || !from) {
      log('not_configured');
      return fail('unavailable');
    }

    const { error } = await new Resend(key).emails.send(
      {
        from,
        to,
        replyTo: message.email,
        subject: `Portafolio: mensaje de ${message.name}`,
        text: `${message.message}\n\n--\n${message.name}\n${message.email}`,
        html: `<div style="font-family:sans-serif;line-height:1.5"><p style="white-space:pre-wrap">${escapeHtml(message.message).replace(/\n/g, '<br>')}</p><hr><p>${escapeHtml(message.name)}<br>${escapeHtml(message.email)}</p></div>`,
      },
      // Reintentar el mismo mensaje en 24 horas no lo envía dos veces.
      { idempotencyKey: `contact-${createHash('sha256').update(JSON.stringify(message)).digest('hex')}` },
    );
    if (error) {
      log('resend', error.name);
      return fail('unavailable');
    }
    return respond({ ok: true });
  } catch (error) {
    log('unexpected', error instanceof Error ? error.name : 'unknown');
    return fail('unavailable');
  }
}
