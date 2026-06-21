import Link from 'next/link'
import { Radar } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-radar-bg flex items-center justify-center p-4">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-radar-card border border-radar-border mb-6">
          <Radar className="w-8 h-8 text-gold-500" />
        </div>
        <h1 className="text-4xl font-bold text-white mb-2">404</h1>
        <p className="text-gray-500 text-sm mb-6">Page not found. Off the radar.</p>
        <Link href="/dashboard" className="btn-primary inline-flex items-center gap-2">
          Back to dashboard
        </Link>
      </div>
    </div>
  )
}
