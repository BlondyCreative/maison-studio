'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface PublishButtonProps {
  /** Publish a library content piece … */
  pieceId?: string
  /** … or a property's main photo directly. One of the two is required. */
  propertyId?: string
  hasImage: boolean
  published?: boolean
  /** 'card' = compact (library); 'block' = full-width (property page). */
  variant?: 'card' | 'block'
}

export default function PublishButton({ pieceId, propertyId, hasImage, published, variant = 'card' }: PublishButtonProps) {
  const router = useRouter()
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [msg, setMsg] = useState('')

  const publish = async () => {
    if (!hasImage) { setState('error'); setMsg('No hay foto que publicar. Sube o genera una primero.'); return }
    setState('loading'); setMsg('')
    try {
      const res = await fetch('/api/meta/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pieceId ? { pieceId } : { propertyId }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        const detail = data.results?.find((r: { ok: boolean; error?: string }) => !r.ok)?.error || data.error || 'No se pudo publicar.'
        setState('error'); setMsg(detail)
        return
      }
      const where = (data.results as { platform: string; ok: boolean }[])
        .filter(r => r.ok)
        .map(r => (r.platform === 'facebook' ? 'Facebook' : 'Instagram'))
        .join(' y ')
      setState('done'); setMsg(`Publicado en ${where}. Ya aparece en Métricas.`)
      router.refresh()
    } catch {
      setState('error'); setMsg('Error de red al publicar.')
    }
  }

  const FbIco = (
    <svg viewBox="0 0 16 16" width={14} height={14} fill="currentColor" style={{ display: 'inline-flex' }}>
      <path d="M16 8a8 8 0 1 0-9.25 7.9v-5.59H4.7V8h2.05V6.22c0-2.03 1.21-3.15 3.06-3.15.89 0 1.81.16 1.81.16v1.99h-1.02c-1 0-1.31.62-1.31 1.26V8h2.24l-.36 2.31H9.29v5.59A8 8 0 0 0 16 8Z"/>
    </svg>
  )

  const label =
    state === 'loading' ? 'Publicando…' :
    state === 'done' ? '✓ Publicado' :
    published ? 'Volver a publicar en Facebook' : 'Publicar en Facebook'

  if (variant === 'block') {
    return (
      <>
        <button
          onClick={publish}
          disabled={state === 'loading' || !hasImage}
          className="ss-btn"
          style={{
            marginTop: 8, width: '100%', justifyContent: 'center', gap: 8,
            background: state === 'done' ? 'rgba(126,162,122,0.18)' : '#1877F2',
            color: state === 'done' ? '#3b5a3a' : '#fff',
            border: 'none', opacity: hasImage ? 1 : 0.55,
          }}
        >
          {state !== 'done' && FbIco}
          {label}
        </button>
        {msg && (
          <p style={{ fontSize: 11, marginTop: 6, textAlign: 'center', color: state === 'error' ? '#c46d4a' : 'var(--ss-muted)' }}>{msg}</p>
        )}
      </>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
      <button
        onClick={publish}
        disabled={state === 'loading'}
        title={hasImage ? 'Publicar en Facebook e Instagram' : 'Sin imagen guardada'}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          fontSize: 11, padding: '5px 10px', borderRadius: 7, cursor: 'pointer',
          border: 'none',
          background: state === 'done' ? 'rgba(126,162,122,0.18)' : '#1877F2',
          color: state === 'done' ? '#3b5a3a' : '#fff',
          opacity: hasImage ? 1 : 0.5,
        }}
      >
        {state !== 'done' && FbIco}
        {state === 'loading' ? 'Publicando…' : state === 'done' ? '✓ Publicado' : published ? 'Republicar' : 'Publicar'}
      </button>
      {msg && (
        <span style={{ fontSize: 9.5, maxWidth: 150, textAlign: 'right', color: state === 'error' ? '#c46d4a' : 'var(--ss-muted)' }}>
          {msg}
        </span>
      )}
    </div>
  )
}
