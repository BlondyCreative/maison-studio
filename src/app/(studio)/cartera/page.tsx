import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function CarteraPage() {
  const supabase = await createClient()
  const { data: properties } = await supabase
    .from('properties')
    .select('*')
    .order('updated_at', { ascending: false })

  const IcoPlus = (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" width={13} height={13}>
      <path d="M8 3v10M3 8h10"/>
    </svg>
  )

  const statusLabel: Record<string, string> = {
    published: 'Publicada',
    draft: 'En edición',
    reserved: 'Reservada',
  }
  const statusColor: Record<string, string> = {
    published: '#7ea27a',
    draft: '#d4b06a',
    reserved: '#c46d4a',
  }

  const tones = ['#d4b06a', '#7ea27a', '#a77f5a', '#c46d4a', '#8a6a30', '#3b5a3a']

  return (
    <div className="ss-main-inner" style={{ padding: '28px 38px' }}>
      <div className="ss-crumbs">
        <span>Mi cartera</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 className="ss-h1" style={{ fontSize: 42 }}>Mi <em>cartera.</em></h1>
          <p className="ss-sub" style={{ marginTop: 6 }}>Todas las propiedades del estudio. Edita, publica o marca como reservada.</p>
        </div>
        <Link href="/cartera/nueva" className="ss-btn ss-btn-dark">
          {IcoPlus}
          Añadir propiedad
        </Link>
      </div>

      {properties && properties.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
          {properties.map((p, i) => (
            <Link key={p.id} href={`/cartera/${p.id}`} style={{ textDecoration: 'none' }}>
              <div className="ss-card" style={{ padding: 0, overflow: 'hidden', cursor: 'pointer', transition: 'transform .15s', display: 'block' }}>
                <div style={{
                  height: 140,
                  background: `linear-gradient(135deg, ${tones[i % tones.length]}, #2a2218)`,
                  position: 'relative',
                  overflow: 'hidden',
                }}>
                  {p.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.image_url}
                      alt={p.name_es || p.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  )}
                  <span style={{
                    position: 'absolute', right: 10, top: 10,
                    padding: '3px 9px', borderRadius: 999,
                    background: 'rgba(11,17,23,0.6)', backdropFilter: 'blur(4px)',
                    color: statusColor[p.status] || '#d4b06a',
                    fontSize: 10, letterSpacing: '.18em',
                    border: `1px solid ${statusColor[p.status] || '#d4b06a'}44`,
                    fontWeight: 600,
                  }}>
                    {statusLabel[p.status] || p.status}
                  </span>
                </div>
                <div style={{ padding: '16px 18px' }}>
                  <div style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 20, color: 'var(--ss-ink)', marginBottom: 4 }}>
                    {p.name_es || p.name}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--ss-muted)' }}>
                    {p.zone} · {p.type}
                  </div>
                  {p.price && (
                    <div style={{ fontSize: 12, color: 'var(--ss-ink-soft)', marginTop: 6, fontFamily: 'var(--mono)' }}>
                      {p.currency} {Number(p.price).toLocaleString()}
                    </div>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--ss-muted)' }}>
          <p style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 22, marginBottom: 12 }}>
            Aún no hay propiedades.
          </p>
          <p style={{ fontSize: 13, marginBottom: 24 }}>Añade la primera para empezar a editar.</p>
          <Link href="/cartera/nueva" className="ss-btn ss-btn-dark">
            {IcoPlus}
            Añadir propiedad
          </Link>
        </div>
      )}
    </div>
  )
}
