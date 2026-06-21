export const dynamic = 'force-dynamic'
import { createClient } from '@/lib/supabase/server'
import { Radar, Shield, Database, LogOut } from 'lucide-react'
import SignOutButton from './SignOutButton'

export default async function SettingsPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Account and app configuration</p>
      </div>

      {/* Account */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2">
          <Radar className="w-4 h-4 text-gold-400" />
          <h2 className="text-sm font-semibold text-white">Account</h2>
        </div>
        <div>
          <p className="label">Email</p>
          <p className="text-sm text-gray-300">{user?.email}</p>
        </div>
        <div>
          <p className="label">Auth method</p>
          <p className="text-sm text-gray-300">Magic link (passwordless)</p>
        </div>
        <div>
          <p className="label">User ID</p>
          <p className="text-xs text-gray-600 font-mono break-all">{user?.id}</p>
        </div>
        <div>
          <p className="label">Last sign in</p>
          <p className="text-sm text-gray-300">
            {user?.last_sign_in_at
              ? new Date(user.last_sign_in_at).toLocaleString()
              : '—'}
          </p>
        </div>
      </div>

      {/* Security */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-green-400" />
          <h2 className="text-sm font-semibold text-white">Security</h2>
        </div>
        <div className="space-y-3">
          {[
            ['Row Level Security', 'Enabled'],
            ['Private document storage', 'Enabled'],
            ['Data isolation', 'Per user'],
            ['Document access', 'Signed URLs (60s expiry)'],
          ].map(([label, val]) => (
            <div key={label} className="flex items-center justify-between">
              <span className="text-sm text-gray-400">{label}</span>
              <span className="text-xs text-green-400 bg-green-950 border border-green-900 px-2 py-0.5 rounded-full">
                {val}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Data */}
      <div className="card space-y-3">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-blue-400" />
          <h2 className="text-sm font-semibold text-white">Data</h2>
        </div>
        <p className="text-xs text-gray-500 leading-relaxed">
          Your data is stored in Supabase Postgres with row-level security enforced at the database level.
          Only you can read or write your records. Documents are stored in a private Supabase Storage bucket —
          never publicly accessible. Access uses signed URLs that expire after 60 seconds.
        </p>
      </div>

      {/* Sign out */}
      <div className="card">
        <div className="flex items-center gap-2 mb-3">
          <LogOut className="w-4 h-4 text-red-400" />
          <h2 className="text-sm font-semibold text-white">Session</h2>
        </div>
        <SignOutButton />
      </div>
    </div>
  )
}
