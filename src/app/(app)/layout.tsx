export const dynamic = 'force-dynamic'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/layout/Sidebar'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  return (
    <div className="flex min-h-screen bg-radar-bg">
      <Sidebar userEmail={user.email ?? ''} />
      <main className="flex-1 lg:ml-64 min-h-screen">
        <div className="max-w-6xl mx-auto p-4 lg:p-6">
          {children}
        </div>
      </main>
    </div>
  )
}
