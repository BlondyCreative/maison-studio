export const dynamic = 'force-dynamic'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/Sidebar'

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const userName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Editor'

  return (
    <div className="ss-app">
      <Sidebar userName={userName} userRole="Editor · Maison Studio" />
      <main className="ss-main">
        {children}
      </main>
    </div>
  )
}
