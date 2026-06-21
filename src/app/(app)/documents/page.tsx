'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Document } from '@/types'
import { CATEGORIES } from '@/types'
import { Upload, FileText, Trash2, ExternalLink, X, FolderOpen } from 'lucide-react'
import { format } from 'date-fns'

function UploadModal({ onClose, onSave }: { onClose: () => void; onSave: () => void }) {
  const supabase = createClient()
  const [form, setForm] = useState({ title: '', category: 'estate', notes: '' })
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!file) return
    setLoading(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const ext = file.name.split('.').pop()
    const filePath = `${user.id}/${Date.now()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('documents')
      .upload(filePath, file, { upsert: false })

    if (uploadError) {
      setError(uploadError.message)
      setLoading(false)
      return
    }

    await supabase.from('documents').insert({
      user_id: user.id,
      title: form.title,
      category: form.category,
      file_path: filePath,
      file_type: file.type,
      notes: form.notes || null,
    })

    setLoading(false)
    onSave()
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-radar-card border border-radar-border rounded-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-4 border-b border-radar-border">
          <h2 className="text-sm font-semibold text-white">Upload document</h2>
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
          <div>
            <label className="label">Category</label>
            <select className="input" value={form.category} onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))}>
              {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">File *</label>
            <input type="file" className="input py-1.5" required
              onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input resize-none" rows={2}
              value={form.notes} onChange={(e) => setForm(f => ({ ...f, notes: e.target.value }))} />
          </div>
          {error && <p className="text-red-400 text-xs bg-red-950 border border-red-900 rounded px-3 py-2">{error}</p>}
          <button type="submit" disabled={loading || !file} className="btn-primary w-full py-2.5 disabled:opacity-50">
            {loading ? 'Uploading...' : 'Upload document'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default function DocumentsPage() {
  const supabase = createClient()
  const [docs, setDocs] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [showUpload, setShowUpload] = useState(false)
  const [filter, setFilter] = useState('')

  async function load() {
    const { data: { user } } = await supabase.auth.getUser()
    const { data } = await supabase.from('documents').select('*').eq('user_id', user!.id).order('uploaded_at', { ascending: false })
    setDocs(data ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function getUrl(filePath: string) {
    const { data } = await supabase.storage.from('documents').createSignedUrl(filePath, 60)
    if (data?.signedUrl) window.open(data.signedUrl, '_blank')
  }

  async function deleteDoc(id: string, filePath: string) {
    if (!confirm('Delete this document?')) return
    await supabase.storage.from('documents').remove([filePath])
    await supabase.from('documents').delete().eq('id', id)
    load()
  }

  const filtered = filter ? docs.filter(d => d.category === filter) : docs

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white">Document Vault</h1>
          <p className="text-sm text-gray-500 mt-0.5">{docs.length} documents stored</p>
        </div>
        <button onClick={() => setShowUpload(true)} className="btn-primary flex items-center gap-1.5">
          <Upload className="w-4 h-4" />
          Upload
        </button>
      </div>

      {/* Category filter */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        <button
          onClick={() => setFilter('')}
          className={`text-xs px-3 py-1.5 rounded-full border transition-colors flex-shrink-0 ${!filter ? 'bg-gold-500/10 border-gold-500/30 text-gold-400' : 'border-radar-border text-gray-500 hover:text-gray-300'}`}
        >
          All
        </button>
        {CATEGORIES.map(c => (
          <button
            key={c.value}
            onClick={() => setFilter(filter === c.value ? '' : c.value)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors flex-shrink-0 ${filter === c.value ? 'bg-gold-500/10 border-gold-500/30 text-gold-400' : 'border-radar-border text-gray-500 hover:text-gray-300'}`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <span className="w-6 h-6 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-12">
          <FolderOpen className="w-8 h-8 text-gray-700 mx-auto mb-2" />
          <p className="text-gray-600 text-sm">No documents yet.</p>
          <button onClick={() => setShowUpload(true)} className="text-gold-500 text-sm mt-1 hover:underline">
            Upload your first document →
          </button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((doc) => (
            <div key={doc.id} className="card flex items-start gap-3 group">
              <div className="w-9 h-9 rounded-lg bg-radar-surface border border-radar-border flex items-center justify-center flex-shrink-0">
                <FileText className="w-4 h-4 text-gold-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{doc.title}</p>
                <p className="text-xs text-gray-600 mt-0.5 capitalize">{doc.category.replace('_', ' ')}</p>
                {doc.notes && <p className="text-xs text-gray-700 mt-1 truncate">{doc.notes}</p>}
                <p className="text-xs text-gray-700 mt-1">
                  {format(new Date(doc.uploaded_at), 'd MMM yyyy')}
                </p>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                <button
                  onClick={() => getUrl(doc.file_path)}
                  className="text-gray-600 hover:text-gold-400 transition-colors p-1"
                  title="Open document"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteDoc(doc.id, doc.file_path)}
                  className="text-gray-600 hover:text-red-400 transition-colors p-1"
                  title="Delete document"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showUpload && <UploadModal onClose={() => setShowUpload(false)} onSave={() => { setShowUpload(false); load() }} />}
    </div>
  )
}
