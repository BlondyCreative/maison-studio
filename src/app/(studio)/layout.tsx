export const dynamic = 'force-dynamic'

import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import Sidebar from '@/components/Sidebar'

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()

  if (!session) redirect('/login')

  const userName = session.name || session.email.split('@')[0] || 'Editor'

  return (
    <div className="ss-app">
      <Sidebar userName={userName} userRole="Editor · Maison Studio" />
      <main className="ss-main">
        {children}
      </main>
    </div>
  )
}
