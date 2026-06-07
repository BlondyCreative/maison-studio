'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

const IcoSpark = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" width={13} height={13}><path d="M8 2.5 9.3 6.7 13.5 8l-4.2 1.3L8 13.5 6.7 9.3 2.5 8l4.2-1.3Z"/></svg>

interface Property { id: string; name_es: string; zone: string; price: string; currency: string }

export default function CrearPage() {
  const supabase = createClient()
  const [step, setStep] = useState(1)
  const [properties, setProperties] = useState<Property[]>([])
  const [selectedProp, setSelectedProp] = useState<Property | null>(null)
  const [pieceType, setPieceType] = useState('Instagram · 1:1')
  const [instructions, setInstructions] = useState('Postear esto el viernes en la tarde. Sentimiento sereno, atardecer, casa para una pareja que cocina. Mencionar la terraza techada y que aceptamos visitas con cita.')
  const [tones, setTones] = useState<string[]>(['Sereno'])
  const [includePrice, setIncludePrice] = useState(false)
  const [includeCTA, setIncludeCTA] = useState(true)
  const [multiVariation, setMultiVariation] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [generated, setGenerated] = useState(false)
  const [generatedCopy, setGeneratedCopy] = useState('')

  useEffect(() => {
    supabase.from('properties').select('id, name_es, zone, price, currency').then(({ data }) => {
      if (data && data.length > 0) {
        setProperties(data)
        setSelectedProp(data[0])
      }
    })
  }, [])

  const allTones = ['Tono editorial', 'Tono cálido', 'Tono sobrio', 'Sereno', 'Para fin de semana']
  const pieceTypes = [
    { l: 'Post cuadrado para Instagram', sub: '1080 × 1080 · Foto + copy', key: 'Instagram · 1:1' },
    { l: 'Story vertical', sub: '1080 × 1920 · Imagen de impacto', key: 'Story · 9:16' },
    { l: 'Reel', sub: '1080 × 1920 · Video corto', key: 'Reel · 9:16' },
  ]

  const handleGenerate = async () => {
    setGenerating(true)
    await new Promise(r => setTimeout(r, 1800))
    setGeneratedCopy(
      `${selectedProp?.name_es || 'Casa'} mira al lago. Terraza techada, lavanda en flor y una cocina abierta que pide pareja. Visitas con cita —escríbenos.${includeCTA ? '\n\n📅 Agenda tu visita en el link del bio.' : ''}${includePrice && selectedProp?.price ? `\n\n💰 ${selectedProp.currency} ${Number(selectedProp.price).toLocaleString()}` : ''}`
    )
    setGenerating(false)
    setGenerated(true)
    setStep(4)
  }

  const handleSave = async () => {
    if (!selectedProp) return
    await supabase.from('content_pieces').insert([{
      property_id: selectedProp.id,
      format: pieceType,
      copy: generatedCopy,
      tone: tones.join(', '),
      status: 'draft',
    }])
    alert('Pieza guardada en tu biblioteca.')
  }

  return (
    <div className="ss-main-inner" style={{ padding: '28px 38px 24px' }}>
      <div className="ss-crumbs"><span>Crear contenido con IA</span></div>
      <h1 className="ss-h1" style={{ fontSize: 42 }}>Hagamos algo bello <em>para Instagram.</em></h1>
      <p className="ss-sub" style={{ marginTop: 6, marginBottom: 24 }}>Tres pasos. Tú nos dices, nosotros lo hacemos.</p>

      {/* Stepper */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22 }}>
        {[
          { n: '1', l: 'Elige propiedad' },
          { n: '2', l: 'Tipo de pieza' },
          { n: '3', l: 'Instrucciones' },
          { n: '4', l: 'Resultado' },
        ].map((s, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, flex: i < 3 ? undefined : 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{
                width: 22, height: 22, borderRadius: '50%',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                background: Number(s.n) < step ? '#3b5a3a' : Number(s.n) === step ? '#0b1117' : 'rgba(28,38,48,0.08)',
                color: Number(s.n) <= step ? '#fbf6e6' : 'var(--ss-muted)',
                fontSize: 11, fontWeight: 600,
              }}>
                {Number(s.n) < step ? '✓' : s.n}
              </span>
              <span style={{
                fontSize: 13.5,
                color: Number(s.n) === step ? 'var(--ss-ink)' : 'var(--ss-muted)',
                fontWeight: Number(s.n) === step ? 600 : 400,
              }}>{s.l}</span>
            </div>
            {i < 3 && <div style={{ flex: 1, height: 1, background: 'var(--ss-line)', width: 40 }}></div>}
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.55fr 1fr', gap: 14 }}>
        {/* LEFT */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Step 1 */}
          <div className="ss-card" style={{ padding: '16px 18px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '64px 1fr auto', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 64, height: 64, borderRadius: 10, background: 'linear-gradient(135deg,#d4b06a,#2a2218)' }}></div>
              <div>
                <div style={{ fontSize: 10.5, letterSpacing: '.22em', textTransform: 'uppercase', color: 'var(--ss-muted)' }}>Paso 1 · Propiedad</div>
                <div style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 20, margin: '2px 0' }}>
                  {selectedProp ? selectedProp.name_es : 'Elige una propiedad'}
                </div>
                {selectedProp && <div style={{ fontSize: 12, color: 'var(--ss-muted)' }}>{selectedProp.zone}{selectedProp.price ? ` · ${selectedProp.currency} ${Number(selectedProp.price).toLocaleString()}` : ''}</div>}
              </div>
              {step === 1 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 200 }}>
                  {properties.length > 0 ? (
                    <>
                      <select className="ss-select" style={{ fontSize: 12 }} onChange={e => setSelectedProp(properties.find(p => p.id === e.target.value) || null)}>
                        {properties.map(p => <option key={p.id} value={p.id}>{p.name_es}</option>)}
                      </select>
                      <button className="ss-btn ss-btn-dark" onClick={() => setStep(2)}>Continuar</button>
                    </>
                  ) : (
                    <a href="/cartera/nueva" className="ss-btn ss-btn-dark">Añadir propiedad</a>
                  )}
                </div>
              ) : (
                <button className="ss-btn" onClick={() => setStep(1)}>Cambiar</button>
              )}
            </div>
          </div>

          {/* Step 2 */}
          <div className="ss-card" style={{ padding: '16px 18px', opacity: step < 2 ? 0.5 : 1 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '64px 1fr auto', alignItems: 'center', gap: 14 }}>
              <div style={{
                width: 64, height: 64, borderRadius: 10, background: '#0b1117',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--serif)', fontStyle: 'italic', color: 'var(--ss-gold)', fontSize: 24,
              }}>IG</div>
              <div>
                <div style={{ fontSize: 10.5, letterSpacing: '.22em', textTransform: 'uppercase', color: 'var(--ss-muted)' }}>Paso 2 · Tipo de pieza</div>
                <div style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 20, margin: '2px 0' }}>
                  {pieceTypes.find(p => p.key === pieceType)?.l || pieceType}
                </div>
                <div style={{ fontSize: 12, color: 'var(--ss-muted)' }}>{pieceTypes.find(p => p.key === pieceType)?.sub}</div>
              </div>
              {step === 2 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {pieceTypes.map(pt => (
                    <label key={pt.key} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13 }}>
                      <input type="radio" name="pt" value={pt.key} checked={pieceType === pt.key} onChange={() => setPieceType(pt.key)} />
                      {pt.l}
                    </label>
                  ))}
                  <button className="ss-btn ss-btn-dark" style={{ marginTop: 4 }} onClick={() => setStep(3)}>Continuar</button>
                </div>
              ) : (
                <button className="ss-btn" onClick={() => step >= 2 && setStep(2)}>Cambiar</button>
              )}
            </div>
          </div>

          {/* Step 3 */}
          {step >= 3 && (
            <div className="ss-card">
              <div className="ss-card-h" style={{ marginBottom: 10 }}>
                <div>
                  <h3 className="t">Paso 3 · ¿Qué quieres decir?</h3>
                  <p className="s">Habla normal. Si lo dejas en blanco, la IA inventa.</p>
                </div>
              </div>
              <textarea className="ss-textarea" rows={5} value={instructions} onChange={e => setInstructions(e.target.value)} />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
                {allTones.map(t => (
                  <span
                    key={t}
                    className={'ss-chip' + (tones.includes(t) ? ' is-on' : '')}
                    onClick={() => setTones(tones.includes(t) ? tones.filter(x => x !== t) : [...tones, t])}
                  >{t}</span>
                ))}
              </div>
              <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px dashed var(--ss-line)', display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ fontSize: 10.5, letterSpacing: '.22em', textTransform: 'uppercase', color: 'var(--ss-muted)' }}>Opciones avanzadas</div>
                {[
                  { l: 'Incluir precio', v: includePrice, set: setIncludePrice },
                  { l: 'Incluir CTA «agendar visita»', v: includeCTA, set: setIncludeCTA },
                  { l: 'Generar 3 variaciones', v: multiVariation, set: setMultiVariation },
                ].map((sw, i) => (
                  <label key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, cursor: 'pointer' }}>
                    <span
                      style={{ width: 28, height: 16, borderRadius: 999, background: sw.v ? '#3b5a3a' : 'rgba(28,38,48,0.18)', position: 'relative', display: 'inline-block', cursor: 'pointer' }}
                      onClick={() => sw.set(!sw.v)}
                    >
                      <span style={{ position: 'absolute', top: 2, left: sw.v ? 14 : 2, width: 12, height: 12, borderRadius: '50%', background: '#fff', transition: 'left .15s' }}></span>
                    </span>
                    {sw.l}
                  </label>
                ))}
              </div>
              <div style={{ marginTop: 16 }}>
                <button className="ss-btn ss-btn-gold" style={{ width: '100%', justifyContent: 'center', padding: '12px 0' }} onClick={handleGenerate} disabled={generating}>
                  <span style={{ display: 'inline-flex' }}>{IcoSpark}</span>
                  {generating ? 'Generando…' : 'Generar con IA'}
                </button>
              </div>
            </div>
          )}

          {/* Step 4 result copy */}
          {step === 4 && (
            <div className="ss-card" style={{ background: '#0b1117', border: '1px solid rgba(232,222,205,0.08)' }}>
              <div style={{ fontSize: 10.5, letterSpacing: '.22em', textTransform: 'uppercase', color: 'var(--ss-gold)', marginBottom: 10 }}>Copy generado</div>
              <textarea
                className="ss-textarea"
                rows={5}
                style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--ss-cream)', border: '1px solid rgba(232,222,205,0.12)' }}
                value={generatedCopy}
                onChange={e => setGeneratedCopy(e.target.value)}
              />
              <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                <button className="ss-btn ss-btn-gold" onClick={handleSave}>Guardar en biblioteca</button>
                <button className="ss-btn" style={{ background: 'transparent', color: 'var(--ss-cream)', borderColor: 'rgba(232,222,205,0.2)' }} onClick={() => setStep(3)}>Regenerar</button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT — Live preview */}
        <div className="ss-card" style={{ padding: '18px 20px' }}>
          <div style={{ marginBottom: 10 }}>
            <h3 className="t" style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 20, margin: 0 }}>Vista previa en vivo</h3>
            <p className="s" style={{ margin: '2px 0 0' }}>Cómo se verá al publicar.</p>
          </div>
          <div style={{ background: '#fff', border: '1px solid rgba(28,38,48,0.08)', borderRadius: 14, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px' }}>
              <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg,#d4b06a,#8a6a30)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 13, color: '#0b1117' }}>S</div>
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: '#0b1117' }}>shoteby.state</div>
                <div style={{ fontSize: 11, color: '#7a766c' }}>{selectedProp?.zone || 'Valle de Bravo'}</div>
              </div>
              <div style={{ marginLeft: 'auto', color: '#7a766c' }}>···</div>
            </div>
            <div style={{
              position: 'relative', aspectRatio: '1 / 1',
              background: 'linear-gradient(180deg, rgba(11,17,23,0) 50%, rgba(11,17,23,0.65) 100%), linear-gradient(135deg, rgba(212,176,106,0.2), rgba(11,17,23,0.4)), repeating-linear-gradient(135deg,#2a2218 0 8px, #1d1812 8px 16px)',
            }}>
              <div style={{ position: 'absolute', left: 18, bottom: 18, color: 'var(--ss-cream)' }}>
                <div style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 20, lineHeight: 1.1 }}>
                  Una casa para quien<br/>cocina en silencio.
                </div>
                <div style={{ fontSize: 10, letterSpacing: '.22em', marginTop: 6, color: 'var(--ss-gold)' }}>
                  {tones[0]?.toUpperCase() || 'SERENO'}
                </div>
              </div>
            </div>
            <div style={{ padding: '10px 12px 12px', fontSize: 12.5, lineHeight: 1.45, color: '#3b3a35' }}>
              <span style={{ fontWeight: 600, color: '#0b1117' }}>shoteby.state</span>{' '}
              {generated ? generatedCopy.split('\n')[0] : `${selectedProp?.name_es || 'Casa Lavanda'} mira al lago. Terraza techada, lavanda en flor y una cocina abierta que pide pareja. Visitas con cita —escríbenos.`}
            </div>
          </div>
          {step === 4 && (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 11, color: 'var(--ss-muted)', marginBottom: 8 }}>Formato: {pieceType}</div>
              <button className="ss-btn ss-btn-dark" style={{ width: '100%', justifyContent: 'center' }}>
                Descargar pieza
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
