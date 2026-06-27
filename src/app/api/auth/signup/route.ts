import { NextResponse } from 'next/server'
import type { RowDataPacket, ResultSetHeader } from 'mysql2'
import { getPool } from '@/lib/db'
import { hashPassword } from '@/lib/auth'

export async function POST(request: Request) {
  let body: { name?: string; email?: string; password?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Solicitud inválida.' }, { status: 400 })
  }

  const name = (body.name || '').trim()
  const email = (body.email || '').trim().toLowerCase()
  const password = body.password || ''

  if (!email || !password) {
    return NextResponse.json({ error: 'Correo y contraseña son obligatorios.' }, { status: 400 })
  }
  if (password.length < 8) {
    return NextResponse.json({ error: 'La contraseña debe tener al menos 8 caracteres.' }, { status: 400 })
  }

  try {
    const pool = getPool()

    const [existing] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [email]
    )
    if (existing.length > 0) {
      return NextResponse.json({ error: 'Este correo ya tiene una cuenta. Inicia sesión.' }, { status: 409 })
    }

    const passwordHash = await hashPassword(password)
    await pool.query<ResultSetHeader>(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, passwordHash]
    )

    // No iniciamos sesión aquí: el usuario debe ir a /login e ingresar el
    // mismo correo y contraseña que quedaron guardados en MySQL.
    return NextResponse.json({ ok: true }, { status: 201 })
  } catch (err) {
    console.error('[signup]', err)
    return NextResponse.json(
      { error: 'No se pudo conectar con la base de datos. Verifica que MySQL esté corriendo.' },
      { status: 500 }
    )
  }
}
