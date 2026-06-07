import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

const IcoDownload = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" width={12} height={12}><path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M2.5 13.5h11"/></svg>
const IcoSpark = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" width={13} height={13}><path d="M8 2.5 9.3 6.7 13.5 8l-4.2 1.3L8 13.5 6.7 9.3 2.5 8l4.2-1.3Z"/></svg>

const STATE_MAP: Record<string, { bg: string; color: string; border: string; label: string }> = {
  draft:     { bg: 'rgba(232,222,205,0.10)', color: '#cdc4ad', border: 'rgba(232,222,205,0.30)', label: 'BORRADOR' },
  ready:     { bg: 'rgba(212,176,106,0.18)', color: '#d4b06a', border: 'rgba(212,176,106,0.45)', label: 'LISTO' },
  published: { bg: 'rgba(126,162,122,0.22)', color: '#a9c6a5', border: 'rgba(126,162,122,0.55)', label: 'PUBLICADO' },
}

const TONES = [
  'linear-gradient(180deg,#3a2a1d 0%,#1a1310 100%)',
  'linear-gradient(180deg,#2a2418 0%,#0f0c08 100%)',
  'linear-gradient(180deg,#3b2f1f 0%,#1c1610 100%)',
  'linear-gradient(180deg,#1d2a1f 0%,#0e1610 100%)',
  'linear-gradient(180deg,#2a1d1d 0%,#150c0c 100%)',
  'linear-gradient(180deg,#3a3220 0%,#1a1810 100%)',
  'linear-gradient(180deg,#2f2538 0%,#181222 100%)',
  'linear-gradient(180deg,#2a2a1a 0%,#15150c 100%)',
]

export default async function BibliotecaPage() {
  const supabase = await createClient()
  const { data: pieces } = await supabase
    .from('content_pieces')
    .select('*, properties(name_es)')
    .order('created_at', { ascending: false })

  const total = pieces?.length || 0
  const thisMonth = pieces?.filter(p => {
    const d = new Date(p.created_at)
    const now = new Date()
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }).length || 0

  const StateBadge = ({ s }: { s: string }) => {
    const m = STATE_MAP[s] || STATE_MAP.draft
    return (
      <span style={{
        padding: '3px 9px', borderRadius: 999,
        background: m.bg, color: m.color, border: `1px solid ${m.border}`,
        fontSize: 9.5, letterSpacing: '.18em', fontWeight: 600,
      }}>{m.label}</span>
    )
  }

  const filters = [
    { l: 'Todo', n: total, active: true },
    { l: 'Instagram', n: pieces?.filter(p => p.format?.includes('1:1')).length || 0 },
    { l: 'Stories', n: pieces?.filter(p => p.format?.includes('9:16')).length || 0 },
    { l: 'Reels', n: pieces?.filter(p => p.format?.includes('Reel')).length || 0 },
    { l: 'Listos', n: pieces?.filter(p => p.status === 'ready').length || 0 },
    { l: 'Borradores', n: pieces?.filter(p => p.status === 'draft').length || 0 },
  ]

  const displayPieces = pieces && pieces.length > 0 ? pieces : [
    { id: '1', format: 'Instagram · 1:1', status: 'ready',     title: 'Una casa que mira al lago',           properties: { name_es: 'Casa Lavanda' },      created_at: new Date().toISOString() },
    { id: '2', format: 'Story · 9:16',    status: 'published', title: 'La luz de las tres de la tarde',      properties: { name_es: 'Villa Marsella' },     created_at: new Date().toISOString() },
    { id: '3', format: 'Instagram · 1:1', status: 'ready',     title: 'Un patio que recuerda Sevilla',       properties: { name_es: 'Casa Ribera' },        created_at: new Date().toISOString() },
    { id: '4', format: 'Story · 9:16',    status: 'draft',     title: 'Vivir corto, vivir alto',             properties: { name_es: 'Loft del Carmen' },    created_at: new Date().toISOString() },
  ]

  const btnSm = {
    width: 26, height: 26,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid var(--ss-line)', borderRadius: 7,
    background: '#ffffff', cursor: 'pointer', fontSize: 13,
  } as React.CSSProperties

  return (
    <div className="ss-main-inner" style={{ padding: '28px 38px 22px' }}>
      <div className="ss-crumbs"><span className="here">Mi biblioteca</span></div>

      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 18 }}>
        <div>
          <h1 className="ss-h1" style={{ fontSize: 42 }}>
            {thisMonth > 0 ? <>{thisMonth} piezas <em>creadas este mes.</em></> : <>Tu <em>biblioteca.</em></>}
          </h1>
          <p className="ss-sub" style={{ marginTop: 6 }}>Todo lo que has generado con la IA. Edita, descarga o publica directo.</p>
        </div>
        <a href="/crear" className="ss-btn ss-btn-dark">
          {IcoSpark}
          Crear pieza nueva
        </a>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
        {filters.map((t, i) => (
          <span key={i} className={'ss-chip' + (t.active ? ' is-on' : '')}>
            {t.l} <span style={{ opacity: .55, marginLeft: 6 }}>{t.n}</span>
          </span>
        ))}
      </div>

      {displayPieces.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--ss-muted)' }}>
          <p style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 22, marginBottom: 12 }}>La biblioteca está vacía.</p>
          <p style={{ fontSize: 13, marginBottom: 24 }}>Crea tu primera pieza desde el módulo de IA.</p>
          <a href="/crear" className="ss-btn ss-btn-dark">{IcoSpark} Crear primera pieza</a>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
          {displayPieces.map((p, i) => (
            <div key={p.id} style={{ background: '#fbf7ec', border: '1px solid var(--ss-line)', borderRadius: 14, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div style={{ position: 'relative', aspectRatio: '1 / 1', background: TONES[i % TONES.length] }}>
                <div style={{
                  position: 'absolute', left: 10, top: 10,
                  padding: '3px 8px', borderRadius: 6,
                  background: 'rgba(11,17,23,0.55)', color: 'var(--ss-cream)',
                  fontSize: 9.5, letterSpacing: '.12em', backdropFilter: 'blur(4px)',
                }}>{p.format}</div>
                <div style={{ position: 'absolute', right: 10, top: 10 }}>
                  <StateBadge s={p.status} />
                </div>
                {p.title && (
                  <div style={{
                    position: 'absolute', left: 12, bottom: 12, right: 12,
                    padding: '8px 12px', borderRadius: 8,
                    background: 'rgba(11,17,23,0.55)', backdropFilter: 'blur(4px)',
                    color: 'var(--ss-cream)',
                    fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 14, lineHeight: 1.15,
                  }}>{p.title}</div>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px' }}>
                <div>
                  <div style={{ fontSize: 13, color: 'var(--ss-ink)', fontWeight: 500 }}>
                    {(p as any).properties?.name_es || 'Sin propiedad'}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--ss-muted)' }}>
                    {new Date(p.created_at).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button style={btnSm}><span style={{ display: 'inline-flex', color: 'var(--ss-ink-soft)' }}>{IcoDownload}</span></button>
                  <button style={btnSm}>···</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
