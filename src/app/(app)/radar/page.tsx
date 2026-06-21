'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { LifeItem, ItemStatus } from '@/types'
import { format, isPast } from 'date-fns'
import { Plus, DollarSign, User, Calendar, Pencil, ChevronDown } from 'lucide-react'
import Link from 'next/link'
import clsx from 'clsx'
import EditItemModal from '@/components/ui/EditItemModal'

const COLUMNS: { status: ItemStatus; label: string; color: string }[] = [
  { status: 'new', label: 'New', color: 'border-t-gray-500' },
  { status: 'needs_action', label: 'Needs Action', color: 'border-t-red-500' },
  { status: 'waiting', label: 'Waiting', color: 'border-t-yellow-500' },
  { status: 'done', label: 'Done', color: 'border-t-green-500' },
  { status: 'parked', label: 'Parked', color: 'border-t-gray-700' },
]

function PriorityDot({ priority }: { priority: string }) {
  const colors: Record<string, string> = {
    critical: 'bg-red-400',
    high: 'bg-orange-400',
    medium: 'bg-yellow-400',
    low: 'bg-green-400',
  }
  return <span className={`w-2 h-2 rounded-full flex-shrink-0 mt-1 ${colors[priority] ?? 'bg-gray-400'}`} />
}

function ItemCard({
  item,
  onStatusChange,
  onEdit,
}: {
  item: LifeItem
  onStatusChange: (id: string, status: ItemStatus) => void
  onEdit: (item: LifeItem) => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <div className="bg-radar-surface border border-radar-border rounded-xl p-3 space-y-2 group hover:border-radar-muted transition-colors">
      <div className="flex items-start gap-2">
        <PriorityDot priority={item.priority} />
        <div className="flex-1 min-w-0">
          <p className="text-sm text-white font-medium leading-snug">{item.title}</p>
          <p className="text-xs text-gray-600 capitalize mt-0.5">{item.category.replace('_', ' ')}</p>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={() => onEdit(item)}
            className="text-gray-700 hover:text-gold-400 transition-colors p-0.5 opacity-0 group-hover:opacity-100"
            title="Edit item"
          >
            <Pencil className="w-3 h-3" />
          </button>
          <button
            onClick={() => setOpen(!open)}
            className="text-gray-700 hover:text-gray-400 transition-colors p-0.5"
          >
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {item.due_date && (
          <span className={`flex items-center gap-1 text-xs ${
            isPast(new Date(item.due_date)) ? 'text-red-400' : 'text-gray-600'
          }`}>
            <Calendar className="w-3 h-3" />
            {format(new Date(item.due_date), 'd MMM')}
          </span>
        )}
        {item.amount && (
          <span className="flex items-center gap-1 text-xs text-gold-500">
            <DollarSign className="w-3 h-3" />
            R{item.amount.toLocaleString()}
          </span>
        )}
        {item.person && (
          <span className="flex items-center gap-1 text-xs text-gray-600">
            <User className="w-3 h-3" />
            {item.person}
          </span>
        )}
      </div>

      {open && (
        <div className="pt-1 border-t border-radar-border space-y-2">
          {item.next_action && (
            <p className="text-xs text-gray-500">
              <span className="text-gray-700">Next: </span>{item.next_action}
            </p>
          )}
          {item.description && (
            <p className="text-xs text-gray-600 leading-relaxed">{item.description}</p>
          )}
          <div className="flex gap-1 flex-wrap">
            {COLUMNS.filter(c => c.status !== item.status).map(col => (
              <button
                key={col.status}
                onClick={() => onStatusChange(item.id, col.status)}
                className="text-xs px-2 py-0.5 rounded bg-radar-muted text-gray-400 hover:text-white transition-colors"
              >
                → {col.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default function RadarPage() {
  const supabase = createClient()
  const [items, setItems] = useState<LifeItem[]>([])
  const [loading, setLoading] = useState(true)
  const [editItem, setEditItem] = useState<LifeItem | null>(null)
  const [filter, setFilter] = useState<'all' | 'critical' | 'high'>('all')

  async function load() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from('life_items')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    setItems(data ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function handleStatusChange(id: string, status: ItemStatus) {
    await supabase.from('life_items').update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    setItems(prev => prev.map(i => i.id === id ? { ...i, status } : i))
  }

  const filtered = filter === 'all' ? items :
    items.filter(i => i.priority === filter)

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-bold text-white">Radar Board</h1>
          <p className="text-sm text-gray-500 mt-0.5">{items.length} items tracked</p>
        </div>
        <Link href="/capture" className="btn-primary flex items-center gap-1.5">
          <Plus className="w-4 h-4" />
          Add
        </Link>
      </div>

      {/* Filter bar */}
      <div className="flex gap-2 mb-4">
        {(['all', 'critical', 'high'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={clsx(
              'text-xs px-3 py-1.5 rounded-full border transition-colors capitalize',
              filter === f
                ? 'bg-gold-500/10 border-gold-500/30 text-gold-400'
                : 'border-radar-border text-gray-500 hover:text-gray-300'
            )}
          >
            {f === 'all' ? 'All items' : f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <span className="w-6 h-6 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {COLUMNS.map(({ status, label, color }) => {
            const col = filtered.filter(i => i.status === status)
            return (
              <div key={status} className="flex-shrink-0 w-72">
                <div className={`card border-t-2 ${color}`}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-white">{label}</span>
                    <span className="text-xs text-gray-600 bg-radar-surface px-2 py-0.5 rounded-full">
                      {col.length}
                    </span>
                  </div>
                  <div className="space-y-2 min-h-[60px]">
                    {col.length === 0 ? (
                      <p className="text-xs text-gray-700 py-4 text-center">Empty</p>
                    ) : (
                      col.map(item => (
                        <ItemCard
                          key={item.id}
                          item={item}
                          onStatusChange={handleStatusChange}
                          onEdit={setEditItem}
                        />
                      ))
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {editItem && (
        <EditItemModal
          item={editItem}
          onClose={() => setEditItem(null)}
          onSave={() => { setEditItem(null); load() }}
        />
      )}
    </div>
  )
}
