import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtVerify } from 'jose'

const COOKIE_NAME = 'ss_session'
const SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || 'dev-insecure-secret-change-me'
)

const PUBLIC_ROUTES = ['/login', '/signup']

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const isPublic = PUBLIC_ROUTES.some((p) => pathname.startsWith(p))

  const token = request.cookies.get(COOKIE_NAME)?.value
  let isAuthed = false
  if (token) {
    try {
      await jwtVerify(token, SECRET)
      isAuthed = true
    } catch {
      isAuthed = false
    }
  }

  // Usuario sin sesión intentando entrar a una ruta protegida → login
  if (!isPublic && !isAuthed) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Nota: login/signup SIEMPRE se muestran, aunque ya exista sesión.
  // (No se reenvía al estudio automáticamente.)
  return NextResponse.next()
}

export const config = {
  matcher: [
    // Todas las rutas excepto estáticos, imágenes y las API de auth.
    '/((?!_next|api/auth|.*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
  ],
}
