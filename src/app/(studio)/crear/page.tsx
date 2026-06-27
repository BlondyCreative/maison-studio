'use client'
import { useState, useRef, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'

const IcoSpark = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" width={13} height={13}><path d="M8 2.5 9.3 6.7 13.5 8l-4.2 1.3L8 13.5 6.7 9.3 2.5 8l4.2-1.3Z"/></svg>
const IcoUpload = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" width={13} height={13}><path d="M8 10V3M5 6l3-3 3 3"/><path d="M3 11v1.5A1.5 1.5 0 0 0 4.5 14h7A1.5 1.5 0 0 0 13 12.5V11"/></svg>
const IcoDownload = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" width={13} height={13}><path d="M8 3v7M5 7l3 3 3-3"/><path d="M3 11v1.5A1.5 1.5 0 0 0 4.5 14h7A1.5 1.5 0 0 0 13 12.5V11"/></svg>
const IcoFacebook = <svg viewBox="0 0 16 16" width={14} height={14} fill="currentColor" style={{ display: 'inline-flex' }}><path d="M16 8a8 8 0 1 0-9.25 7.9v-5.59H4.7V8h2.05V6.22c0-2.03 1.21-3.15 3.06-3.15.89 0 1.81.16 1.81.16v1.99h-1.02c-1 0-1.31.62-1.31 1.26V8h2.24l-.36 2.31H9.29v5.59A8 8 0 0 0 16 8Z"/></svg>

const pieceTypes = [
  { l: 'Post cuadrado para Instagram', sub: '1080 × 1080 · Foto + texto', key: 'Instagram · 1:1', icon: 'IG' },
  { l: 'Story vertical', sub: '1080 × 1920 · Imagen de impacto', key: 'Story · 9:16', icon: 'ST' },
  { l: 'Reel', sub: '1080 × 1920 · Video corto', key: 'Reel · 9:16', icon: 'RE' },
]

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const test = line ? line + ' ' + word : word
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word }
    else line = test
  }
  if (line) lines.push(line)
  return lines
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath()
}

interface ParsedText {
  headline: string
  price: string | null
  phone: string | null
  location: string | null
}

function parseText(raw: string): ParsedText {
  const priceRe = /(\$\s*[\d.,]+|[\d.,]+\s*(?:\$|USD|MXN|€|Bs\.?))/i
  const phoneRe = /(\+?\d[\d\s\-().]{6,}\d)/
  // Capture from the location keyword to end of segment/string
  const locRe = /(Av(?:enida)?\.?|Calle|Col(?:onia)?\.?|Urb(?:anización)?\.?|Sector|Diagonal|Paseo)\s+[^·\n]+/i

  let working = raw

  // 1. PRICE
  const priceM = working.match(priceRe)
  const price = priceM ? priceM[0].trim() : null
  if (price) working = working.replace(priceM![0], ' ')

  // 2. PHONE (7+ digits, after removing price so they don't collide)
  let phone: string | null = null
  const phoneM = working.match(phoneRe)
  if (phoneM && phoneM[0].replace(/\D/g, '').length >= 7) {
    phone = phoneM[0].trim()
    working = working.replace(phoneM[0], ' ')
  }

  // 3. LOCATION — keyword + following words only
  let location: string | null = null
  const locM = working.match(locRe)
  if (locM) {
    location = locM[0].trim().replace(/[·\-–|,]+\s*$/, '').trim()
    working = working.replace(locM[0], ' ')
  }

  // 4. HEADLINE — whatever remains, cleaned
  const headline = working
    .replace(/[·\-–|]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s,]+|[\s,]+$/g, '')
    .trim() || raw.split(/[·\n]/)[0].trim()

  return { headline, price, phone, location }
}

