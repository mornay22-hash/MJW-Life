'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { CATEGORIES, ITEM_TYPES, PRIORITIES, STATUSES } from '@/types'
import { CheckCircle, Plus } from 'lucide-react'

export default function CapturePage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'personal',
    item_type: 'task',
    priority: 'medium',
    status: 'new',
    due_date: '',
    amount: '',
    person: '',
    next_action: '',
  })

  function set(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const payload = {
      ...form,
      user_id: user.id,
      amount: form.amount ? parseFloat(form.amount) : null,
      due_date: form.due_date || null,
      person: form.person || null,
      next_action: form.next_action || null,
      description: form.description || null,
    }

    const { error: err } = await supabase.from('life_items').insert(payload)

    if (err) {
      setError(err.message)
    } else {
      setDone(true)
      setTimeout(() => {
        setDone(false)
        setForm({
          title: '', description: '', category: 'personal', item_type: 'task',
          priority: 'medium', status: 'new', due_date: '', amount: '', person: '', next_action: '',
        })
      }, 1500)
    }
    setLoading(false)
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-white">Capture</h1>
        <p className="text-sm text-gray-500 mt-0.5">Dump anything. Sort it later.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="card space-y-4">
          {/* Title */}
          <div>
            <label className="label">Title *</label>
            <input
              type="text"
              className="input text-base"
              placeholder="What needs capturing?"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              required
              autoFocus
            />
          </div>

          {/* Category + Type */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Category</label>
              <select
                className="input"
                value={form.category}
                onChange={(e) => set('category', e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Type</label>
              <select
                className="input"
                value={form.item_type}
                onChange={(e) => set('item_type', e.target.value)}
              >
                {ITEM_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Priority + Status */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Priority</label>
              <select
                className="input"
                value={form.priority}
                onChange={(e) => set('priority', e.target.value)}
              >
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select
                className="input"
                value={form.status}
                onChange={(e) => set('status', e.target.value)}
              >
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Due date + Amount */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Due date</label>
              <input
                type="date"
                className="input"
                value={form.due_date}
                onChange={(e) => set('due_date', e.target.value)}
              />
            </div>
            <div>
              <label className="label">Amount (R)</label>
              <input
                type="number"
                step="0.01"
                className="input"
                placeholder="0.00"
                value={form.amount}
                onChange={(e) => set('amount', e.target.value)}
              />
            </div>
          </div>

          {/* Person */}
          <div>
            <label className="label">Person linked</label>
            <input
              type="text"
              className="input"
              placeholder="Who is this about or linked to?"
              value={form.person}
              onChange={(e) => set('person', e.target.value)}
            />
          </div>

          {/* Next action */}
          <div>
            <label className="label">Next action</label>
            <input
              type="text"
              className="input"
              placeholder="What needs to happen next?"
              value={form.next_action}
              onChange={(e) => set('next_action', e.target.value)}
            />
          </div>

          {/* Notes */}
          <div>
            <label className="label">Notes</label>
            <textarea
              className="input resize-none"
              rows={3}
              placeholder="Any additional context..."
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
            />
          </div>
        </div>

        {error && (
          <p className="text-red-400 text-xs bg-red-950 border border-red-900 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !form.title}
          className={`btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all ${
            done ? 'bg-green-600 hover:bg-green-600' : ''
          }`}
        >
          {done ? (
            <>
              <CheckCircle className="w-4 h-4" />
              Captured!
            </>
          ) : loading ? (
            <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Plus className="w-4 h-4" />
              Capture item
            </>
          )}
        </button>
      </form>
    </div>
  )
}
