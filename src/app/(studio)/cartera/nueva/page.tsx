'use client'
import { useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

// Convierte lo que el usuario escribe ("475,000", "$1 250.50", "") a un número válido o null.
function normalizePrice(value: string): number | null {
  const cleaned = (value ?? '').toString().replace(/[^0-9.]/g, '')
  if (cleaned === '') return null
  const n = Number(cleaned)
  return Number.isFinite(n) ? n : null
}

export default function NuevaPropiedad() {
  const router = useRouter()
  const supabase = createClient()
  const [form, setForm] = useState({ name_es: '', description_es: '', type: 'Residencia', zone: 'Valle de Bravo', price: '', currency: 'MXN' })
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState<'idle' | 'creating' | 'uploading'>('idle')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handlePickImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setLoading(true)
    setStep('creating')
    const { data, error } = await supabase.from('properties').insert([{
      ...form,
      price: normalizePrice(form.price),
      name_en: '', name_fr: '', description_en: '', description_fr: '',
      status: 'draft',
    }]).select().single()

    if (error || !data) {
      console.error('[nueva] no se pudo crear la propiedad:', error?.message)
      setErrorMsg(error?.message || 'No se pudo crear la propiedad. Intenta de nuevo.')
      setLoading(false)
      setStep('idle')
      return
    }

    // Upload the image (if chosen) to the new property before navigating.
    if (imageFile) {
      setStep('uploading')
      const fd = new FormData()
      fd.append('propertyId', data.id)
      fd.append('file', imageFile)
      try {
        await fetch('/api/upload-image', { method: 'POST', body: fd })
      } catch {
        // Non-blocking: the property is created either way; image can be added in the editor.
      }
    }

    router.push(`/cartera/${data.id}`)
  }

  return (
    <div className="ss-main-inner" style={{ padding: '28px 38px', maxWidth: 680 }}>
      <div className="ss-crumbs">
        <Link href="/cartera" style={{ color: 'var(--ss-gold-2)', textDecoration: 'none' }}>Mi cartera</Link>
        <span className="sep">·</span><span className="here">Nueva propiedad</span>
      </div>
      <h1 className="ss-h1" style={{ fontSize: 42, marginBottom: 24 }}>Nueva <em>propiedad.</em></h1>

      <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="ss-card">
          <h3 className="t" style={{ marginBottom: 16, fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 20 }}>Datos básicos</h3>
          <label className="ss-label">Nombre (en español)</label>
          <input className="ss-input" style={{ marginBottom: 14 }} placeholder="Ej: Casa Lavanda" value={form.name_es} onChange={e => setForm({ ...form, name_es: e.target.value })} required />
          <label className="ss-label">Descripción editorial</label>
          <textarea className="ss-textarea" rows={4} placeholder="Describe la propiedad con voz editorial Maison…" value={form.description_es} onChange={e => setForm({ ...form, description_es: e.target.value })} />
        </div>

        {/* Main photo */}
        <div className="ss-card">
          <h3 className="t" style={{ marginBottom: 6, fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 20 }}>Foto principal</h3>
          <p className="s" style={{ marginBottom: 14 }}>Sube una imagen ahora, o hazlo después (también puedes generarla con IA en el editor).</p>
          <div style={{
            position: 'relative', aspectRatio: '16 / 10', borderRadius: 12, overflow: 'hidden',
            background: 'linear-gradient(135deg, rgba(212,176,106,0.18), rgba(11,17,23,0.55)), repeating-linear-gradient(135deg, #2a2218 0 8px, #1d1812 8px 16px)',
            border: '1px solid rgba(28,38,48,0.08)', marginBottom: 12,
          }}>
            {imagePreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imagePreview} alt="Vista previa" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            ) : (
              <span style={{ position: 'absolute', left: 14, bottom: 12, fontFamily: 'var(--mono)', fontSize: 10.5, color: 'var(--ss-gold-soft)', letterSpacing: '.08em' }}>
                Sin imagen · opcional
              </span>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            style={{ display: 'none' }}
            onChange={handlePickImage}
          />
          <button type="button" className="ss-btn" style={{ width: '100%', justifyContent: 'center' }} onClick={() => fileInputRef.current?.click()}>
            {imagePreview ? 'Cambiar imagen' : 'Subir imagen'}
          </button>
        </div>

        <div className="ss-card">
          <h3 className="t" style={{ marginBottom: 16, fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 20 }}>Clasificación</h3>
          <label className="ss-label">Tipología</label>
          <select className="ss-select" style={{ marginBottom: 12 }} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
            <option>Residencia</option><option>Apartamento</option><option>Loft</option><option>Villa</option>
          </select>
          <label className="ss-label">Zona</label>
          <select className="ss-select" style={{ marginBottom: 12 }} value={form.zone} onChange={e => setForm({ ...form, zone: e.target.value })}>
            <option>Valle de Bravo</option><option>Polanco</option><option>San Ángel</option><option>Roma Norte</option><option>Condesa</option>
          </select>
          <label className="ss-label">Precio</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="ss-input" style={{ maxWidth: 80 }} value={form.currency} onChange={e => setForm({ ...form, currency: e.target.value })} />
            <input className="ss-input" placeholder="0" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
          </div>
        </div>
        {errorMsg && (
          <div style={{
            background: 'rgba(196,109,74,0.12)', border: '1px solid rgba(196,109,74,0.4)',
            color: '#c46d4a', borderRadius: 10, padding: '12px 14px', fontSize: 13,
          }}>
            {errorMsg}
          </div>
        )}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <Link href="/cartera" className="ss-btn ss-btn-ghost">Cancelar</Link>
          <button type="submit" className="ss-btn ss-btn-dark" disabled={loading}>
            {step === 'uploading' ? 'Subiendo imagen…' : step === 'creating' ? 'Creando…' : 'Crear propiedad'}
          </button>
        </div>
      </form>
    </div>
  )
}
