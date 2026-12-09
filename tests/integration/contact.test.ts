import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { startFakeResend } from '../fake-resend';

const limit = vi.hoisted(() => ({ check: vi.fn() }));
vi.mock('@vercel/firewall', () => ({ checkRateLimit: limit.check }));

let resend: Awaited<ReturnType<typeof startFakeResend>>;
let POST: (request: Request) => Promise<Response>;
const logs = vi.spyOn(console, 'error').mockImplementation(() => {});

beforeAll(async () => {
  resend = await startFakeResend();
  vi.stubEnv('RESEND_BASE_URL', resend.url);
  ({ POST } = await import('../../api/contact'));
});
afterAll(() => resend.close());
beforeEach(() => {
  resend.state.sent = [];
  resend.state.fail = false;
  logs.mockClear();
  limit.check.mockReset().mockResolvedValue({ rateLimited: false });
  vi.stubEnv('RESEND_API_KEY', 're_prueba');
  vi.stubEnv('CONTACT_TO_EMAIL', 'destino@example.com');
  vi.stubEnv('CONTACT_FROM_EMAIL', 'web@example.com');
});

const valid = { name: 'Ana Pérez', email: 'ana@example.com', message: 'Hola', website: '' };
const request = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('https://sitio.test/api/contact', {
    method: 'POST',
    headers: { origin: 'https://sitio.test', 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
const call = async (body: unknown, headers?: Record<string, string>) => {
  const response = await POST(request(body, headers));
  return { status: response.status, body: await response.json() };
};

describe('envío', () => {
  it('entrega el mensaje con respuesta al remitente y conserva los saltos de línea', async () => {
    expect(await call({ ...valid, message: 'Uno\r\n\r\nDos\nTres' })).toEqual({ status: 200, body: { ok: true } });
    const [{ body, auth }] = resend.state.sent as [(typeof resend.state.sent)[0]];
    expect(auth).toBe('Bearer re_prueba');
    expect(body).toMatchObject({ from: 'web@example.com', to: 'destino@example.com', reply_to: 'ana@example.com', subject: 'Portafolio: mensaje de Ana Pérez' });
    expect(body.text).toContain('Uno\n\nDos\nTres');
    expect(body.html).toContain('Uno<br><br>Dos<br>Tres');
  });
  it('escapa el HTML de todos los campos', async () => {
    await call({ ...valid, name: '<b>"Ana"</b>', email: "a'&b@example.com", message: '<img src=x onerror=alert(1)> & <script>' });
    const { html } = resend.state.sent[0]!.body;
    expect(html).not.toMatch(/<(img|script|b)\b/);
    expect(html).toContain('&#60;img src=x onerror=alert(1)&#62; &#38; &#60;script&#62;');
    expect(html).toContain('a&#39;&#38;b@example.com');
  });
  it('no permite inyectar cabeceras desde el nombre', async () => {
    await call({ ...valid, name: 'Ana\r\nBcc: otra@example.com' });
    expect(resend.state.sent[0]!.body.subject).toBe('Portafolio: mensaje de Ana Bcc: otra@example.com');
  });
  it('usa la misma clave al reintentar y otra si cambia el mensaje', async () => {
    await call(valid);
    await call(valid);
    await call({ ...valid, message: 'Otro' });
    const keys = resend.state.sent.map((s) => s.key);
    expect(keys[0]).toMatch(/^contact-[0-9a-f]{64}$/);
    expect(keys[1]).toBe(keys[0]);
    expect(keys[2]).not.toBe(keys[0]);
  });
});

describe('entradas rechazadas', () => {
  it.each([
    ['sin nombre', { ...valid, name: '  ' }],
    ['sin mensaje', { ...valid, message: '\n\n' }],
    ['correo no válido', { ...valid, email: 'ana@example' }],
    ['dos destinatarios', { ...valid, email: 'a@example.com,b@example.com' }],
    ['correo con salto de línea', { ...valid, email: 'a@example.com\nBcc:b@example.com' }],
    ['tipo inesperado', { ...valid, name: { toString: 'x' } }],
    ['nombre largo', { ...valid, name: 'a'.repeat(81) }],
    ['mensaje largo', { ...valid, message: 'a'.repeat(4001) }],
    ['null', null],
    ['JSON roto', '{"name":'],
  ])('%s: 400', async (_, body) => {
    expect(await call(body)).toEqual({ status: 400, body: { ok: false, error: 'invalid' } });
    expect(resend.state.sent).toEqual([]);
  });
  it('acepta 4000 caracteres de varios bytes', async () => {
    expect((await call({ ...valid, message: '日'.repeat(4000) })).status).toBe(200);
  });
  it('corta un cuerpo enorme, también sin Content-Length', async () => {
    expect((await call({ ...valid, extra: 'a'.repeat(30_000) })).status).toBe(413);
    let pulled = 0;
    const stream = new ReadableStream({ pull(c) { pulled++; c.enqueue(new Uint8Array(10_000)); } });
    const endless = new Request('https://sitio.test/api/contact', { method: 'POST', headers: { origin: 'https://sitio.test', 'content-type': 'application/json' }, body: stream, duplex: 'half' } as RequestInit);
    expect((await POST(endless)).status).toBe(413);
    expect(pulled).toBeLessThan(6);
  });
  it('exige JSON y el mismo origen', async () => {
    expect((await call(valid, { 'content-type': 'text/plain' })).status).toBe(400);
    for (const origin of ['https://otro.test', 'null', '']) expect((await call(valid, { origin })).status).toBe(403);
    expect((await call(valid, { origin: 'https://dominio.app', 'x-forwarded-host': 'dominio.app' })).status).toBe(200);
  });
});

describe('abuso', () => {
  it('finge éxito ante el campo trampa y no envía', async () => {
    expect(await call({ ...valid, website: 'http://spam' })).toEqual({ status: 200, body: { ok: true } });
    expect(resend.state.sent).toEqual([]);
  });
  it('responde 429 al superar el límite', async () => {
    limit.check.mockResolvedValue({ rateLimited: true });
    expect(await call(valid)).toEqual({ status: 429, body: { ok: false, error: 'too_many' } });
    expect(resend.state.sent).toEqual([]);
  });
  it.each([['regla ausente', () => Promise.resolve({ rateLimited: false, error: 'not-found' })], ['sin respuesta', () => Promise.reject(new DOMException('x', 'TimeoutError'))]])(
    'no envía sin límite activo: %s', async (_, result) => {
      limit.check.mockImplementation(result);
      expect((await call(valid)).status).toBe(503);
      expect(resend.state.sent).toEqual([]);
    });
});

describe('fallos internos', () => {
  it('da un error genérico y no registra datos personales', async () => {
    resend.state.fail = true;
    expect(await call({ ...valid, message: 'texto privado' })).toEqual({ status: 503, body: { ok: false, error: 'unavailable' } });
    expect(logs.mock.calls).toEqual([['[contact] resend: validation_error']]);
  });
  it('no revela qué variable falta', async () => {
    vi.stubEnv('RESEND_API_KEY', '');
    expect(await call(valid)).toEqual({ status: 503, body: { ok: false, error: 'unavailable' } });
    expect(logs.mock.calls).toEqual([['[contact] not_configured']]);
  });
});
