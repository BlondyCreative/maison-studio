import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

interface Piece {
  id: string
  title: string | null
  image_url: string | null
  format: string | null
  status: string
  created_at: string
}

export default async function InicioPage() {
  const supabase = await createClient()

  const [{ data: properties }, { data: pieces }] = await Promise.all([
    supabase
      .from('properties')
      .select('id, name_es, zone, type, status, image_url, updated_at')
      .order('updated_at', { ascending: false }),
    supabase
      .from('content_pieces')
      .select('id, title, image_url, format, status, created_at')
      .order('created_at', { ascending: false }),
  ])

  const list = (properties ?? []) as { id: string; name_es: string; zone: string; type: string; status: string; image_url: string }[]
  const allPieces = (pieces ?? []) as Piece[]

  const activeCount = list.filter(p => p.status === 'published').length
  const editingCount = list.filter(p => p.status === 'draft').length

  const now = new Date()
  const piecesThisMonth = allPieces.filter(p => {
    const d = new Date(p.created_at)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }).length
  const recentPieces = allPieces.slice(0, 4)

  const IcoPlus = (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" width={14} height={14}>
      <path d="M8 3v10M3 8h10"/>
    </svg>
  )
  const IcoSpark = (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" width={14} height={14}>
      <path d="M8 2.5 9.3 6.7 13.5 8l-4.2 1.3L8 13.5 6.7 9.3 2.5 8l4.2-1.3Z"/>
    </svg>
  )
  const IcoGrid = (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width={14} height={14}>
      <rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/>
      <rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/>
    </svg>
  )
  const IcoBook = (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width={14} height={14}>
      <path d="M2.5 3.5h4a2 2 0 0 1 2 2v7a1.5 1.5 0 0 0-1.5-1.5h-4.5Z"/>
      <path d="M13.5 3.5h-4a2 2 0 0 0-2 2v7a1.5 1.5 0 0 1 1.5-1.5h4.5Z"/>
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

  const quickActions = [
    { href: '/cartera/nueva', icon: IcoPlus,  tone: '#d4b06a', t: 'Añadir propiedad',   s: 'Crea una casa nueva en tu cartera' },
    { href: '/crear',         icon: IcoSpark, tone: '#7ea27a', t: 'Crear contenido con IA', s: 'Copy + vista previa para redes' },
    { href: '/cartera',       icon: IcoGrid,  tone: '#a77f5a', t: 'Ver mi cartera',     s: 'Edita, publica o reserva casas' },
    { href: '/biblioteca',    icon: IcoBook,  tone: '#c46d4a', t: 'Mi biblioteca',      s: 'Tus piezas generadas' },
  ]

  return (
    <div className="ss-main-inner" style={{ padding: '30px 40px 36px' }}>
      <div className="ss-crumbs">
        <span>Maison Studio</span><span className="sep">·</span><span className="here">Inicio</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: 11, letterSpacing: '.22em', textTransform: 'uppercase', color: 'var(--ss-gold-2)', marginBottom: 8 }}>
            Bienvenida
          </p>
          {editingCount > 0 ? (
            <>
              <h1 className="ss-h1">Hoy hay <em>{editingCount} {editingCount === 1 ? 'casa' : 'casas'}</em> esperando</h1>
              <h1 className="ss-h1" style={{ marginTop: -6 }}>tu mano editorial.</h1>
            </>
          ) : list.length > 0 ? (
            <>
              <h1 className="ss-h1">Tu cartera está</h1>
              <h1 className="ss-h1" style={{ marginTop: -6 }}><em>al día.</em></h1>
            </>
          ) : (
            <>
              <h1 className="ss-h1">Tu estudio está</h1>
              <h1 className="ss-h1" style={{ marginTop: -6 }}><em>listo para empezar.</em></h1>
            </>
          )}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link href="/cartera/nueva" className="ss-btn ss-btn-dark">Añadir propiedad</Link>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginTop: 26 }}>
        {[
          { k: 'Activas',        v: activeCount,     n: activeCount === 1 ? 'casa publicada' : 'casas publicadas' },
          { k: 'En edición',     v: editingCount,    n: 'pendientes' },
          { k: 'Piezas creadas', v: piecesThisMonth, n: 'este mes' },
          { k: 'Idiomas',        v: '3',             n: 'ES · EN · FR' },
        ].map((s, i) => (
          <div key={i} className="ss-card" style={{ padding: '18px 20px' }}>
            <div style={{ fontSize: 10.5, letterSpacing: '.22em', textTransform: 'uppercase', color: 'var(--ss-muted)' }}>{s.k}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 6 }}>
              <span style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 38, lineHeight: 1 }}>{s.v}</span>
              <span style={{ fontSize: 12, color: 'var(--ss-muted)' }}>{s.n}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Two cols */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.55fr 1fr', gap: 16, marginTop: 16 }}>
        {/* Left: quick actions + recent */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Quick actions */}
          <div className="ss-card">
            <div className="ss-card-h">
              <div>
                <h3 className="t">¿Qué hacemos hoy?</h3>
                <p className="s">Accesos rápidos a tus tareas más usadas.</p>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {quickActions.map((a, i) => (
                <Link key={i} href={a.href} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div style={{
                    display: 'flex', alignItems: 'flex-start', gap: 12,
                    padding: '14px 16px',
                    background: '#fbf7ec', border: '1px solid var(--ss-line)', borderRadius: 12,
                  }}>
                    <span style={{
                      width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      background: `${a.tone}22`, color: a.tone, border: `1px solid ${a.tone}55`,
                    }}>{a.icon}</span>
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--ss-ink)' }}>{a.t}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--ss-muted)', marginTop: 2 }}>{a.s}</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Recent properties */}
          <div className="ss-card">
            <div className="ss-card-h">
              <div>
                <h3 className="t">Lo último de tu cartera</h3>
                <p className="s">Tus propiedades más recientes.</p>
              </div>
              <Link href="/cartera" className="ss-btn">Ver todo</Link>
            </div>
            {list.length === 0 ? (
              <div style={{
                border: '1px dashed rgba(28,38,48,0.18)', borderRadius: 10,
                padding: '28px 16px', textAlign: 'center', color: 'var(--ss-muted)',
              }}>
                <p style={{ fontSize: 13, marginBottom: 12 }}>Aún no hay casas. Añade la primera con su información e imagen.</p>
                <Link href="/cartera/nueva" className="ss-btn ss-btn-dark">{IcoPlus} Añadir propiedad</Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {list.slice(0, 5).map((p, i) => (
                  <Link key={p.id} href={`/cartera/${p.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div style={{
                      display: 'grid', gridTemplateColumns: '42px 1fr 150px 22px',
                      alignItems: 'center', gap: 14,
                      padding: '12px 14px',
                      background: '#fbf7ec', border: '1px solid var(--ss-line)', borderRadius: 12,
                    }}>
                      <div style={{
                        width: 42, height: 42, borderRadius: 8, overflow: 'hidden',
                        background: `linear-gradient(135deg, ${tones[i % tones.length]}, #2a2218)`,
                      }}>
                        {p.image_url && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.image_url} alt={p.name_es} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                        )}
                      </div>
                      <div>
                        <div style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 15 }}>{p.name_es || 'Sin nombre'}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--ss-muted)', marginTop: 2 }}>{[p.zone, p.type].filter(Boolean).join(' · ')}</div>
                      </div>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11.5 }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: statusColor[p.status] || '#d4b06a', display: 'inline-block' }}></span>
                        {statusLabel[p.status] || p.status}
                      </div>
                      <div style={{ color: 'var(--ss-muted)' }}>›</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right col — AI studio CTA */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="ss-card" style={{ padding: '20px 22px', background: '#0b1117', color: 'var(--ss-cream)', border: '1px solid #0b1117' }}>
            <div style={{ fontSize: 10.5, letterSpacing: '.22em', textTransform: 'uppercase', color: 'var(--ss-gold)', marginBottom: 8 }}>IA del estudio</div>
            <h3 style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 22, margin: '0 0 6px', color: 'var(--ss-cream)' }}>
              Crea contenido con el tono Maison.
            </h3>
            <p style={{ fontSize: 12.5, color: 'var(--ss-cream-dim)', margin: '0 0 14px', lineHeight: 1.5 }}>
              El asistente prepara copy y vistas previas para tus redes a partir de tus casas.
            </p>
            <Link href="/crear" className="ss-btn ss-btn-gold" style={{ padding: '10px 18px' }}>
              {IcoSpark}
              Crear post
            </Link>
          </div>

          {/* Últimas piezas creadas */}
          <div className="ss-card">
            <div className="ss-card-h">
              <div>
                <h3 className="t">Tus últimas piezas</h3>
                <p className="s">Lo más reciente que has creado.</p>
              </div>
              <Link href="/biblioteca" className="ss-btn">Ver todo</Link>
            </div>
            {recentPieces.length === 0 ? (
              <div style={{
                border: '1px dashed rgba(28,38,48,0.18)', borderRadius: 10,
                padding: '22px 16px', textAlign: 'center', color: 'var(--ss-muted)',
              }}>
                <p style={{ fontSize: 12.5, marginBottom: 12 }}>Aún no has creado piezas. Genera la primera con la IA.</p>
                <Link href="/crear" className="ss-btn ss-btn-dark">{IcoSpark} Crear post</Link>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {recentPieces.map((p, i) => (
                  <Link key={p.id} href="/biblioteca" style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div style={{
                      borderRadius: 10, overflow: 'hidden',
                      border: '1px solid var(--ss-line)', background: '#fbf7ec',
                    }}>
                      <div style={{
                        position: 'relative', aspectRatio: '1 / 1',
                        background: `linear-gradient(135deg, ${tones[i % tones.length]}, #2a2218)`,
                      }}>
                        {p.image_url && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.image_url} alt={p.title || 'pieza'} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                        )}
                        {p.status === 'published' && (
                          <span style={{
                            position: 'absolute', right: 6, top: 6,
                            padding: '2px 7px', borderRadius: 999, fontSize: 9, fontWeight: 600,
                            letterSpacing: '.12em', background: 'rgba(126,162,122,0.85)', color: '#fff',
                          }}>PUBLICADA</span>
                        )}
                      </div>
                      <div style={{ padding: '8px 10px' }}>
                        <div style={{ fontSize: 12, fontFamily: 'var(--serif)', fontStyle: 'italic', color: 'var(--ss-ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {p.title || 'Sin título'}
                        </div>
                        <div style={{ fontSize: 10.5, color: 'var(--ss-muted)', marginTop: 2 }}>
                          {new Date(p.created_at).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
