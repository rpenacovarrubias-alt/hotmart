import type { VercelRequest, VercelResponse } from '@vercel/node';

// Las guías compartidas viven en la base del hub (tabla shared_guides), que ya expone
// este endpoint. Se reenvía para no darle a la tienda acceso directo a esa base.
const HUB_GUIDE_API = 'https://hub.coanfitrionesmexico.com.mx/api/guide';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'método no permitido' });
  }
  try {
    const upstream = req.method === 'POST'
      ? await fetch(HUB_GUIDE_API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(req.body ?? {}),
          signal: AbortSignal.timeout(15000),
        })
      : await fetch(`${HUB_GUIDE_API}?id=${encodeURIComponent(String(req.query.id || ''))}`, {
          signal: AbortSignal.timeout(15000),
        });
    return res.status(upstream.status).json(await upstream.json());
  } catch {
    return res.status(502).json({ error: 'servicio de guías no disponible' });
  }
}
