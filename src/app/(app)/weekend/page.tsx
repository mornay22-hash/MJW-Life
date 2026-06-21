'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { LifeItem, ItemStatus } from '@/types'
import { Zap, Trophy, Star, Coffee, CheckCircle } from 'lucide-react'

const POINTS: Record<string, number> = { critical: 10, high: 7, medium: 4, low: 2 }

export default function WeekendPage() {
  const supabase = createClient()
  const [items, setItems] = useState<LifeItem[]>([])
  const [loading, setLoading] = useState(true)
  const [completed, setCompleted] = useState<string[]>([])

  async function load() {
    const { data: { user } } = await supabase.auth.getUser()
    const { data } = await supabase
      .from('life_items')
      .select('*')
      .eq('user_id', user!.id)
      .neq('status', 'done')
      .neq('status', 'parked')
      .order('created_at', { ascending: false })
    setItems(data ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function markDone(id: string) {
    setCompleted(prev => [...prev, id])
    await supabase.from('life_items').update({ status: 'done' as ItemStatus }).eq('id', id)
  }

  const sorted = [...items].sort((a, b) => {
    const order = { critical: 0, high: 1, medium: 2, low: 3 }
    return (order[a.priority as keyof typeof order] ?? 4) - (order[b.priority as keyof typeof order] ?? 4)
  })

  const topThree = sorted.slice(0, 3)
  const quickWins = sorted.filter(i => i.priority === 'low' || (i.priority === 'medium' && !i.due_date)).slice(0, 3)
  const ignore = sorted.filter(i => i.priority === 'low').slice(-1)

  const score = completed.reduce((total, id) => {
    const item = items.find(i => i.id === id)
    return total + (POINTS[item?.priority ?? 'low'] ?? 2)
  }, 0)

  const maxScore = topThree.reduce((t, i) => t + (POINTS[i.priority] ?? 2), 0) + quickWins.reduce((t, i) => t + (POINTS[i.priority] ?? 2), 0)

  function ItemRow({ item }: { item: LifeItem }) {
    const done = completed.includes(item.id)
    const pointVal = POINTS[item.priority] ?? 2
    return (
      <div className={`flex items-center gap-3 p-3 rounded-xl transition-all ${done ? 'opacity-40' : 'hover:bg-radar-surface'}`}>
        <button
          onClick={() => !done && markDone(item.id)}
          disabled={done}
          className={`w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
            done ? 'bg-green-500 border-green-500' : 'border-radar-muted hover:border-gold-500'
          }`}
        >
          {done && <CheckCircle className="w-3.5 h-3.5 text-white" />}
        </button>
        <div className="flex-1 min-w-0">
          <p className={`text-sm ${done ? 'line-through text-gray-600' : 'text-white'}`}>{item.title}</p>
          <p className="text-xs text-gray-600 capitalize">{item.category.replace('_', ' ')}</p>
        </div>
        <span className="text-xs font-mono text-gold-500 font-bold flex-shrink-0">+{pointVal}</span>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <span className="w-6 h-6 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-lg space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Zap className="w-5 h-5 text-gold-400" />
          Weekend Mode
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">Focus. Finish. Win.</p>
      </div>

      {/* Score */}
      <div className="card bg-gradient-to-br from-gold-500/10 to-radar-card border-gold-500/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-gold-400" />
            <span className="text-sm font-semibold text-gold-300">Weekend Score</span>
          </div>
          <div className="text-right">
            <span className="text-3xl font-bold text-gold-400 font-mono">{score}</span>
            {maxScore > 0 && <span className="text-sm text-gray-600"> / {maxScore}</span>}
          </div>
        </div>
        {completed.length > 0 && (
          <p className="text-xs text-gold-600 mt-2">
            {completed.length} item{completed.length !== 1 ? 's' : ''} done this weekend 🎯
          </p>
        )}
      </div>

      {/* Top 3 priorities */}
      <div className="card">
        <div className="flex items-center gap-2 mb-3">
          <Star className="w-4 h-4 text-orange-400" />
          <h2 className="text-sm font-semibold text-white">3 Things to Finish</h2>
        </div>
        {topThree.length === 0 ? (
          <p className="text-xs text-gray-600 py-2">Nothing urgent. Enjoy the weekend! 🎉</p>
        ) : (
          <div className="space-y-1">
            {topThree.map(item => <ItemRow key={item.id} item={item} />)}
          </div>
        )}
      </div>

      {/* Quick wins */}
      <div className="card">
        <div className="flex items-center gap-2 mb-3">
          <Zap className="w-4 h-4 text-green-400" />
          <h2 className="text-sm font-semibold text-white">3 Quick Wins</h2>
        </div>
        {quickWins.length === 0 ? (
          <p className="text-xs text-gray-600 py-2">No quick wins available — nice work!</p>
        ) : (
          <div className="space-y-1">
            {quickWins.map(item => <ItemRow key={item.id} item={item} />)}
          </div>
        )}
      </div>

      {/* Ignore */}
      {ignore.length > 0 && (
        <div className="card border-dashed border-gray-800">
          <div className="flex items-center gap-2 mb-3">
            <Coffee className="w-4 h-4 text-gray-600" />
            <h2 className="text-sm font-semibold text-gray-500">Safely Ignore This Weekend</h2>
          </div>
          {ignore.map(item => (
            <p key={item.id} className="text-sm text-gray-700 line-through">{item.title}</p>
          ))}
        </div>
      )}
    </div>
  )
}
