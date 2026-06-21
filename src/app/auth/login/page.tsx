'use client'

export const dynamic = 'force-dynamic'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Radar, Zap } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const supabase = createClient()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) {
      setError(error.message)
    } else {
      setSent(true)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-radar-bg flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-radar-card border border-radar-border mb-4">
            <Radar className="w-8 h-8 text-gold-500" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">MJW Life Radar</h1>
          <p className="text-gray-500 text-sm mt-1">Personal command centre</p>
        </div>

        {!sent ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="card">
              <div className="space-y-4">
                <div>
                  <label className="label">Email address</label>
                  <input
                    type="email"
                    className="input"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoFocus
                  />
                </div>

                {error && (
                  <p className="text-red-400 text-xs bg-red-950 border border-red-900 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading || !email}
                  className="btn-primary w-full flex items-center justify-center gap-2 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Zap className="w-4 h-4" />
                  )}
                  {loading ? 'Sending...' : 'Send magic link'}
                </button>
              </div>
            </div>

            <p className="text-center text-xs text-gray-600">
              No password needed. We'll email you a secure link.
            </p>
          </form>
        ) : (
          <div className="card text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-green-950 border border-green-900 flex items-center justify-center mx-auto">
              <Zap className="w-6 h-6 text-green-400" />
            </div>
            <h2 className="text-white font-semibold">Check your inbox</h2>
            <p className="text-gray-500 text-sm">
              We sent a magic link to <span className="text-gold-500">{email}</span>
            </p>
            <button
              onClick={() => setSent(false)}
              className="text-xs text-gray-600 hover:text-gray-400 transition-colors"
            >
              Use a different email
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
