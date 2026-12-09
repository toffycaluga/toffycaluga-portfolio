import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';

export interface Sent { body: Record<string, string>; key: string | undefined; auth: string | undefined }

/** Servidor local que hace de Resend. El SDK real le habla por HTTP; ningún correo sale del equipo. */
export async function startFakeResend() {
  const state = { sent: [] as Sent[], fail: false };
  const server = createServer(async (req, res) => {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    res.setHeader('content-type', 'application/json');
    if (state.fail) {
      res.statusCode = 422;
      res.end(JSON.stringify({ name: 'validation_error', statusCode: 422, message: 'secreto: ana@example.com' }));
      return;
    }
    state.sent.push({ body: JSON.parse(raw), key: req.headers['idempotency-key'] as string | undefined, auth: req.headers.authorization });
    res.end(JSON.stringify({ id: 'demo' }));
  });
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  return { state, url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, close: () => server.close() };
}
