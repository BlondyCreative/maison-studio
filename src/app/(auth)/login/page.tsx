'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Link from 'next/link'

export default function LoginPage () {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Correo o contraseña incorrectos.')
        setLoading(false)
        return
      }

      // Navegación dura para que el servidor reciba la cookie de sesión.
      window.location.href = '/inicio'
    } catch {
      setError('No se pudo conectar. Intenta de nuevo.')
      setLoading(false)
    }
  }

  return (
    <div className='ss-auth'>
      {/* Hero */}
      <div className='ss-auth-hero'>
        <div className='ss-auth-hero-content'>
          <div>
            <div className='ss-brand' style={{ padding: '0 0 4px' }}>
              <span className='ss-brand-mark'></span>
              <span className='ss-brand-name'>Shoteby · State</span>
            </div>
            <div className='ss-brand-sub' style={{ margin: '2px 0 0 24px' }}>
              Maison Studio
            </div>
          </div>
          <div>
            <div className='ss-auth-tag' style={{ marginBottom: 18 }}>
              <span className='line'></span>
              <span>Maison Studio · Acceso</span>
            </div>
            <h2>
              Cada propiedad <br />
              <em style={{ fontStyle: 'italic' }}>tiene su historia.</em>
            </h2>
            <p>
              Nosotros la contamos. Acceso limitado al equipo de Shoteby State.
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className='ss-auth-form'>
        <div className='ss-auth-eyebrow'>— Iniciar sesión</div>
        <h1 className='ss-auth-h'>Buenas tardes.</h1>
        <h1 className='ss-auth-h'>
          <span className='gold' style={{ fontStyle: 'italic' }}>
            Pase.
          </span>
        </h1>

        <form
          className='ss-auth-fields'
          onSubmit={handleLogin}
          autoComplete='off'
        >
          <div className='ss-auth-field'>
            <label>Correo del equipo</label>
            <input
              className='ss-auth-input'
              type='email'
              name='ss-correo'
              placeholder='tu@correo.com'
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete='off'
              required
            />
          </div>
          <div className='ss-auth-field'>
            <label>Contraseña</label>
            <input
              className='ss-auth-input'
              type='password'
              name='ss-clave'
              placeholder='••••••••••'
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete='new-password'
              required
            />
          </div>

          {error && (
            <p style={{ color: '#c46d4a', fontSize: 12, textAlign: 'center' }}>
              {error}
            </p>
          )}

          <button className='ss-auth-cta' type='submit' disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar al estudio'}
          </button>
        </form>

        <div
          className='ss-auth-foot'
          style={{
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
            paddingTop: 24
          }}
        >
          <div
            style={{
              width: '100%',
              height: 1,
              background: 'rgba(232,222,205,0.08)'
            }}
          />
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              width: '100%',
              justifyContent: 'center'
            }}
          >
            <span style={{ fontSize: 13, color: 'var(--ss-cream-dim)' }}>
              ¿Nuevo en el equipo?
            </span>
            <Link
              href='/signup'
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '8px 18px',
                borderRadius: 999,
                border: '1px solid rgba(212,176,106,0.4)',
                color: 'var(--ss-gold)',
                fontSize: 11,
                letterSpacing: '.18em',
                textTransform: 'uppercase',
                textDecoration: 'none',
                fontWeight: 600
              }}
            >
              Solicitar acceso
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
