'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { MoneyItem } from '@/types'
import { format, isPast, isToday } from 'date-fns'
import { Plus, RefreshCw, CheckCircle, AlertTriangle, X } from 'lucide-react'
import clsx from 'clsx'

const STATUSES = ['unpaid', 'paid', 'overdue', 'disputed']

function AddMoneyModal({ onClose, onSave }: { onClose: () => void; onSave: () => void }) {
  const supabase = createClient()
  const [form, setForm] = useState({
    title: '', amount: '', due_date: '', recurring: false, status: 'unpaid', notes: ''
  })
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('money_items').insert({
      ...form,
      user_id: user!.id,
      amount: parseFloat(form.amount),
      due_date: form.due_date || null,
      notes: form.notes || null,
    })
    setLoading(false)
    onSave()
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-radar-card border border-radar-border rounded-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-4 border-b border-radar-border">
          <h2 className="text-sm font-semibold text-white">Add money item</h2>
          <button onClick={onClose} className="text-gray-600 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          <div>
            <label className="label">Title *</label>
            <input type="text" className="input" required
              value={form.title} onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Amount (R) *</label>
              <input type="number" step="0.01" className="input" required
                value={form.amount} onChange={(e) => setForm(f => ({ ...f, amount: e.target.value }))} />
            </div>
            <div>
              <label className="label">Due date</label>
              <input type="date" className="input"
                value={form.due_date} onChange={(e) => setForm(f => ({ ...f, due_date: e.target.value }))} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={(e) => setForm(f => ({ ...f, status: e.target.value }))}>
                {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 accent-yellow-400"
                  checked={form.recurring} onChange={(e) => setForm(f => ({ ...f, recurring: e.target.checked }))} />
                <span className="text-sm text-gray-400">Recurring</span>
              </label>
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input resize-none" rows={2}
              value={form.notes} onChange={(e) => setForm(f => ({ ...f, notes: e.target.value }))} />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 disabled:opacity-50">
            {loading ? 'Saving...' : 'Add item'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default function MoneyPage() {
  const supabase = createClient()
  const [items, setItems] = useState<MoneyItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)

  async function load() {
    const { data: { user } } = await supabase.auth.getUser()
    const { data } = await supabase.from('money_items').select('*').eq('user_id', user!.id).order('due_date', { ascending: true, nullsFirst: false })
    setItems(data ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function markPaid(id: string) {
    await supabase.from('money_items').update({ status: 'paid' }).eq('id', id)
    load()
  }

  const totalOpen = items.filter(i => i.status !== 'paid').reduce((s, i) => s + i.amount, 0)
  const overdue = items.filter(i => i.status !== 'paid' && i.due_date && isPast(new Date(i.due_date)))

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white">Money Watch</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {overdue.length > 0 && <span className="text-red-400">{overdue.length} overdue · </span>}
            R{totalOpen.toLocaleString()} open exposure
          </p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-1.5">
          <Plus className="w-4 h-4" />
          Add
        </button>
      </div>

      {/* Total exposure banner */}
      {totalOpen > 0 && (
        <div className="card bg-gradient-to-r from-orange-950/50 to-radar-card border-orange-900/50 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-400" />
              <span className="text-sm text-orange-300 font-medium">Total open exposure</span>
            </div>
            <span className="text-xl font-bold text-orange-400 font-mono">
              R{totalOpen.toLocaleString()}
            </span>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <span className="w-6 h-6 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-600 text-sm">No money items tracked yet.</p>
          <button onClick={() => setShowAdd(true)} className="text-gold-500 text-sm mt-1 hover:underline">
            Add your first item →
          </button>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-radar-border">
                  <th className="text-left px-4 py-3 text-xs text-gray-600 font-medium uppercase tracking-wider">Item</th>
                  <th className="text-right px-4 py-3 text-xs text-gray-600 font-medium uppercase tracking-wider">Amount</th>
                  <th className="text-left px-4 py-3 text-xs text-gray-600 font-medium uppercase tracking-wider hidden sm:table-cell">Due</th>
                  <th className="text-left px-4 py-3 text-xs text-gray-600 font-medium uppercase tracking-wider hidden md:table-cell">Status</th>
                  <th className="px-4 py-3 text-xs text-gray-600 font-medium uppercase tracking-wider hidden sm:table-cell">Rec.</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-radar-border">
                {items.map((item) => {
                  const isOver = item.status !== 'paid' && item.due_date && isPast(new Date(item.due_date))
                  return (
                    <tr key={item.id} className={clsx('transition-colors', isOver ? 'bg-red-950/10' : 'hover:bg-radar-surface')}>
                      <td className="px-4 py-3">
                        <div className="font-medium text-white">{item.title}</div>
                        {item.notes && <div className="text-xs text-gray-600 mt-0.5 truncate max-w-[200px]">{item.notes}</div>}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className={clsx('font-mono font-semibold', item.status === 'paid' ? 'text-gray-600 line-through' : 'text-gold-400')}>
                          R{item.amount.toLocaleString()}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        {item.due_date ? (
                          <span className={clsx('text-xs', isOver ? 'text-red-400' : isToday(new Date(item.due_date)) ? 'text-orange-400' : 'text-gray-500')}>
                            {format(new Date(item.due_date), 'd MMM yyyy')}
                          </span>
                        ) : <span className="text-gray-700 text-xs">—</span>}
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className={clsx('text-xs px-2 py-0.5 rounded-full border', {
                          'bg-green-950 text-green-400 border-green-900': item.status === 'paid',
                          'bg-red-950 text-red-400 border-red-900': item.status === 'overdue',
                          'bg-orange-950 text-orange-400 border-orange-900': item.status === 'unpaid',
                          'bg-gray-900 text-gray-400 border-gray-800': item.status === 'disputed',
                        })}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center hidden sm:table-cell">
                        {item.recurring && <RefreshCw className="w-3.5 h-3.5 text-gray-500 mx-auto" />}
                      </td>
                      <td className="px-4 py-3">
                        {item.status !== 'paid' && (
                          <button
                            onClick={() => markPaid(item.id)}
                            className="text-green-600 hover:text-green-400 transition-colors"
                            title="Mark paid"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showAdd && <AddMoneyModal onClose={() => setShowAdd(false)} onSave={() => { setShowAdd(false); load() }} />}
    </div>
  )
}
