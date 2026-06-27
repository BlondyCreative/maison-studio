import { createClient as createSupabaseClient } from '@supabase/supabase-js'

// Cliente Supabase para Server Components (solo servidor).
//
// El login de la app es propio (MySQL + JWT en la cookie ss_session, ver
// src/proxy.ts), NO Supabase Auth. Por eso nunca hay una sesión de Supabase que
// propagar y la anon key siempre actúa como rol `anon`, al que las políticas RLS
// (definidas para `authenticated`) le niegan todo — las lecturas saldrían vacías.
//
// Como cada página ya está protegida por el proxy de auth, leemos con la service
// role key, que ignora RLS. La secret key vive solo en el servidor, nunca se
// expone al navegador.
export async function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SECRET_KEY
  if (!url || !key) {
    throw new Error(
      'Supabase no está configurado: faltan NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SECRET_KEY en .env.local.',
    )
  }
  return createSupabaseClient(url, key, { auth: { persistSession: false } })
}
