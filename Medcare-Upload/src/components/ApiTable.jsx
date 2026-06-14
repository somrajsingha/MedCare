import { useEffect, useMemo, useState } from 'react'
import { Pencil, Trash2, Search, Plus, RefreshCw, Loader2, XCircle } from 'lucide-react'
import clsx from 'clsx'
import Modal from './Modal.jsx'
import { PageHeader } from './UI.jsx'

/**
 * Generic API-backed CRUD table.
 * Props:
 *   title, subtitle, addLabel
 *   columns:  [{ key, header, render?, mono?, className? }]
 *   fields:   [{ key, label, type='text'|'number'|'date'|'select'|'textarea', options?, required?, full? }]
 *   searchKeys: [string]
 *   idKey:    string — primary key field name (default 'id')
 *   fetchFn:  async () => array
 *   createFn: async (data) => void
 *   updateFn: async (id, data) => void   — omit to disable edit
 *   deleteFn: async (id) => void         — omit to disable delete
 *   readOnly: bool — no add/edit/delete buttons at all
 */
export default function ApiTable({
  title, subtitle, addLabel = 'Add',
  columns, fields = [], searchKeys = [],
  idKey = 'id',
  fetchFn, createFn, updateFn, deleteFn,
  onBeforeAdd,
  readOnly = false,
}) {
  const [data, setData]         = useState([])
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [query, setQuery]       = useState('')
  const [openForm, setOpenForm] = useState(false)
  const [editing, setEditing]   = useState(null)
  const [form, setForm]         = useState({})
  const [formErr, setFormErr]   = useState({})
  const [saving, setSaving]     = useState(false)
  const [confirmId, setConfirmId] = useState(null)

  const load = async () => {
    try {
      setLoading(true)
      setError('')
      const rows = await fetchFn()
      setData(rows || [])
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    if (!query) return data
    const q = query.toLowerCase()
    return data.filter(row =>
      searchKeys.some(k => String(row[k] ?? '').toLowerCase().includes(q))
    )
  }, [data, query, searchKeys])

  const openAdd = async () => {
    // Let caller refresh dynamic data (e.g. scheduled appointments) before opening
    if (onBeforeAdd) await onBeforeAdd()
    const init = {}
    fields.forEach(f => {
      if (f.type === 'select') {
        const first = f.options?.[0]
        // If options are objects { value, label }, default to '' so "Select…" shows
        init[f.key] = first && typeof first === 'object' ? '' : (first ?? '')
      } else {
        init[f.key] = ''
      }
    })
    setForm(init); setEditing(null); setFormErr({}); setOpenForm(true)
  }

  const openEdit = (row) => {
    setForm({ ...row }); setEditing(row[idKey]); setFormErr({}); setOpenForm(true)
  }

  const save = async () => {
    const errs = {}
    fields.forEach(f => {
      if (f.required && (form[f.key] === '' || form[f.key] == null)) errs[f.key] = 'Required'
    })
    setFormErr(errs)
    if (Object.keys(errs).length) return
    try {
      setSaving(true)
      if (editing) {
        await updateFn(editing, form)
      } else {
        await createFn(form)
      }
      setOpenForm(false)
      await load()
    } catch (e) {
      setFormErr({ _global: e.message })
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    try {
      await deleteFn(confirmId)
      setConfirmId(null)
      await load()
    } catch (e) {
      setError(e.message)
      setConfirmId(null)
    }
  }

  const canEdit   = !readOnly && !!updateFn
  const canDelete = !readOnly && !!deleteFn
  const canAdd    = !readOnly && !!createFn
  const showActions = canEdit || canDelete

  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />

      {error && (
        <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 text-sm">
          <XCircle size={15} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="card">
        <div className="flex items-center justify-between p-4 border-b border-slate-100 gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-slate-900">All {title}</h3>
            <span className="badge bg-sky-100 text-sky-700">{data.length}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                className="input !pl-10 w-60"
                placeholder="Search…"
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </div>
            <button
              onClick={load}
              disabled={loading}
              className="btn btn-outline"
              title="Refresh"
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            </button>
            {canAdd && (
              <button onClick={openAdd} className="btn btn-primary">
                <Plus size={16} /> {addLabel}
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                {columns.map(c => (
                  <th key={c.key} className={clsx('text-left px-4 py-3 font-medium text-xs uppercase tracking-wider', c.className)}>
                    {c.header}
                  </th>
                ))}
                {showActions && (
                  <th className="text-right px-4 py-3 font-medium text-xs uppercase tracking-wider">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={columns.length + (showActions ? 1 : 0)} className="py-12 text-center">
                    <Loader2 size={24} className="animate-spin text-sky-500 mx-auto" />
                    <div className="text-slate-400 text-sm mt-2">Loading from Oracle…</div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + (showActions ? 1 : 0)} className="py-10 text-center text-slate-400">
                    No records found.
                  </td>
                </tr>
              ) : (
                filtered.map((row, i) => (
                  <tr key={row[idKey] ?? i} className="hover:bg-slate-50 transition">
                    {columns.map(c => (
                      <td key={c.key} className={clsx('px-4 py-3 text-slate-700', c.mono && 'font-mono text-xs', c.className)}>
                        {c.render ? c.render(row) : (row[c.key] ?? '—')}
                      </td>
                    ))}
                    {showActions && (
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {canEdit && (
                            <button
                              onClick={() => openEdit(row)}
                              className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50 transition"
                            >
                              <Pencil size={15} />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => setConfirmId(row[idKey])}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit form */}
      <Modal
        open={openForm}
        onClose={() => setOpenForm(false)}
        title={editing ? `Edit ${title.replace(/s$/, '')}` : `Add New ${title.replace(/s$/, '')}`}
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setOpenForm(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>
              {saving ? <Loader2 size={15} className="animate-spin" /> : null} Save
            </button>
          </>
        }
      >
        {formErr._global && (
          <div className="mb-3 p-2 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
            {formErr._global}
          </div>
        )}
        <div className="grid grid-cols-2 gap-4">
          {fields.map(f => (
            <div key={f.key} className={clsx(f.full && 'col-span-2')}>
              <label className="text-xs font-medium text-slate-600">
                {f.label}{f.required && ' *'}
              </label>
              {f.type === 'select' ? (
                <select
                  className={clsx('input mt-1', formErr[f.key] && 'error')}
                  value={form[f.key] ?? ''}
                  onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                >
                  <option value="">Select…</option>
                  {f.options?.map(o => (
                    <option key={typeof o === 'object' ? o.value : o} value={typeof o === 'object' ? o.value : o}>
                      {typeof o === 'object' ? o.label : o}
                    </option>
                  ))}
                </select>
              ) : f.type === 'textarea' ? (
                <textarea
                  rows={3}
                  className={clsx('input mt-1 resize-none', formErr[f.key] && 'error')}
                  value={form[f.key] ?? ''}
                  onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                />
              ) : (
                <input
                  type={f.type || 'text'}
                  className={clsx('input mt-1', formErr[f.key] && 'error')}
                  value={form[f.key] ?? ''}
                  onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                />
              )}
              {formErr[f.key] ? (
                <p className="text-xs text-red-500 mt-1">{formErr[f.key]}</p>
              ) : f.hint ? (
                <p className="text-xs text-amber-500 mt-1">{f.hint}</p>
              ) : null}
            </div>
          ))}
        </div>
      </Modal>

      {/* Delete confirm */}
      <Modal
        open={!!confirmId}
        onClose={() => setConfirmId(null)}
        title="Confirm Delete"
        maxWidth="max-w-sm"
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setConfirmId(null)}>Cancel</button>
            <button className="btn btn-danger" onClick={remove}>Delete</button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Are you sure you want to delete this record? This action cannot be undone.
        </p>
      </Modal>
    </>
  )
}
