'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { CATEGORIES, ITEM_TYPES, PRIORITIES, STATUSES, type LifeItem } from '@/types'
import { X, Trash2 } from 'lucide-react'

interface Props {
  item: LifeItem
  onClose: () => void
  onSave: () => void
}

export default function EditItemModal({ item, onClose, onSave }: Props) {
  const supabase = createClient()
  const [form, setForm] = useState({
    title: item.title,
    description: item.description ?? '',
    category: item.category,
    item_type: item.item_type,
    priority: item.priority,
    status: item.status,
    due_date: item.due_date ?? '',
    amount: item.amount?.toString() ?? '',
    person: item.person ?? '',
    next_action: item.next_action ?? '',
  })
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  function set(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error: err } = await supabase
      .from('life_items')
      .update({
        ...form,
        amount: form.amount ? parseFloat(form.amount) : null,
        due_date: form.due_date || null,
        person: form.person || null,
        next_action: form.next_action || null,
        description: form.description || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', item.id)
    if (err) setError(err.message)
    else onSave()
    setLoading(false)
  }

  async function handleDelete() {
    if (!confirm('Delete this item? This cannot be undone.')) return
    setDeleting(true)
    await supabase.from('life_items').delete().eq('id', item.id)
    onSave()
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-radar-card border border-radar-border rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-radar-border flex-shrink-0">
          <h2 className="text-sm font-semibold text-white">Edit item</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="text-gray-600 hover:text-red-400 transition-colors p-1"
              title="Delete item"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button onClick={onClose} className="text-gray-600 hover:text-white transition-colors p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSave} className="overflow-y-auto flex-1">
          <div className="p-4 space-y-3">
            <div>
              <label className="label">Title *</label>
              <input type="text" className="input" required
                value={form.title} onChange={e => set('title', e.target.value)} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Category</label>
                <select className="input" value={form.category} onChange={e => set('category', e.target.value)}>
                  {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Type</label>
                <select className="input" value={form.item_type} onChange={e => set('item_type', e.target.value)}>
                  {ITEM_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Priority</label>
                <select className="input" value={form.priority} onChange={e => set('priority', e.target.value)}>
                  {PRIORITIES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Status</label>
                <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                  {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Due date</label>
                <input type="date" className="input"
                  value={form.due_date} onChange={e => set('due_date', e.target.value)} />
              </div>
              <div>
                <label className="label">Amount (R)</label>
                <input type="number" step="0.01" className="input" placeholder="0.00"
                  value={form.amount} onChange={e => set('amount', e.target.value)} />
              </div>
            </div>

            <div>
              <label className="label">Person linked</label>
              <input type="text" className="input"
                value={form.person} onChange={e => set('person', e.target.value)} />
            </div>

            <div>
              <label className="label">Next action</label>
              <input type="text" className="input"
                value={form.next_action} onChange={e => set('next_action', e.target.value)} />
            </div>

            <div>
              <label className="label">Notes</label>
              <textarea className="input resize-none" rows={3}
                value={form.description} onChange={e => set('description', e.target.value)} />
            </div>

            {error && (
              <p className="text-red-400 text-xs bg-red-950 border border-red-900 rounded-lg px-3 py-2">{error}</p>
            )}
          </div>
        </form>

        <div className="p-4 border-t border-radar-border flex gap-2 flex-shrink-0">
          <button onClick={onClose} className="btn-ghost flex-1">Cancel</button>
          <button
            onClick={handleSave as unknown as React.MouseEventHandler}
            disabled={loading}
            className="btn-primary flex-1 disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  )
}
