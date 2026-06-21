'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  Radar,
  LayoutDashboard,
  Plus,
  Kanban,
  DollarSign,
  FolderOpen,
  Users,
  Zap,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { useState } from 'react'
import clsx from 'clsx'

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/capture', label: 'Capture', icon: Plus },
  { href: '/radar', label: 'Radar Board', icon: Kanban },
  { href: '/money', label: 'Money Watch', icon: DollarSign },
  { href: '/documents', label: 'Document Vault', icon: FolderOpen },
  { href: '/followups', label: 'Follow-Ups', icon: Users },
  { href: '/weekend', label: 'Weekend Mode', icon: Zap },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar({ userEmail }: { userEmail: string }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [open, setOpen] = useState(false)

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  const NavContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-4 border-b border-radar-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gold-gradient flex items-center justify-center flex-shrink-0">
            <Radar className="w-4 h-4 text-black" />
          </div>
          <div>
            <p className="text-sm font-bold text-white tracking-tight">MJW Life Radar</p>
            <p className="text-xs text-gray-600 truncate max-w-[140px]">{userEmail}</p>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 p-3 space-y-0.5">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all',
                active
                  ? 'bg-gold-500/10 text-gold-400 font-medium border border-gold-500/20'
                  : 'text-gray-500 hover:text-gray-300 hover:bg-radar-muted/50'
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Sign out */}
      <div className="p-3 border-t border-radar-border">
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-600 hover:text-red-400 hover:bg-red-950/20 transition-all w-full"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col bg-radar-surface border-r border-radar-border z-40">
        <NavContent />
      </aside>

      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-radar-surface border-b border-radar-border flex items-center justify-between px-4 z-40">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gold-gradient flex items-center justify-center">
            <Radar className="w-3.5 h-3.5 text-black" />
          </div>
          <span className="text-sm font-bold text-white">MJW Life Radar</span>
        </div>
        <button
          onClick={() => setOpen(!open)}
          className="text-gray-400 hover:text-white transition-colors"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <aside className="relative w-72 bg-radar-surface border-r border-radar-border flex flex-col">
            <NavContent />
          </aside>
        </div>
      )}

      {/* Mobile top padding */}
      <div className="lg:hidden h-14" />
    </>
  )
}