function composeImageWithText(imgSrc: string, text: string): Promise<string> {
  return new Promise((resolve) => {
    const W = 1080, H = 1080
    const canvas = document.createElement('canvas')
    canvas.width = W; canvas.height = H
    const ctx = canvas.getContext('2d')!
    const img = new window.Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      // 1. Image
      ctx.drawImage(img, 0, 0, W, H)

      // 2. Gradient overlay
      const grad = ctx.createLinearGradient(0, 0, 0, H)
      grad.addColorStop(0, 'rgba(0,0,0,0.10)')
      grad.addColorStop(0.5, 'rgba(0,0,0,0.02)')
      grad.addColorStop(0.65, 'rgba(0,0,0,0.45)')
      grad.addColorStop(1, 'rgba(0,0,0,0.88)')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, W, H)

      const parsed = parseText(text)
      const PAD = 64
      let bottomY = H - PAD

      // 3. BOTTOM BAR — rounded navy pill that adapts to its content
      const hasBar = parsed.phone || parsed.location
      if (hasBar) {
        const barH = 72
        const barY = H - barH - 28
        const innerPad = 36
        const gap = 40

        // measure pieces
        const phoneStr = parsed.phone ? '☎  ' + parsed.phone : ''
        const locStr = parsed.location ? '◉  ' + parsed.location : ''
        ctx.font = '400 25px Helvetica, Arial, sans-serif'
        const phoneW = phoneStr ? ctx.measureText(phoneStr).width : 0
        ctx.font = '400 23px Helvetica, Arial, sans-serif'
        const locW = locStr ? ctx.measureText(locStr).width : 0

        let contentW = phoneW + locW
        if (phoneStr && locStr) contentW += gap
        const barW = Math.min(contentW + innerPad * 2, W - 56)
        const barX = 28

        rr(ctx, barX, barY, barW, barH, barH / 2)  // full pill radius
        ctx.fillStyle = '#15356e'
        ctx.fill()

        ctx.textBaseline = 'middle'
        const midY = barY + barH / 2
        let cursor = barX + innerPad

        if (phoneStr) {
          ctx.font = '400 25px Helvetica, Arial, sans-serif'
          ctx.fillStyle = '#ffffff'
          ctx.fillText(phoneStr, cursor, midY)
          cursor += phoneW + gap
        }
        if (locStr) {
          ctx.font = '400 23px Helvetica, Arial, sans-serif'
          ctx.fillStyle = '#ffffff'
          ctx.fillText(locStr, cursor, midY)
        }
        bottomY = barY - 26
      }

      // 4. PRICE callout — yellow pill (like GREAL reference)
      if (parsed.price) {
        ctx.font = '700 40px Helvetica, Arial, sans-serif'
        ctx.letterSpacing = '0px'
        const pw = ctx.measureText(parsed.price).width
        const pillW = pw + 56, pillH = 66
        const pillX = PAD, pillY = bottomY - pillH
        rr(ctx, pillX, pillY, pillW, pillH, 16)
        ctx.fillStyle = '#FFE10A'
        ctx.fill()
        ctx.fillStyle = '#111111'
        ctx.textBaseline = 'middle'
        ctx.fillText(parsed.price, pillX + 28, pillY + pillH / 2)
        bottomY = pillY - 22
      }

      // 5. HEADLINE — clean medium-weight uppercase, thin bordered box
      ctx.textBaseline = 'alphabetic'
      const headline = parsed.headline.toUpperCase()
      const fontSize = 64
      const lineH = 76
      ctx.font = `500 ${fontSize}px Helvetica, Arial, sans-serif`
      ctx.letterSpacing = '2px'
      const headLines = wrapText(ctx, headline, W - PAD * 2 - 64)
      const blockH = headLines.length * lineH
      const boxPadX = 30, boxPadY = 22
      // widest line width
      let maxLineW = 0
      for (const l of headLines) maxLineW = Math.max(maxLineW, ctx.measureText(l).width)
      const boxW = maxLineW + boxPadX * 2
      const boxH = blockH + boxPadY * 2 - (lineH - fontSize)
      const boxX = PAD
      const boxY = bottomY - boxH

      // thin white rounded border box
      rr(ctx, boxX, boxY, Math.min(boxW, W - PAD * 2), boxH, 14)
      ctx.lineWidth = 2.5
      ctx.strokeStyle = 'rgba(255,255,255,0.92)'
      ctx.shadowColor = 'rgba(0,0,0,0.45)'
      ctx.shadowBlur = 16
      ctx.stroke()

      // headline text
      let headY = boxY + boxPadY + fontSize - 6
      for (const l of headLines) {
        ctx.fillStyle = '#ffffff'
        ctx.fillText(l, boxX + boxPadX, headY)
        headY += lineH
      }
      ctx.shadowBlur = 0
      ctx.letterSpacing = '0px'

      resolve(canvas.toDataURL('image/jpeg', 0.94))
    }
    img.onerror = () => resolve(imgSrc)
    img.src = imgSrc
  })
}

