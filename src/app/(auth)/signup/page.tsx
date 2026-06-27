'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Link from 'next/link'

export default function SignupPage () {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Ocurrió un error. Intenta de nuevo.')
        setLoading(false)
        return
      }

      // Cuenta creada y sesión iniciada. Navegación dura al estudio.
      window.location.href = '/login'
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
              <span>Maison Studio · Nuevo acceso</span>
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
        <div className='ss-auth-eyebrow'>— Nuevo en el estudio</div>

        <h1 className='ss-auth-h'>
          <span style={{ fontStyle: 'italic' }}>Regístrate.</span>
        </h1>
        <form
          className='ss-auth-fields'
          onSubmit={handleSignup}
          autoComplete='off'
        >
          <div className='ss-auth-field'>
            <label>Nombre</label>
            <input
              className='ss-auth-input'
              name='ss-nombre'
              placeholder='Tu nombre completo'
              value={name}
              onChange={e => setName(e.target.value)}
              autoComplete='off'
              required
            />
          </div>
          <div className='ss-auth-field'>
            <label>Correo</label>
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
              placeholder='Mínimo 8 caracteres'
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete='new-password'
              minLength={8}
              required
            />
          </div>
          {error && (
            <p style={{ color: '#c46d4a', fontSize: 12, textAlign: 'center' }}>
              {error}
            </p>
          )}
          <button className='ss-auth-cta' type='submit' disabled={loading}>
            {loading ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </form>

        <div className='ss-auth-foot'>
          <span>¿Ya tienes cuenta?</span>
          <Link
            href='/login'
            style={{
              color: 'var(--ss-cream)',
              fontSize: 10,
              letterSpacing: '.24em',
              textTransform: 'uppercase',
              textDecoration: 'none'
            }}
          >
            Iniciar sesión
          </Link>
        </div>
      </div>
    </div>
  )
}
