import { CheckCircle2, Star } from 'lucide-react';

// ── Brand (mismos tokens que LandingPage.tsx / AnfitrionesCursosPage.tsx) ──────
const C = {
  navy:   '#1F3A5F',
  orange: '#F97316',
  cream:  '#FFF8F2',
  muted:  '#6b7280',
  white:  '#ffffff',
} as const;

const REVIEW_LINK = 'https://g.page/r/CTD1OFkee89TEBI/review';
const WA_LINK = 'https://wa.me/524421851478?text=Hola%2C%20tengo%20una%20duda%20con%20mi%20compra';

export default function Gracias() {
  return (
    <div style={{
      background: C.cream, minHeight: '100dvh',
      fontFamily: "'Inter', system-ui, sans-serif", color: '#374151',
      display: 'flex', flexDirection: 'column',
    }}>
      <link
        href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@700;800&family=Inter:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      <header style={{ padding: '28px 24px', textAlign: 'center' }}>
        <img
          src="/logo-coanfitriones.png"
          alt="Coanfitriones México"
          style={{ height: '40px', objectFit: 'contain', margin: '0 auto' }}
          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
        />
      </header>

      <main style={{ flex: 1, display: 'flex', alignItems: 'center', padding: '20px 24px 60px' }}>
        <div style={{ maxWidth: '480px', margin: '0 auto', width: '100%' }}>
          <section style={{
            background: 'white', borderRadius: '24px',
            boxShadow: '0 20px 60px rgba(31,58,95,0.12)',
            padding: '44px 32px', textAlign: 'center',
          }}>
            <div style={{
              width: '64px', height: '64px', borderRadius: '50%',
              background: 'rgba(34,197,94,0.12)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 22px',
            }}>
              <CheckCircle2 size={32} color="#22c55e" />
            </div>

            <h1 style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: 'clamp(24px, 5vw, 30px)', fontWeight: 800,
              color: C.navy, margin: 0, lineHeight: 1.2,
            }}>
              ¡Gracias por tu compra!
            </h1>
            <p style={{ color: C.muted, fontSize: '16px', margin: '16px 0 0', lineHeight: 1.7 }}>
              Tu compra fue exitosa. En los próximos minutos vas a recibir un correo con tu acceso.
            </p>
            <p style={{
              color: C.muted, fontSize: '14px', margin: '18px 0 0',
              paddingTop: '18px', borderTop: '1px solid #e5e7eb',
            }}>
              Si no lo ves en unos minutos, revisa tu carpeta de spam o promociones.
            </p>

            <div style={{ marginTop: '22px', paddingTop: '20px', borderTop: '1px solid #e5e7eb' }}>
              <p style={{ color: C.muted, fontSize: '15px', margin: '0 0 14px' }}>
                ¿Nos regalas 30 segundos? Ayuda a que más anfitriones y co-anfitriones nos encuentren.
              </p>
              <a
                href={REVIEW_LINK}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '8px',
                  background: C.orange, color: C.white,
                  fontWeight: 700, fontSize: '15px', padding: '14px 26px',
                  borderRadius: '999px', textDecoration: 'none',
                  boxShadow: '0 10px 26px rgba(249,115,22,0.35)',
                  transition: 'transform 160ms ease-out',
                }}
                onMouseDown={(e) => (e.currentTarget.style.transform = 'scale(0.97)')}
                onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
              >
                <Star size={16} fill={C.white} /> Dejar una reseña
              </a>
            </div>

            <p style={{ marginTop: '16px', fontSize: '14px', color: C.muted }}>
              ¿Dudas con tu acceso?{' '}
              <a
                href={WA_LINK}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: C.orange, fontWeight: 600, textDecoration: 'none' }}
              >
                Escríbenos por WhatsApp
              </a>
            </p>
          </section>
        </div>
      </main>

      <footer style={{ background: '#0f1f38', padding: '32px 24px', textAlign: 'center' }}>
        <div style={{ fontSize: '13px', fontWeight: 700, color: 'white', marginBottom: '4px' }}>Hospitalidad Digital</div>
        <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)' }}>rp@coanfitrionesmexico.com.mx</div>
      </footer>
    </div>
  );
}
