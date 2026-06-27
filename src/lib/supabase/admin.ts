import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

// Error de configuración: faltan variables de entorno. Se trata aparte para
// devolver 503 (servicio no configurado) en vez de 500 (error interno).
export class ConfigError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ConfigError'
  }
}

// Cliente Supabase con la *service role key* para uso exclusivo en el servidor
// (subida a Storage, escrituras a tablas). Valida el entorno y lanza un
// ConfigError legible en lugar de dejar que supabase-js explote de forma opaca
// — un createClient(undefined, undefined) lanza una excepción síncrona que, sin
// captura, produce una respuesta 500 con cuerpo vacío y rompe res.json() en el
// cliente ("Unexpected end of JSON input").
export function getServiceClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SECRET_KEY
  if (!url || !key) {
    throw new ConfigError(
      'Supabase no está configurado. Añade NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SECRET_KEY a .env.local (ver .env.example).',
    )
  }
  return createClient(url, key, { auth: { persistSession: false } })
}

type RouteHandler = (req: NextRequest) => Promise<Response> | Response

// Envuelve un handler de ruta para que CUALQUIER excepción se convierta en una
// respuesta JSON. Así el cliente siempre puede hacer res.json() con seguridad.
export function withJsonErrors(handler: RouteHandler): RouteHandler {
  return async (req: NextRequest) => {
    try {
      return await handler(req)
    } catch (e: unknown) {
      const err = e instanceof Error ? e : new Error(String(e))
      const isConfig = err instanceof ConfigError
      console.error('[api] error no controlado en la ruta:', err)
      return NextResponse.json(
        {
          error: isConfig ? err.message : 'Error interno del servidor',
          detail: err.message,
        },
        { status: isConfig ? 503 : 500 },
      )
    }
  }
}
