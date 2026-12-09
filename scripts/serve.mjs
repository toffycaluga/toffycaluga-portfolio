// Sirve dist/ con las cabeceras y redirecciones de vercel.json y con compresión.
// Es para pruebas y Lighthouse: imita a Vercel, pero no lo sustituye.
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

const root = join(import.meta.dirname, '..', 'dist');
const { headers, redirects } = JSON.parse(readFileSync(join(root, '..', 'vercel.json'), 'utf8'));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.pdf': 'application/pdf' };
const full = (pattern) => new RegExp(`^${pattern}$`);
const cache = new Map();

function encode(file, body, accept) {
  if (!/\.(html|css|js|json|xml|txt)$/.test(file)) return { body };
  const encoding = /\bbr\b/.test(accept) ? 'br' : /\bgzip\b/.test(accept) ? 'gzip' : undefined;
  if (!encoding) return { body };
  const key = `${encoding}:${file}`;
  if (!cache.has(key)) cache.set(key, encoding === 'br' ? brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }) : gzipSync(body));
  return { body: cache.get(key), encoding };
}

const port = Number(process.env.PORT ?? 4321);
createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  for (const rule of headers) if (full(rule.source).test(pathname)) for (const h of rule.headers) res.setHeader(h.key, h.value);
  const redirect = redirects.find((r) => full(r.source).test(pathname) && (r.has ?? []).every((h) => full(h.value).test(req.headers[h.key] ?? '')));
  if (redirect) { res.writeHead(307, { Location: redirect.destination }).end(); return; }

  let status = 200;
  let file = normalize(join(root, decodeURIComponent(pathname)));
  if (!file.startsWith(root)) { res.writeHead(400).end(); return; }
  if (!extname(file)) file = join(file, 'index.html');
  let raw;
  try { raw = await readFile(file); } catch { status = 404; file = join(root, '404.html'); raw = await readFile(file); }

  res.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
  if (!res.hasHeader('Cache-Control')) res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
  if (range && status === 200) { // Safari y WebKit piden el audio por partes
    const start = Number(range[1]);
    const end = Math.min(range[2] ? Number(range[2]) : raw.length - 1, raw.length - 1);
    res.writeHead(206, { 'Content-Range': `bytes ${start}-${end}/${raw.length}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1 }).end(raw.subarray(start, end + 1));
    return;
  }
  const { body, encoding } = encode(file, raw, req.headers['accept-encoding'] ?? '');
  if (encoding) { res.setHeader('Content-Encoding', encoding); res.setHeader('Vary', 'Accept-Encoding'); }
  res.writeHead(status, { 'Content-Length': body.length }).end(body);
}).listen(port, () => console.log(`http://localhost:${port}`));
