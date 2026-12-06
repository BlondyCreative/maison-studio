'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import PublishButton from '@/components/PublishButton'

const IcoEye = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" width={14} height={14}><path d="M1.5 8s2-4.5 6.5-4.5S14.5 8 14.5 8s-2 4.5-6.5 4.5S1.5 8 1.5 8Z"/><circle cx="8" cy="8" r="2"/></svg>
const IcoWarn = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" width={14} height={14}><path d="M8 2.5 14 13H2L8 2.5Z"/><path d="M8 7v3"/><circle cx="8" cy="11.5" r="0.5" fill="currentColor"/></svg>
const IcoGrip = <svg viewBox="0 0 16 16" fill="currentColor" width={14} height={14}><circle cx="6" cy="4" r="0.9"/><circle cx="10" cy="4" r="0.9"/><circle cx="6" cy="8" r="0.9"/><circle cx="10" cy="8" r="0.9"/><circle cx="6" cy="12" r="0.9"/><circle cx="10" cy="12" r="0.9"/></svg>
const IcoTrash = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" width={14} height={14}><path d="M3 4.5h10M5.5 4.5V3h5v1.5M4.5 4.5l.5 8.5h6l.5-8.5"/></svg>
const IcoPlus = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" width={13} height={13}><path d="M8 3v10M3 8h10"/></svg>
const IcoSpark = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" width={13} height={13}><path d="M8 2.5 9.3 6.7 13.5 8l-4.2 1.3L8 13.5 6.7 9.3 2.5 8l4.2-1.3Z"/></svg>

interface Room {
  nombre: string
  ubicacion: string
  metros: string
}

interface Property {
  id: string
  name_es: string
  name_en: string
  name_fr: string
  description_es: string
  description_en: string
  description_fr: string
  type: string
  zone: string
  price: string
  currency: string
  status: string
  updated_at: string
  image_url?: string
  rooms?: Room[]
}

const MAX_ROOMS = 5

// Convierte lo que el usuario escribe ("475,000", "$1 250.50", "") a un número válido o null.
function normalizePrice(value: string | number | null | undefined): number | null {
  const cleaned = (value ?? '').toString().replace(/[^0-9.]/g, '')
  if (cleaned === '') return null
  const n = Number(cleaned)
  return Number.isFinite(n) ? n : null
}

