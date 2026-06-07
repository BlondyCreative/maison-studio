import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export default async function InicioPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: properties } = await supabase.from('properties').select('id, status').limit(100)
  const { data: content } = await supabase.from('content_pieces').select('id, created_at').limit(1000)

  const activeCount = properties?.filter(p => p.status === 'published').length ?? 42
  const editingCount = properties?.filter(p => p.status === 'draft').length ?? 4
  const piecesThisMonth = content?.filter(p => {
    const d = new Date(p.created_at)
    const now = new Date()
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }).length ?? 128

  const firstName = (user?.user_metadata?.full_name || 'Elena')?.split(' ')[0]

  const IcoPlus = (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" width={13} height={13}>
      <path d="M8 3v10M3 8h10"/>
    </svg>
  )
  const IcoSpark = (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" width={13} height={13}>
      <path d="M8 2.5 9.3 6.7 13.5 8l-4.2 1.3L8 13.5 6.7 9.3 2.5 8l4.2-1.3Z"/>
    </svg>
  )

  const pending = [
    { t: 'Casa Lavanda · Valle de Bravo',   st: 'Texto en revisión',    who: 'Karim',     time: 'hoy · 14:22', tone: '#d4b06a' },
    { t: 'Villa Marsella · Polanco 1102',   st: 'Traducción FR',        who: 'IA · Elena', time: 'hoy · 12:08', tone: '#7ea27a' },
    { t: 'Casa Ribera · San Ángel',         st: 'Fotos por aprobar',    who: 'Mauro',      time: 'ayer',         tone: '#a77f5a' },
    { t: 'Loft del Carmen · Roma Norte 84', st: 'Borrador de Instagram', who: 'Elena',      time: 'ayer',         tone: '#c46d4a' },
  ]

  const agenda = [
    { h: '10:00', t: 'Llamada con propietarios · Casa Lavanda' },
    { h: '12:30', t: 'Sesión foto · Villa Marsella' },
    { h: '16:00', t: 'Revisión editorial semanal' },
  ]

  return (
    <div className="ss-main-inner" style={{ padding: '30px 40px 36px' }}>
      <div className="ss-crumbs">
        <span>Maison Studio</span><span className="sep">·</span><span className="here">Inicio</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: 11, letterSpacing: '.22em', textTransform: 'uppercase', color: 'var(--ss-gold-2)', marginBottom: 8 }}>
            Buenas tardes, {firstName}
          </p>
          <h1 className="ss-h1">Hoy hay <em>{editingCount} casas</em> esperando</h1>
          <h1 className="ss-h1" style={{ marginTop: -6 }}>tu mano editorial.</h1>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="ss-btn ss-btn-ghost">Vista de equipo</button>
          <a href="/cartera/nueva" className="ss-btn ss-btn-dark">Añadir propiedad</a>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginTop: 26 }}>
        {[
          { k: 'Activas',       v: activeCount,    n: 'casas publicadas' },
          { k: 'En edición',    v: editingCount,   n: 'pendientes hoy' },
          { k: 'Piezas creadas',v: piecesThisMonth,n: 'este mes' },
          { k: 'Idiomas',       v: '3',            n: 'ES · EN · FR' },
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
        {/* Pending */}
        <div className="ss-card">
          <div className="ss-card-h">
            <div>
              <h3 className="t">Sobre tu mesa</h3>
              <p className="s">Fichas con cambios solicitados por el equipo.</p>
            </div>
            <a href="/cartera" className="ss-btn">Ver todo</a>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {pending.map((row, i) => (
              <div key={i} style={{
                display: 'grid', gridTemplateColumns: '50px 1fr 150px 100px 22px',
                alignItems: 'center', gap: 14,
                padding: '12px 14px',
                background: '#fbf7ec', border: '1px solid var(--ss-line)', borderRadius: 12,
              }}>
                <div style={{ width: 42, height: 42, borderRadius: 8, background: `linear-gradient(135deg, ${row.tone}, #2a2218)` }}></div>
                <div>
                  <div style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 15 }}>{row.t}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--ss-muted)', marginTop: 2 }}>Actualizado por {row.who}</div>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11.5 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: row.tone, display: 'inline-block' }}></span>
                  {row.st}
                </div>
                <div style={{ fontSize: 11, color: 'var(--ss-muted)' }}>{row.time}</div>
                <div style={{ color: 'var(--ss-muted)' }}>›</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right col */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="ss-card" style={{ padding: '20px 22px' }}>
            <div className="ss-card-h" style={{ marginBottom: 10 }}>
              <div>
                <h3 className="t">Agenda del estudio</h3>
                <p className="s">Lunes, 7 de junio</p>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {agenda.map((a, i) => (
                <div key={i} style={{
                  display: 'flex', gap: 14, alignItems: 'baseline', padding: '6px 0',
                  borderBottom: i < 2 ? '1px dashed var(--ss-line)' : 'none',
                }}>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 11.5, color: 'var(--ss-gold-2)', letterSpacing: '.05em' }}>{a.h}</span>
                  <span style={{ fontSize: 12.5 }}>{a.t}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="ss-card" style={{ padding: '20px 22px', background: '#0b1117', color: 'var(--ss-cream)', border: '1px solid #0b1117' }}>
            <div style={{ fontSize: 10.5, letterSpacing: '.22em', textTransform: 'uppercase', color: 'var(--ss-gold)', marginBottom: 8 }}>IA del estudio</div>
            <h3 style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 22, margin: '0 0 6px', color: 'var(--ss-cream)' }}>
              Tres piezas listas para tu Instagram.
            </h3>
            <p style={{ fontSize: 12.5, color: 'var(--ss-cream-dim)', margin: '0 0 14px', lineHeight: 1.5 }}>
              El asistente preparó copy y vista previa con el tono Maison.
            </p>
            <a href="/crear" className="ss-btn ss-btn-gold" style={{ padding: '10px 18px' }}>
              {IcoSpark}
              Crear post
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
