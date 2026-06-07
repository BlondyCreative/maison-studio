'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function NuevaPropiedad() {
  const router = useRouter()
  const supabase = createClient()
  const [form, setForm] = useState({ name_es: '', description_es: '', type: 'Residencia', zone: 'Valle de Bravo', price: '', currency: 'MXN' })
  const [loading, setLoading] = useState(false)

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { data } = await supabase.from('properties').insert([{
      ...form,
      name_en: '', name_fr: '', description_en: '', description_fr: '',
      status: 'draft',
    }]).select().single()
    if (data) router.push(`/cartera/${data.id}`)
    else setLoading(false)
  }

  return (
    <div className="ss-main-inner" style={{ padding: '28px 38px', maxWidth: 680 }}>
      <div className="ss-crumbs">
        <a href="/cartera" style={{ color: 'var(--ss-gold-2)', textDecoration: 'none' }}>Mi cartera</a>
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
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <a href="/cartera" className="ss-btn ss-btn-ghost">Cancelar</a>
          <button type="submit" className="ss-btn ss-btn-dark" disabled={loading}>
            {loading ? 'Creando…' : 'Crear propiedad'}
          </button>
        </div>
      </form>
    </div>
  )
}
