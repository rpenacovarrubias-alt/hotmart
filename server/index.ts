// Servidor de producción para EasyPanel (reemplaza las Serverless Functions de Vercel).
// Sin Express a propósito: los handlers de api/*.ts solo usan req.query/body/headers/method
// y res.status/json/setHeader, que se cubren con ~40 líneas de shim.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import type { VercelRequest, VercelResponse } from '@vercel/node';

import airbnbReviews from '../api/airbnb-reviews.js';
import guide from '../api/guide.js';
import importAirbnb from '../api/import-airbnb.js';
import landingReviews from '../api/landing-reviews.js';
import scrapeReviews from '../api/scrape-reviews.js';

type Handler = (req: VercelRequest, res: VercelResponse) => unknown;

// ponytail: lista manual — si agregas un archivo a api/, agrégalo aquí también.
const ROUTES: Record<string, Handler> = {
  '/api/airbnb-reviews': airbnbReviews,
  '/api/guide': guide,
  '/api/import-airbnb': importAirbnb,
  '/api/landing-reviews': landingReviews,
  '/api/scrape-reviews': scrapeReviews,
};

const MAX_BODY = 10 * 1024 * 1024; 
const PORT = Number(process.env.PORT) || 3000;
const DIST = path.resolve(process.cwd(), 'dist');

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.pdf': 'application/pdf',
  '.map': 'application/json', '.txt': 'text/plain',
};

function readBody(req: http.IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on('data', (c: Buffer) => {
      size += c.length;
      if (size > MAX_BODY) { reject(new Error('body demasiado grande')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function runApi(handler: Handler, req: http.IncomingMessage, res: http.ServerResponse, url: URL) {
  const query: Record<string, string | string[]> = {};
  url.searchParams.forEach((v, k) => {
    const prev = query[k];
    query[k] = prev === undefined ? v : Array.isArray(prev) ? [...prev, v] : [prev, v];
  });
  const raw = await readBody(req);
  const ctype = req.headers['content-type'] || '';
  let body: unknown = undefined;
  if (raw.length) {
    const text = raw.toString('utf-8');
    if (ctype.includes('application/json')) {
      try { body = JSON.parse(text); } catch { res.statusCode = 400; res.end('JSON inválido'); return; }
    } else body = text;
  }
  const vreq = Object.assign(req, { query, body }) as unknown as VercelRequest;
  const vres = res as unknown as VercelResponse & Record<string, unknown>;
  vres.status = (code: number) => { res.statusCode = code; return vres; };
  vres.json = (data: unknown) => {
    if (!res.getHeader('Content-Type')) res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(data));
    return vres;
  };
  vres.send = (data: unknown) => {
    if (typeof data === 'object' && data !== null && !Buffer.isBuffer(data)) return vres.json(data);
    res.end(data as string | Buffer);
    return vres;
  };
  await handler(vreq, vres);
  if (!res.writableEnded) res.end(); // handlers que solo hacen status() sin cerrar
}

function serveStatic(res: http.ServerResponse, pathname: string) {
  let file = path.join(DIST, path.normalize(pathname).replace(/^(\.\.[/\\])+/, ''));
  if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    file = path.join(DIST, 'index.html'); // fallback SPA (equivale al rewrite de vercel.json)
  }
  const ext = path.extname(file).toLowerCase();
  const isAsset = file.includes(`${path.sep}assets${path.sep}`);
  res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
  res.setHeader('Cache-Control', isAsset ? 'public, max-age=31536000, immutable' : 'no-cache');
  fs.createReadStream(file).on('error', () => res.end()).pipe(res);
}

http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  try {
    if (url.pathname === '/health') { res.end('ok'); return; }
    if (url.pathname.startsWith('/api/')) {
      const handler = ROUTES[url.pathname.replace(/\/$/, '')];
      if (!handler) { res.statusCode = 404; res.end('Not found'); return; }
      await runApi(handler, req, res, url);
      return;
    }
    serveStatic(res, decodeURIComponent(url.pathname));
  } catch (err) {
    console.error('[server]', req.method, url.pathname, err);
    if (!res.headersSent) { res.statusCode = 500; res.end('Error interno'); }
    else res.end();
  }
}).listen(PORT, () => console.log(`hotmart escuchando en :${PORT}`));
