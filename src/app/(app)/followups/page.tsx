'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { PeopleFollowup, FollowUpStatus } from '@/types'
import { format, isPast } from 'date-fns'
import { Plus, X, AlertCircle, Users } from 'lucide-react'
import clsx from 'clsx'

function AddModal({ onClose, onSave }: { onClose: () => void; onSave: () => void }) {
  const supabase = createClient()
  const [form, setForm] = useState({
    person_name: '', topic: '', last_contact_date: '', next_followup_date: '', notes: ''
  })
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('people_followups').insert({
      ...form,
      user_id: user!.id,
      status: 'active',
      last_contact_date: form.last_contact_date || null,
      next_followup_date: form.next_followup_date || null,
      notes: form.notes || null,
    })
    setLoading(false)
    onSave()
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-radar-card border border-radar-border rounded-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-4 border-b border-radar-border">
          <h2 className="text-sm font-semibold text-white">Add follow-up</h2>
          <button onClick={onClose} className="text-gray-600 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          <div>
            <label className="label">Person *</label>
            <input type="text" className="input" required
              value={form.person_name} onChange={(e) => setForm(f => ({ ...f, person_name: e.target.value }))} />
          </div>
          <div>
            <label className="label">Topic *</label>
            <input type="text" className="input" required
              value={form.topic} onChange={(e) => setForm(f => ({ ...f, topic: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Last contact</label>
              <input type="date" className="input"
                value={form.last_contact_date} onChange={(e) => setForm(f => ({ ...f, last_contact_date: e.target.value }))} />
            </div>
            <div>
              <label className="label">Follow up by</label>
              <input type="date" className="input"
                value={form.next_followup_date} onChange={(e) => setForm(f => ({ ...f, next_followup_date: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input resize-none" rows={2}
              value={form.notes} onChange={(e) => setForm(f => ({ ...f, notes: e.target.value }))} />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 disabled:opacity-50">
            {loading ? 'Saving...' : 'Add follow-up'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default function FollowupsPage() {
  const supabase = createClient()
  const [items, setItems] = useState<PeopleFollowup[]>([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)

  async function load() {
    const { data: { user } } = await supabase.auth.getUser()
    const { data } = await supabase.from('people_followups').select('*').eq('user_id', user!.id).neq('status', 'closed').order('next_followup_date', { ascending: true, nullsFirst: false })
    setItems(data ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function updateStatus(id: string, status: FollowUpStatus) {
    await supabase.from('people_followups').update({ status }).eq('id', id)
    load()
  }

  const overdue = items.filter(i => i.next_followup_date && isPast(new Date(i.next_followup_date)))

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white">Follow-Ups</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {overdue.length > 0 && <span className="text-red-400">{overdue.length} overdue · </span>}
            {items.length} active
          </p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-1.5">
          <Plus className="w-4 h-4" />
          Add
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <span className="w-6 h-6 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="card text-center py-12">
          <Users className="w-8 h-8 text-gray-700 mx-auto mb-2" />
          <p className="text-gray-600 text-sm">No follow-ups tracked.</p>
          <button onClick={() => setShowAdd(true)} className="text-gold-500 text-sm mt-1 hover:underline">
            Add your first follow-up →
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const isOver = item.next_followup_date && isPast(new Date(item.next_followup_date))
            return (
              <div key={item.id} className={clsx('card', isOver && 'border-red-900/50 bg-red-950/5')}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className={clsx(
                      'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold',
                      isOver ? 'bg-red-950 text-red-400' : 'bg-radar-surface text-gold-500'
                    )}>
                      {item.person_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-white">{item.person_name}</p>
                        {isOver && <AlertCircle className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />}
                      </div>
                      <p className="text-sm text-gray-400 mt-0.5">{item.topic}</p>
                      {item.notes && <p className="text-xs text-gray-600 mt-1">{item.notes}</p>}
                      <div className="flex gap-3 mt-2 text-xs text-gray-600">
                        {item.last_contact_date && (
                          <span>Last: {format(new Date(item.last_contact_date), 'd MMM')}</span>
                        )}
                        {item.next_followup_date && (
                          <span className={isOver ? 'text-red-400' : ''}>
                            Due: {format(new Date(item.next_followup_date), 'd MMM')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <button
                      onClick={() => updateStatus(item.id, 'responded')}
                      className="text-xs px-2 py-1 bg-green-950/50 text-green-400 border border-green-900/50 rounded hover:bg-green-900/50 transition-colors"
                    >
                      Responded
                    </button>
                    <button
                      onClick={() => updateStatus(item.id, 'closed')}
                      className="text-xs px-2 py-1 bg-radar-muted text-gray-400 rounded hover:text-white transition-colors"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showAdd && <AddModal onClose={() => setShowAdd(false)} onSave={() => { setShowAdd(false); load() }} />}
    </div>
  )
}