export default function CrearPage() {
  const supabase = createClient()
  const fileRef = useRef<HTMLInputElement>(null)

  const [step, setStep] = useState(1)
  const [pieceType, setPieceType] = useState('Instagram · 1:1')
  const [instructions, setInstructions] = useState('')
  const [generating, setGenerating] = useState(false)
  const [generatingImg, setGeneratingImg] = useState(false)
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const [imagePrompt, setImagePrompt] = useState('')
  const [finalImage, setFinalImage] = useState<string | null>(null)

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => { setUploadedImage(reader.result as string); setFinalImage(null) }
    reader.readAsDataURL(file)
  }

  const handleGenerate = useCallback(async () => {
    setGenerating(true)
    setFinalImage(null)
    const displayText = instructions || 'Casa de ensueño'

    let baseImage = uploadedImage

    if (!baseImage) {
      // Generate image with HuggingFace
      setGeneratingImg(true)
      const prompt = imagePrompt || 'luxury residence exterior, modern architecture, warm golden hour light, photorealistic, no people'
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ propertyId: 'temp_' + Date.now(), name: prompt, type: 'Residencia', zone: 'México', description: prompt }),
      })
      const data = await res.json().catch(() => ({} as { imageUrl?: string; detail?: string; error?: string }))
      if (!res.ok || !data.imageUrl) {
        alert('Error generando imagen: ' + (data.detail || data.error || `${res.status} ${res.statusText}`))
        setGenerating(false); setGeneratingImg(false); return
      }
      baseImage = data.imageUrl
      setGeneratingImg(false)
    }

    // Compose image + text overlay
    const composed = await composeImageWithText(baseImage!, displayText)
    setFinalImage(composed)
    setGenerating(false)
  }, [uploadedImage, imagePrompt, instructions])

  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [publishState, setPublishState] = useState<'idle' | 'done' | 'error'>('idle')
  const [publishMsg, setPublishMsg] = useState('')

  // Saves the current composed piece to the library and returns its new id,
  // or null if the save failed (an alert is shown in that case).
  const savePiece = async (): Promise<string | null> => {
    if (!finalImage) return null
    // Use the title-like first line of the text as the piece title.
    const title = (instructions || '').split('\n')[0].slice(0, 120) || null
    const res = await fetch('/api/content/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ format: pieceType, copy: instructions, title, imageDataUrl: finalImage }),
    })
    const data = await res.json().catch(() => ({} as { id?: string; detail?: string; error?: string }))
    if (!res.ok || !data.id) {
      alert('No se pudo guardar: ' + (data.detail || data.error || `${res.status} ${res.statusText}`))
      return null
    }
    return data.id
  }

  const handleSave = async () => {
    if (!finalImage) return
    setSaving(true)
    const id = await savePiece()
    setSaving(false)
    if (id) alert('Pieza guardada en tu biblioteca. Ya puedes publicarla en Facebook desde ahí o con el botón de abajo.')
  }

  // One-step "publish to Facebook": saves the piece (needed to get a public
  // image URL) and then publishes it through the Meta route.
  const handlePublish = async () => {
    if (!finalImage) return
    setPublishing(true)
    setPublishState('idle')
    setPublishMsg('')
    const id = await savePiece()
    if (!id) { setPublishing(false); return }

    try {
      const res = await fetch('/api/meta/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pieceId: id }),
      })
      const data = await res.json().catch(() => ({} as { ok?: boolean; error?: string; detail?: string; results?: { ok: boolean; error?: string }[] }))
      if (!res.ok || !data.ok) {
        const detail = data.results?.find((r: { ok: boolean; error?: string }) => !r.ok)?.error || data.detail || data.error || 'No se pudo publicar.'
        setPublishState('error'); setPublishMsg(detail)
        return
      }
      setPublishState('done'); setPublishMsg('Publicado en Facebook. Ya aparece en tu biblioteca y en Métricas.')
    } catch {
      setPublishState('error'); setPublishMsg('Error de red al publicar.')
    } finally {
      setPublishing(false)
    }
  }

  const handleDownload = () => {
    if (!finalImage) return
    const a = document.createElement('a')
    a.href = finalImage
    a.download = `pieza-${Date.now()}.jpg`
    a.click()
  }

  const previewSrc = finalImage || uploadedImage

  return (
    <div className="ss-main-inner" style={{ padding: '28px 38px 24px', maxWidth: 780 }}>
      <div className="ss-crumbs"><span>Crear contenido con IA</span></div>
      <h1 className="ss-h1" style={{ fontSize: 42, marginBottom: 6 }}>Crear <em>pieza.</em></h1>
      <p className="ss-sub" style={{ marginBottom: 28 }}>Elige el formato, añade imagen y dinos qué quieres decir.</p>

      {/* STEP 1 — Tipo de pieza */}
      <div className="ss-card" style={{ marginBottom: 14 }}>
        <div className="ss-card-h" style={{ marginBottom: step === 1 ? 16 : 0 }}>
          <div>
            <div style={{ fontSize: 10.5, letterSpacing: '.22em', textTransform: 'uppercase', color: 'var(--ss-muted)', marginBottom: 2 }}>Paso 1</div>
            <h3 className="t" style={{ fontSize: 18 }}>
              {step > 1
                ? <><em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic' }}>{pieceTypes.find(p => p.key === pieceType)?.l}</em></>
                : 'Tipo de pieza'}
            </h3>
          </div>
          {step > 1 && <button className="ss-btn" onClick={() => { setStep(1); setFinalImage(null) }}>Cambiar</button>}
        </div>

        {step === 1 && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
              {pieceTypes.map(pt => (
                <label key={pt.key} style={{
                  display: 'flex', alignItems: 'center', gap: 14, padding: '12px 14px',
                  borderRadius: 10, cursor: 'pointer',
                  border: `1px solid ${pieceType === pt.key ? 'var(--ss-gold)' : 'rgba(28,38,48,0.1)'}`,
                  background: pieceType === pt.key ? 'rgba(212,176,106,0.06)' : 'transparent',
                  transition: 'all .12s',
                }}>
                  <input type="radio" name="pt" value={pt.key} checked={pieceType === pt.key} onChange={() => setPieceType(pt.key)} style={{ display: 'none' }} />
                  <div style={{ width: 40, height: 40, borderRadius: 8, background: '#0b1117', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--serif)', fontStyle: 'italic', color: 'var(--ss-gold)', fontSize: 14, flexShrink: 0 }}>{pt.icon}</div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{pt.l}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--ss-muted)' }}>{pt.sub}</div>
                  </div>
                </label>
              ))}
            </div>
            <button className="ss-btn ss-btn-dark" onClick={() => setStep(2)}>Continuar</button>
          </>
        )}
      </div>

      {/* STEP 2 */}
      {step >= 2 && (
        <div className="ss-card" style={{ marginBottom: 14 }}>
          <div style={{ marginBottom: 18 }}>
            <div style={{ fontSize: 10.5, letterSpacing: '.22em', textTransform: 'uppercase', color: 'var(--ss-muted)', marginBottom: 2 }}>Paso 2</div>
            <h3 className="t" style={{ fontSize: 18 }}>Imagen y mensaje</h3>
          </div>

          {/* Preview */}
          <div style={{
            position: 'relative', borderRadius: 12, overflow: 'hidden',
            background: 'linear-gradient(135deg, rgba(212,176,106,0.1), rgba(11,17,23,0.4)), repeating-linear-gradient(135deg,#2a2218 0 8px,#1d1812 8px 16px)',
            border: '1px solid rgba(28,38,48,0.1)',
            aspectRatio: '1/1', maxHeight: 340,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {previewSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewSrc} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            ) : (
              <span style={{ color: 'var(--ss-muted)', fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 14 }}>Sin imagen</span>
            )}
            {(generating || generatingImg) && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(11,17,23,0.72)', backdropFilter: 'blur(4px)' }}>
                <span style={{ color: 'var(--ss-gold)', fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 15 }}>
                  {generatingImg ? 'Generando imagen…' : 'Componiendo pieza…'}
                </span>
              </div>
            )}
          </div>

          {/* Upload */}
          <div style={{ marginTop: 10, marginBottom: 18, display: 'flex', gap: 8 }}>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileUpload} />
            <button className="ss-btn" onClick={() => fileRef.current?.click()}>
              <span style={{ display: 'inline-flex' }}>{IcoUpload}</span>
              {uploadedImage ? 'Cambiar imagen' : 'Subir imagen'}
            </button>
            {uploadedImage && (
              <button className="ss-btn" style={{ color: 'var(--ss-muted)' }} onClick={() => { setUploadedImage(null); setFinalImage(null) }}>Quitar</button>
            )}
          </div>

          {/* Si NO hay imagen subida: prompt de descripción para generar con IA */}
          {!uploadedImage && (
            <input
              className="ss-input"
              style={{ marginBottom: 14 }}
              placeholder="Ej: baño con cerámica oscura y espejo LED, cocina con isla de mármol blanco…"
              value={imagePrompt}
              onChange={e => setImagePrompt(e.target.value)}
            />
          )}

          {/* Texto que aparecerá en la imagen */}
          <label className="ss-label" style={{ marginBottom: 8, display: 'block' }}>
            Texto que aparecerá en la imagen
          </label>
          <textarea
            className="ss-textarea"
            rows={3}
            placeholder="Este texto se verá sobre la imagen al generar."
            value={instructions}
            onChange={e => { setInstructions(e.target.value); setFinalImage(null) }}
          />

          <div style={{ marginTop: 16 }}>
            <button
              className="ss-btn ss-btn-gold"
              style={{ width: '100%', justifyContent: 'center', padding: '12px 0' }}
              onClick={handleGenerate}
              disabled={generating || generatingImg}
            >
              <span style={{ display: 'inline-flex' }}>{IcoSpark}</span>
              {generating || generatingImg ? 'Generando…' : 'Generar con IA'}
            </button>
          </div>

          {/* Resultado inline */}
          {finalImage && (
            <div style={{ marginTop: 20, paddingTop: 18, borderTop: '1px solid var(--ss-line)' }}>
              <div style={{ fontSize: 10.5, letterSpacing: '.22em', textTransform: 'uppercase', color: 'var(--ss-gold)', marginBottom: 12 }}>Pieza lista</div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="ss-btn ss-btn-dark" style={{ flex: 1, justifyContent: 'center' }} onClick={handleDownload}>
                  <span style={{ display: 'inline-flex' }}>{IcoDownload}</span>
                  Descargar
                </button>
                <button className="ss-btn ss-btn-gold" onClick={handleSave} disabled={saving || publishing} style={{ flex: 1, justifyContent: 'center' }}>
                  {saving ? 'Guardando…' : 'Guardar en biblioteca'}
                </button>
                <button className="ss-btn" onClick={() => { setFinalImage(null); setPublishState('idle'); setPublishMsg('') }}>
                  Regenerar
                </button>
              </div>

              {/* Publicar a Facebook en un paso (guarda + publica) */}
              <button
                onClick={handlePublish}
                disabled={publishing || saving}
                className="ss-btn"
                style={{
                  marginTop: 10, width: '100%', justifyContent: 'center', gap: 8,
                  background: publishState === 'done' ? 'rgba(126,162,122,0.18)' : '#1877F2',
                  color: publishState === 'done' ? '#3b5a3a' : '#fff',
                  border: 'none', padding: '12px 0',
                  opacity: publishing ? 0.7 : 1,
                }}
              >
                {publishState !== 'done' && IcoFacebook}
                {publishing ? 'Publicando…' : publishState === 'done' ? '✓ Publicado en Facebook' : 'Publicar en Facebook'}
              </button>
              {publishMsg && (
                <p style={{ fontSize: 11.5, marginTop: 8, textAlign: 'center', color: publishState === 'error' ? '#c46d4a' : 'var(--ss-muted)' }}>
                  {publishMsg}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
