'use client'
import { useState } from 'react'

const IcoPlus = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" width={13} height={13}><path d="M8 3v10M3 8h10"/></svg>

const tabs = ['Perfil del estudio', 'Voz y tono', 'Idiomas', 'Equipo y permisos', 'Marca y tipografía', 'Notificaciones', 'Facturación']

export default function AjustesPage() {
  const [activeTab, setActiveTab] = useState('Perfil del estudio')
  const [studiName, setStudiName] = useState('Shoteby State · Maison Studio')
  const [handle, setHandle] = useState('@shoteby.state')
  const [city, setCity] = useState('Ciudad de México')
  const [site, setSite] = useState('shoteby.estate')
  const [tagline, setTagline] = useState('La cocina detrás de cada edición.')
  const [tone, setTone] = useState('Editorial sereno')
  const [persona, setPersona] = useState('Nosotros (estudio)')
  const [avoided, setAvoided] = useState('lujoso, exclusivo, soñar, oportunidad única, no te lo puedes perder')
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="ss-main-inner" style={{ padding: '28px 38px 24px' }}>
      <div className="ss-crumbs"><span className="here">Ajustes</span></div>

      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 22 }}>
        <div>
          <h1 className="ss-h1" style={{ fontSize: 42 }}>El estudio, <em>a tu manera.</em></h1>
          <p className="ss-sub" style={{ marginTop: 6 }}>Identidad, idioma, tono editorial. Lo que la IA debe respetar siempre.</p>
        </div>
        <button className="ss-btn ss-btn-dark" onClick={handleSave}>
          {saved ? '✓ Guardado' : 'Guardar cambios'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 18 }}>
        {/* Tab nav */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {tabs.map(t => (
            <div
              key={t}
              onClick={() => setActiveTab(t)}
              style={{
                padding: '10px 14px', borderRadius: 9,
                fontSize: 13.5,
                color: activeTab === t ? 'var(--ss-ink)' : 'var(--ss-muted)',
                fontWeight: activeTab === t ? 600 : 400,
                background: activeTab === t ? '#fbf7ec' : 'transparent',
                border: activeTab === t ? '1px solid var(--ss-line)' : '1px solid transparent',
                cursor: 'pointer',
                position: 'relative',
              }}
            >
              {activeTab === t && (
                <span style={{ position: 'absolute', left: -1, top: 9, bottom: 9, width: 2, background: 'var(--ss-gold)', borderRadius: 2 }}></span>
              )}
              {t}
            </div>
          ))}
        </nav>

        {/* Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {activeTab === 'Perfil del estudio' && (
            <div className="ss-card">
              <div className="ss-card-h" style={{ marginBottom: 14 }}>
                <div>
                  <h3 className="t">Identidad del estudio</h3>
                  <p className="s">Lo que aparece en cada pieza pública.</p>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '96px 1fr', gap: 18, alignItems: 'flex-start' }}>
                <div>
                  <div style={{
                    width: 96, height: 96, borderRadius: 14, background: '#0b1117',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'var(--serif)', fontStyle: 'italic', color: 'var(--ss-gold)', fontSize: 38,
                  }}>S</div>
                  <button className="ss-btn" style={{ width: '100%', justifyContent: 'center', marginTop: 8, fontSize: 11 }}>Cambiar</button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label className="ss-label">Nombre del estudio</label>
                    <input className="ss-input" value={studiName} onChange={e => setStudiName(e.target.value)} />
                  </div>
                  <div>
                    <label className="ss-label">Handle público</label>
                    <input className="ss-input" value={handle} onChange={e => setHandle(e.target.value)} />
                  </div>
                  <div>
                    <label className="ss-label">Ciudad base</label>
                    <input className="ss-input" value={city} onChange={e => setCity(e.target.value)} />
                  </div>
                  <div>
                    <label className="ss-label">Sitio</label>
                    <input className="ss-input" value={site} onChange={e => setSite(e.target.value)} />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label className="ss-label">Tagline editorial</label>
                    <input className="ss-input" value={tagline} onChange={e => setTagline(e.target.value)} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Voz y tono' && (
            <div className="ss-card">
              <div className="ss-card-h" style={{ marginBottom: 12 }}>
                <div>
                  <h3 className="t">Voz Maison</h3>
                  <p className="s">La IA seguirá estas reglas en cada texto.</p>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                <div>
                  <label className="ss-label">Tono base</label>
                  <select className="ss-select" value={tone} onChange={e => setTone(e.target.value)}>
                    <option>Editorial sereno</option>
                    <option>Cálido cotidiano</option>
                    <option>Sobrio minimalista</option>
                  </select>
                </div>
                <div>
                  <label className="ss-label">Persona narrativa</label>
                  <select className="ss-select" value={persona} onChange={e => setPersona(e.target.value)}>
                    <option>Nosotros (estudio)</option>
                    <option>Yo (firma editorial)</option>
                    <option>Voz neutra</option>
                  </select>
                </div>
              </div>
              <label className="ss-label">Palabras que evitamos</label>
              <textarea className="ss-textarea" rows={3} value={avoided} onChange={e => setAvoided(e.target.value)} />
            </div>
          )}

          {activeTab === 'Idiomas' && (
            <div className="ss-card">
              <div className="ss-card-h" style={{ marginBottom: 12 }}>
                <div>
                  <h3 className="t">Idiomas activos</h3>
                  <p className="s">El primer idioma es el de origen editorial.</p>
                </div>
                <button className="ss-btn">
                  <span style={{ display: 'inline-flex' }}>{IcoPlus}</span>
                  Agregar
                </button>
              </div>
              {[
                { l: 'Español', n: 'Origen editorial', primary: true },
                { l: 'English', n: 'Traducción automática · revisión humana' },
                { l: 'Français', n: 'Traducción automática' },
              ].map((row, i) => (
                <div key={i} style={{
                  display: 'grid', gridTemplateColumns: '1fr auto',
                  alignItems: 'center', padding: '12px 14px',
                  background: '#fff', border: '1px solid rgba(28,38,48,0.08)', borderRadius: 10, marginBottom: 8,
                }}>
                  <div>
                    <div style={{ fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 8 }}>
                      {row.l}
                      {row.primary && (
                        <span style={{ fontSize: 9, letterSpacing: '.22em', padding: '2px 7px', borderRadius: 999, background: 'rgba(212,176,106,0.18)', color: 'var(--ss-gold-2)', fontWeight: 600 }}>PRIMARIO</span>
                      )}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--ss-muted)', marginTop: 2 }}>{row.n}</div>
                  </div>
                  <span style={{ width: 28, height: 16, borderRadius: 999, background: '#3b5a3a', position: 'relative', display: 'inline-block' }}>
                    <span style={{ position: 'absolute', top: 2, left: 14, width: 12, height: 12, borderRadius: '50%', background: '#fff' }}></span>
                  </span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'Equipo y permisos' && (
            <div className="ss-card">
              <div className="ss-card-h" style={{ marginBottom: 12 }}>
                <div>
                  <h3 className="t">Equipo del estudio</h3>
                  <p className="s">Personas con acceso activo a Maison Studio.</p>
                </div>
                <button className="ss-btn">{IcoPlus} Invitar</button>
              </div>
              {[
                { n: 'Elena Sandoval', e: 'elena@shoteby.estate', r: 'Admin' },
                { n: 'Karim Nasr',     e: 'karim@shoteby.estate', r: 'Editor' },
                { n: 'Mauro Vega',     e: 'mauro@shoteby.estate', r: 'Editor' },
              ].map((m, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 14px', background: '#fff', border: '1px solid rgba(28,38,48,0.08)', borderRadius: 10, marginBottom: 8 }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#d4b06a,#8a6a30)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--serif)', fontStyle: 'italic', color: '#0b1117', fontSize: 16 }}>
                    {m.n.charAt(0)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13.5 }}>{m.n}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--ss-muted)' }}>{m.e}</div>
                  </div>
                  <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 999, background: 'rgba(212,176,106,0.12)', color: 'var(--ss-gold-2)', border: '1px solid rgba(212,176,106,0.3)' }}>{m.r}</span>
                </div>
              ))}
            </div>
          )}

          {!['Perfil del estudio', 'Voz y tono', 'Idiomas', 'Equipo y permisos'].includes(activeTab) && (
            <div className="ss-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 40px' }}>
              <p style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 18, color: 'var(--ss-muted)' }}>
                Sección {activeTab} próximamente.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
