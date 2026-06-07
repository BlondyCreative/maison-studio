'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function SignupPage() {
  const router = useRouter()
  const supabase = createClient()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Step 1: Create user via admin API (no email confirmation needed)
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    })
    const json = await res.json()

    if (!res.ok) {
      setError(json.error || 'Ocurrió un error. Intenta de nuevo.')
      setLoading(false)
      return
    }

    // Step 2: Sign in immediately with the new credentials
    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password })
    if (loginError) {
      setError('Cuenta creada. Ahora inicia sesión.')
      setLoading(false)
      setTimeout(() => router.push('/login'), 1500)
      return
    }

    setSuccess(true)
    setTimeout(() => router.push('/login'), 2000)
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
              <span>Maison Studio · Nuevo acceso</span>
            </div>
            <h2>Cada casa <br /><em style={{ fontStyle: 'italic' }}>tiene su voz.</em></h2>
            <p>Te damos las herramientas. Tú pones el carácter. Bienvenido al estudio editorial de Shoteby State.</p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="ss-auth-form">
        <div className="ss-auth-eyebrow">— Nuevo en el estudio</div>
        <h1 className="ss-auth-h"><span style={{ fontStyle: 'italic' }}>Regístrate.</span></h1>

        {success ? (
          <div style={{ marginTop: 40, textAlign: 'center' }}>
            <p style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 26, color: 'var(--ss-gold)' }}>Cuenta creada.</p>
            <p style={{ fontSize: 13, color: 'var(--ss-cream-dim)', marginTop: 10, lineHeight: 1.5 }}>
              Redirigiendo al login…
            </p>
          </div>
        ) : (
          <form className="ss-auth-fields" onSubmit={handleSignup}>
            <div className="ss-auth-field">
              <label>Nombre</label>
              <input
                className="ss-auth-input"
                placeholder="Tu nombre completo"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </div>
            <div className="ss-auth-field">
              <label>Correo</label>
              <input
                className="ss-auth-input"
                type="email"
                placeholder="tu@correo.com"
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
                placeholder="Mínimo 10 caracteres"
                value={password}
                onChange={e => setPassword(e.target.value)}
                minLength={10}
                required
              />
            </div>

            {error && (
              <p style={{ color: '#c46d4a', fontSize: 12, textAlign: 'center' }}>{error}</p>
            )}

            <button className="ss-auth-cta" type="submit" disabled={loading}>
              {loading ? 'Creando cuenta...' : 'Crear cuenta'}
            </button>
          </form>
        )}

        <div className="ss-auth-foot">
          <span>¿Ya tienes cuenta?</span>
          <Link href="/login" style={{ color: 'var(--ss-cream)', fontSize: 10, letterSpacing: '.24em', textTransform: 'uppercase', textDecoration: 'none' }}>
            Iniciar sesión
          </Link>
        </div>
      </div>
    </div>
  )
}