export default function PropertyPage() {
  const params = useParams()
  const supabase = useMemo(() => createClient(), [])
  const [property, setProperty] = useState<Property | null>(null)
  const [lang, setLang] = useState<'es' | 'en' | 'fr'>('es')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [generatingImg, setGeneratingImg] = useState(false)
  const [uploadingImg, setUploadingImg] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from('properties').select('*').eq('id', params.id).single()
      if (data) setProperty({ ...data, rooms: Array.isArray(data.rooms) ? data.rooms : [] })
    }
    fetch()
  }, [params.id, supabase])

  const handleSave = async () => {
    if (!property) return
    setSaving(true)
    await supabase.from('properties').update({
      name_es: property.name_es,
      name_en: property.name_en,
      name_fr: property.name_fr,
      description_es: property.description_es,
      description_en: property.description_en,
      description_fr: property.description_fr,
      type: property.type,
      zone: property.zone,
      price: normalizePrice(property.price),
      currency: property.currency,
      updated_at: new Date().toISOString(),
    }).eq('id', property.id)
    // Rooms persist once the `rooms` column exists (see migration). Saved separately
    // so the rest of the form still saves if the column hasn't been added yet.
    const roomsRes = await supabase.from('properties').update({ rooms: property.rooms ?? [] }).eq('id', property.id)
    if (roomsRes.error) console.warn('[rooms] no se pudieron guardar todavía:', roomsRes.error.message)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const rooms = property?.rooms ?? []

  const updateRooms = (next: Room[]) => {
    if (!property) return
    setProperty({ ...property, rooms: next })
  }
  const addRoom = () => {
    if (rooms.length >= MAX_ROOMS) return
    updateRooms([...rooms, { nombre: '', ubicacion: '', metros: '' }])
  }
  const editRoom = (i: number, field: keyof Room, value: string) => {
    updateRooms(rooms.map((r, idx) => (idx === i ? { ...r, [field]: value } : r)))
  }
  const removeRoom = (i: number) => {
    updateRooms(rooms.filter((_, idx) => idx !== i))
  }

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !property) return
    setUploadingImg(true)
    const fd = new FormData()
    fd.append('propertyId', property.id)
    fd.append('file', file)
    const res = await fetch('/api/upload-image', { method: 'POST', body: fd })
    const data = await res.json()
    if (data.imageUrl) setProperty({ ...property, image_url: data.imageUrl })
    setUploadingImg(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleGenerateImage = async () => {
    if (!property) return
    setGeneratingImg(true)
    const res = await fetch('/api/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        propertyId: property.id,
        name: property.name_es,
        type: property.type,
        zone: property.zone,
        description: property.description_es,
      }),
    })
    const data = await res.json()
    if (data.imageUrl) setProperty({ ...property, image_url: data.imageUrl })
    setGeneratingImg(false)
  }

  const handleReserve = async () => {
    if (!property) return
    const newStatus = property.status === 'reserved' ? 'published' : 'reserved'
    await supabase.from('properties').update({ status: newStatus }).eq('id', property.id)
    setProperty({ ...property, status: newStatus })
  }

  if (!property) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <p style={{ color: 'var(--ss-muted)', fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 18 }}>Cargando ficha…</p>
      </div>
    )
  }

  const name = property[`name_${lang}` as keyof Property] as string
  const desc = property[`description_${lang}` as keyof Property] as string

  return (
    <div className="ss-main-inner" style={{ padding: '28px 38px' }}>
      <div className="ss-crumbs">
        <Link href="/cartera" style={{ color: 'var(--ss-gold-2)', textDecoration: 'none' }}>Mi cartera</Link>
        <span className="sep">·</span><span>Residencias</span>
        <span className="sep">·</span><span className="here">{property.name_es}</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 18 }}>
        <div>
          <h1 className="ss-h1" style={{ fontSize: 42 }}>{property.name_es}</h1>
          <p className="ss-sub" style={{ marginTop: 6, fontSize: 12.5 }}>
            <span className="ss-dot"></span>
            {property.status === 'published' ? 'Publicada en cartera' : property.status === 'reserved' ? 'Marcada como reservada' : 'En edición'}
            {' · '}Última edición: {new Date(property.updated_at).toLocaleDateString('es-MX')}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="ss-btn">
            <span style={{ display: 'inline-flex' }}>{IcoEye}</span>
            Vista previa
          </button>
          <button className="ss-btn ss-btn-rose" onClick={handleReserve}>
            <span style={{ display: 'inline-flex' }}>{IcoWarn}</span>
            {property.status === 'reserved' ? 'Quitar reserva' : 'Marcar reservada'}
          </button>
          <button className="ss-btn ss-btn-dark" onClick={handleSave}>
            {saving ? 'Guardando…' : saved ? '✓ Guardado' : 'Guardar cambios'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.55fr 1fr', gap: 14 }}>
        {/* LEFT */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Name & description */}
          <div className="ss-card">
            <div className="ss-card-h">
              <div>
                <h3 className="t">Nombre y descripción</h3>
                <p className="s">Edita cada idioma. La IA puede traducir el resto.</p>
              </div>
              <button className="ss-btn">
                <span style={{ display: 'inline-flex', color: 'var(--ss-gold-2)' }}>{IcoSpark}</span>
                Traducir con IA
              </button>
            </div>

            {/* Lang tabs */}
            <div style={{ display: 'flex', gap: 18, marginBottom: 14, borderBottom: '1px solid var(--ss-line)', paddingBottom: 8 }}>
              {(['es', 'en', 'fr'] as const).map(l => (
                <span
                  key={l}
                  onClick={() => setLang(l)}
                  style={{
                    fontSize: 13,
                    fontWeight: lang === l ? 600 : 400,
                    color: lang === l ? 'var(--ss-ink)' : 'var(--ss-muted)',
                    borderBottom: lang === l ? '2px solid var(--ss-gold)' : '2px solid transparent',
                    paddingBottom: 6,
                    marginBottom: -9,
                    cursor: 'pointer',
                  }}
                >
                  {l === 'es' ? 'Español' : l === 'en' ? 'English' : 'Français'}
                  <span className="ss-dot" style={{ marginLeft: 6 }}></span>
                </span>
              ))}
            </div>

            <label className="ss-label">Nombre de la propiedad</label>
            <input
              className="ss-input"
              style={{ marginBottom: 14 }}
              value={name || ''}
              onChange={e => setProperty({ ...property, [`name_${lang}`]: e.target.value } as Property)}
            />

            <label className="ss-label">Descripción editorial</label>
            <textarea
              className="ss-textarea"
              rows={4}
              value={desc || ''}
              onChange={e => setProperty({ ...property, [`description_${lang}`]: e.target.value } as Property)}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 11, color: 'var(--ss-muted)' }}>
              <span>Tip: menciona materiales nobles y un ritual de la casa.</span>
              <span>{(desc || '').length} / 320</span>
            </div>
          </div>

          {/* Rooms */}
          <div className="ss-card">
            <div className="ss-card-h">
              <div>
                <h3 className="t">Habitaciones y áreas</h3>
                <p className="s">Hasta cinco espacios destacados.</p>
              </div>
              <button className="ss-btn" onClick={addRoom} disabled={rooms.length >= MAX_ROOMS}>
                <span style={{ display: 'inline-flex' }}>{IcoPlus}</span>
                Agregar
              </button>
            </div>

            {rooms.length === 0 ? (
              <div style={{
                border: '1px dashed rgba(28,38,48,0.18)', borderRadius: 10,
                padding: '28px 16px', textAlign: 'center', color: 'var(--ss-muted)',
              }}>
                <p style={{ fontSize: 13, marginBottom: 12 }}>
                  Aún no hay espacios. Agrega habitaciones o áreas con su nombre, ubicación y metros cuadrados.
                </p>
                <button className="ss-btn" onClick={addRoom}>
                  <span style={{ display: 'inline-flex' }}>{IcoPlus}</span>
                  Agregar el primero
                </button>
              </div>
            ) : (
              rooms.map((r, i) => (
                <div key={i} style={{
                  display: 'grid', gridTemplateColumns: '18px 1fr 28px',
                  alignItems: 'center', gap: 12,
                  background: '#fff', border: '1px solid rgba(28,38,48,0.08)',
                  borderRadius: 10, padding: '12px 14px', marginBottom: 8,
                }}>
                  <span style={{ color: 'var(--ss-muted)', display: 'inline-flex' }}>{IcoGrip}</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 110px', gap: 8 }}>
                    <input
                      className="ss-input"
                      placeholder="Nombre del espacio"
                      value={r.nombre}
                      onChange={e => editRoom(i, 'nombre', e.target.value)}
                    />
                    <input
                      className="ss-input"
                      placeholder="Ubicación / detalle"
                      value={r.ubicacion}
                      onChange={e => editRoom(i, 'ubicacion', e.target.value)}
                    />
                    <input
                      className="ss-input"
                      placeholder="m²"
                      value={r.metros}
                      onChange={e => editRoom(i, 'metros', e.target.value)}
                    />
                  </div>
                  <span
                    onClick={() => removeRoom(i)}
                    style={{ color: 'var(--ss-muted)', display: 'inline-flex', cursor: 'pointer' }}
                  >
                    {IcoTrash}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* RIGHT */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Main photo */}
          <div className="ss-card">
            <div className="ss-card-h">
              <div>
                <h3 className="t">Foto principal</h3>
                <p className="s">Sube una imagen o genérala con IA.</p>
              </div>
            </div>
            <div style={{
              position: 'relative', aspectRatio: '1 / 1', borderRadius: 12, overflow: 'hidden',
              background: 'linear-gradient(135deg, rgba(212,176,106,0.18), rgba(11,17,23,0.55)), repeating-linear-gradient(135deg, #2a2218 0 8px, #1d1812 8px 16px)',
              border: '1px solid rgba(28,38,48,0.08)',
            }}>
              {property.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={property.image_url}
                  alt={property.name_es}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              ) : (
                <span style={{ position: 'absolute', left: 14, bottom: 12, fontFamily: 'var(--mono)', fontSize: 10.5, color: 'var(--ss-gold-soft)', letterSpacing: '.08em' }}>
                  Sin imagen · sube o genera
                </span>
              )}
              {(generatingImg || uploadingImg) && (
                <div style={{
                  position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'rgba(11,17,23,0.7)', backdropFilter: 'blur(4px)',
                }}>
                  <span style={{ color: 'var(--ss-gold)', fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 15 }}>
                    {uploadingImg ? 'Subiendo…' : 'Generando…'}
                  </span>
                </div>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              style={{ display: 'none' }}
              onChange={handleUploadImage}
            />
            <button
              className="ss-btn ss-btn-dark"
              style={{ marginTop: 12, width: '100%', justifyContent: 'center' }}
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingImg || generatingImg}
            >
              {uploadingImg ? 'Subiendo imagen…' : property.image_url ? 'Cambiar imagen' : 'Subir imagen'}
            </button>
            <button
              className="ss-btn"
              style={{ marginTop: 8, width: '100%', justifyContent: 'center' }}
              onClick={handleGenerateImage}
              disabled={generatingImg || uploadingImg}
            >
              <span style={{ display: 'inline-flex', color: 'var(--ss-gold-2)' }}>{IcoSpark}</span>
              {generatingImg ? 'Generando imagen…' : property.image_url ? 'Regenerar con IA' : 'Generar con IA'}
            </button>

            <div style={{ marginTop: 10, paddingTop: 12, borderTop: '1px solid var(--ss-line)' }}>
              <div style={{ fontSize: 10.5, letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--ss-muted)', marginBottom: 4 }}>Publicar en redes</div>
              <PublishButton
                propertyId={property.id}
                hasImage={Boolean(property.image_url)}
                published={property.status === 'published'}
                variant="block"
              />
            </div>
          </div>

          {/* Classification */}
          <div className="ss-card">
            <div className="ss-card-h" style={{ marginBottom: 10 }}>
              <div><h3 className="t">Clasificación</h3></div>
            </div>
            <label className="ss-label">Tipología</label>
            <select
              className="ss-select"
              style={{ marginBottom: 12 }}
              value={property.type || 'Residencia'}
              onChange={e => setProperty({ ...property, type: e.target.value })}
            >
              <option>Residencia</option><option>Apartamento</option><option>Loft</option><option>Villa</option>
            </select>

            <label className="ss-label">Zona</label>
            <select
              className="ss-select"
              style={{ marginBottom: 12 }}
              value={property.zone || ''}
              onChange={e => setProperty({ ...property, zone: e.target.value })}
            >
              <option>Valle de Bravo</option><option>Polanco</option><option>San Ángel</option>
              <option>Roma Norte</option><option>Condesa</option>
            </select>

            <label className="ss-label">Precio</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="ss-input"
                style={{ maxWidth: 80 }}
                value={property.currency || 'MXN'}
                onChange={e => setProperty({ ...property, currency: e.target.value })}
              />
              <input
                className="ss-input"
                value={property.price || ''}
                onChange={e => setProperty({ ...property, price: e.target.value })}
                placeholder="0"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
