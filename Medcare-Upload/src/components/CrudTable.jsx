import { useMemo, useState } from 'react'
import { Pencil, Trash2, Search, Plus } from 'lucide-react'
import clsx from 'clsx'
import Modal from './Modal.jsx'
import { PageHeader } from './UI.jsx'
import useLocalStorage from '../hooks/useLocalStorage.js'

/**
 * Generic CRUD table.
 * props:
 *   storageKey: localStorage key
 *   initialData: array
 *   title, subtitle, addLabel
 *   columns: [{ key, header, render?, className? }]
 *   searchKeys: [string]
 *   fields: [{ key, label, type='text'|'number'|'date'|'select', options?, required }]
 *   idPrefix: e.g. "P-"
 *   idDigits: 4
 */
export default function CrudTable({
  storageKey, initialData, title, subtitle, addLabel = 'Add', columns, searchKeys = [],
  fields, idPrefix = 'X-', idDigits = 3,
}) {
  const [data, setData] = useLocalStorage(storageKey, initialData)
  const [query, setQuery] = useState('')
  const [openForm, setOpenForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({})
  const [errors, setErrors] = useState({})
  const [confirmId, setConfirmId] = useState(null)

  const filtered = useMemo(() => {
    if (!query) return data
    const q = query.toLowerCase()
    return data.filter(row => searchKeys.some(k => String(row[k] ?? '').toLowerCase().includes(q)))
  }, [data, query, searchKeys])

  const openAdd = () => {
    const init = {}; fields.forEach(f => init[f.key] = f.type === 'select' ? (f.options?.[0] ?? '') : '')
    setForm(init); setEditing(null); setErrors({}); setOpenForm(true)
  }
  const openEdit = (row) => { setForm({ ...row }); setEditing(row.id); setErrors({}); setOpenForm(true) }

  const nextId = () => {
    const nums = data.map(r => parseInt(String(r.id).split('-')[1] || '0', 10))
    const n = (Math.max(0, ...nums) + 1).toString().padStart(idDigits, '0')
    return `${idPrefix}${n}`
  }

  const save = () => {
    const errs = {}
    fields.forEach(f => { if (f.required && (form[f.key] === '' || form[f.key] == null)) errs[f.key] = 'Required' })
    setErrors(errs); if (Object.keys(errs).length) return
    if (editing) {
      setData(data.map(r => r.id === editing ? { ...r, ...form, id: editing } : r))
    } else {
      const newRow = { id: nextId(), ...form }
      // numeric coercion
      fields.forEach(f => { if (f.type === 'number') newRow[f.key] = Number(newRow[f.key]) })
      setData([...data, newRow])
    }
    setOpenForm(false)
  }

  const remove = () => { setData(data.filter(r => r.id !== confirmId)); setConfirmId(null) }

  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <div className="card">
        <div className="flex items-center justify-between p-4 border-b border-slate-100 gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-slate-900">All {title}</h3>
            <span className="badge bg-sky-100 text-sky-700">{data.length}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className="input !pl-10 w-64" placeholder="Search..." value={query} onChange={e => setQuery(e.target.value)} />
            </div>
            <button onClick={openAdd} className="btn btn-primary"><Plus size={16} /> {addLabel}</button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                {columns.map(c => <th key={c.key} className={clsx('text-left px-4 py-3 font-medium text-xs uppercase tracking-wider', c.className)}>{c.header}</th>)}
                <th className="text-right px-4 py-3 font-medium text-xs uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(row => (
                <tr key={row.id} className="hover:bg-slate-50 transition">
                  {columns.map(c => (
                    <td key={c.key} className={clsx('px-4 py-3 text-slate-700', c.mono && 'font-mono text-xs', c.className)}>
                      {c.render ? c.render(row) : row[c.key]}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEdit(row)} className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50 transition"><Pencil size={15} /></button>
                      <button onClick={() => setConfirmId(row.id)} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={columns.length + 1} className="text-center text-slate-400 py-10">No records found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={openForm}
        onClose={() => setOpenForm(false)}
        title={editing ? `Edit ${title.replace(/s$/, '')}` : `Add New ${title.replace(/s$/, '')}`}
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setOpenForm(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={save}>Save</button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-4">
          {fields.map(f => (
            <div key={f.key} className={clsx(f.full && 'col-span-2')}>
              <label className="text-xs font-medium text-slate-600">{f.label}{f.required && ' *'}</label>
              {f.type === 'select' ? (
                <select className={clsx('input mt-1', errors[f.key] && 'error')} value={form[f.key] ?? ''} onChange={e => setForm({ ...form, [f.key]: e.target.value })}>
                  <option value="">Select...</option>
                  {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : (
                <input
                  type={f.type || 'text'}
                  className={clsx('input mt-1', errors[f.key] && 'error')}
                  value={form[f.key] ?? ''}
                  onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                />
              )}
              {errors[f.key] && <p className="text-xs text-red-500 mt-1">{errors[f.key]}</p>}
            </div>
          ))}
        </div>
      </Modal>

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
        <p className="text-sm text-slate-600">Are you sure you want to delete this record? This action cannot be undone.</p>
      </Modal>
    </>
  )
}
