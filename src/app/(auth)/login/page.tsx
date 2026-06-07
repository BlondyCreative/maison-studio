'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError('Correo o contraseña incorrectos.')
      setLoading(false)
    } else {
      router.push('/inicio')
    }
  }

  return (
    <div className="ss-auth">
      {/* Hero */}
      <div className="ss-auth-hero">
        <div className="ss-auth-hero-content">
          <div>
            <div className="ss-brand" style={{ padding: '0 0 4px' }}>
              <span className="ss-brand-mark"></span>
              <span className="ss-brand-name">Shoteby · State</span>
            </div>
            <div className="ss-brand-sub" style={{ margin: '2px 0 0 24px' }}>Maison Studio</div>
          </div>
          <div>
            <div className="ss-auth-tag" style={{ marginBottom: 18 }}>
              <span className="line"></span>
              <span>Maison Studio · Acceso</span>
            </div>
            <h2>La cocina detrás <br /><em style={{ fontStyle: 'italic' }}>de cada edición.</em></h2>
            <p>Aquí se redactan, se traducen y se publican las casas. Acceso limitado al equipo de Shoteby State.</p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="ss-auth-form">
        <div className="ss-auth-eyebrow">— Iniciar sesión</div>
        <h1 className="ss-auth-h">Buenas tardes.</h1>
        <h1 className="ss-auth-h"><span className="gold" style={{ fontStyle: 'italic' }}>Pase.</span></h1>

        <form className="ss-auth-fields" onSubmit={handleLogin}>
          <div className="ss-auth-field">
            <label>Correo del equipo</label>
            <input
              className="ss-auth-input"
              type="email"
              placeholder="tu@shoteby.estate"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="ss-auth-field">
            <label>Contraseña</label>
            <input
              className="ss-auth-input"
              type="password"
              placeholder="••••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="ss-auth-row">
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <div
                style={{
                  width: 14, height: 14, borderRadius: 3,
                  border: '1px solid var(--ss-gold)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: remember ? 'rgba(212,176,106,0.15)' : 'transparent',
                  cursor: 'pointer',
                }}
                onClick={() => setRemember(!remember)}
              >
                {remember && (
                  <svg width="9" height="9" viewBox="0 0 16 16" fill="none" stroke="#d4b06a" strokeWidth="2">
                    <path d="m3 8.5 3.2 3L13 5"/>
                  </svg>
                )}
              </div>
              <span>Mantener sesión iniciada</span>
            </label>
            <a href="#" style={{ color: 'var(--ss-gold)', fontSize: 10.5, letterSpacing: '.18em', textTransform: 'uppercase' }}>
              ¿Olvidaste tu clave?
            </a>
          </div>

          {error && (
            <p style={{ color: '#c46d4a', fontSize: 12, textAlign: 'center' }}>{error}</p>
          )}

          <button className="ss-auth-cta" type="submit" disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar al estudio'}
          </button>
        </form>

        <div className="ss-auth-foot" style={{ flexDirection: 'column', alignItems: 'center', gap: 14, paddingTop: 24 }}>
          <div style={{ width: '100%', height: 1, background: 'rgba(232,222,205,0.08)' }}></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', justifyContent: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--ss-cream-dim)' }}>¿Nuevo en el equipo?</span>
            <Link href="/signup" style={{
              display: 'inline-flex', alignItems: 'center',
              padding: '8px 18px', borderRadius: 999,
              border: '1px solid rgba(212,176,106,0.4)',
              color: 'var(--ss-gold)',
              fontSize: 11, letterSpacing: '.18em', textTransform: 'uppercase',
              textDecoration: 'none', fontWeight: 600,
              transition: 'background .15s',
            }}>
              Solicitar acceso
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
