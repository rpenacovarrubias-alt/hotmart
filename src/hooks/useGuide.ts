import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { decodeGuide } from '../utils/guideShare';
import type { WelcomeGuide } from '../types';

// Única forma de cargar una guía por URL (vista interactiva y PDF), en este orden:
//  1. Admin: la guía está en su navegador.
//  2. Enlaces antiguos: viene codificada en ?d=.
//  3. Huésped con link corto: se pide al servidor por id corto.
export function useGuide() {
  const { id = '' } = useParams();
  const [searchParams] = useSearchParams();
  const { guides } = useApp();
  const encoded = searchParams.get('d');
  const [fetched, setFetched] = useState<{ id: string; guide: WelcomeGuide | null } | null>(null);

  const stored = guides.find(g => g.id === id);
  const needsFetch = !stored && !encoded && !!id;

  useEffect(() => {
    if (!needsFetch) return;
    let active = true;
    fetch(`/api/guide?id=${encodeURIComponent(id)}`)
      .then(r => (r.ok ? r.json() : Promise.reject(new Error('not found'))))
      .then(d => { if (active) setFetched({ id, guide: d.guide }); })
      .catch(() => { if (active) setFetched({ id, guide: null }); });
    return () => { active = false; };
  }, [needsFetch, id]);

  const result = fetched?.id === id ? fetched : null;
  return {
    guide: stored ?? (encoded ? decodeGuide(encoded) : null) ?? result?.guide ?? null,
    loading: needsFetch && !result,
    // Invitado = cualquiera que no tenga la guía en su navegador.
    isSharedLink: !stored,
    // Conserva el id de la URL (no guide.id, que solo existe en el navegador del admin).
    pdfPath: `/guias/${encodeURIComponent(id)}/pdf${encoded ? `?d=${encodeURIComponent(encoded)}` : ''}`,
  };
}
