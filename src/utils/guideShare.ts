import type { WelcomeGuide } from '../types';

// UTF-8-safe base64 encode/decode (handles Spanish characters, etc.)
function toBase64(str: string): string {
  return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, p1) =>
    String.fromCharCode(parseInt(p1, 16))
  ));
}

function fromBase64(b64: string): string {
  return decodeURIComponent(
    atob(b64).split('').map(c =>
      '%' + c.charCodeAt(0).toString(16).padStart(2, '0')
    ).join('')
  );
}

export function encodeGuide(guide: WelcomeGuide): string {
  return toBase64(JSON.stringify(guide));
}

export function decodeGuide(encoded: string): WelcomeGuide | null {
  try {
    return JSON.parse(fromBase64(encoded)) as WelcomeGuide;
  } catch {
    return null;
  }
}

// Link corto propio: guarda la guía en el servidor y devuelve /guia/<id-corto>.
// Sin acortadores externos. Requiere el endpoint /api/guide + Postgres.
export async function generateShareUrl(guide: WelcomeGuide): Promise<string> {
  const resp = await fetch('/api/guide', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ guide }),
  });
  if (!resp.ok) throw new Error('No se pudo crear el enlace corto');
  const { id } = (await resp.json()) as { id: string };
  return `${window.location.origin}/guia/${id}`;
}

// El anuncio se guarda a veces con https:// (importado) y a veces sin él (capturado a mano).
export function airbnbHref(url: string | undefined): string {
  const bare = (url ?? '').trim().replace(/^(https?:\/\/)+/i, '');
  return bare ? `https://${bare}` : '';
}
