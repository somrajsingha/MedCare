import { useEffect, useState } from 'react'
import { Loader2, RefreshCw, CreditCard, CheckCircle2, XCircle } from 'lucide-react'
import { PageHeader, StatusBadge } from '../components/UI.jsx'
import Modal from '../components/Modal.jsx'
import api from '../api/axios.js'

export default function Payments() {
  const [rows,    setRows]    = useState([])
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [payModal, setPayModal] = useState(null) // bill row to pay
  const [form,    setForm]    = useState({ Mode: 'Cash', Payment_Date: new Date().toISOString().slice(0,10) })
  const [saving,  setSaving]  = useState(false)

  const load = async () => {
    try {
      setLoading(true); setError('')
      const res = await api.get('/payments')
      setRows(res.data || [])
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const openPay = (row) => {
    setForm({ Mode: 'Cash', Payment_Date: new Date().toISOString().slice(0, 10) })
    setPayModal(row)
  }

  const submitPayment = async () => {
    try {
      setSaving(true)
      await api.post('/payments', {
        Bill_ID:      payModal.Bill_ID,
        Mode:         form.Mode,
        Payment_Date: form.Payment_Date,
      })
      setPayModal(null)
      await load()
    } catch (e) {
      alert(e.message)
    } finally { setSaving(false) }
  }

  return (
    <>
      <PageHeader title="Payments" subtitle="Process pending bills — uses ProcessPayment MySQL stored procedure." />

      {error && (
        <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 text-sm">
          <XCircle size={15} /> {error}
        </div>
      )}

      <div className="card">
        <div className="flex items-center justify-between p-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-slate-900">All Payments</h3>
            <span className="badge bg-sky-100 text-sky-700">{rows.length}</span>
          </div>
          <button onClick={load} disabled={loading} className="btn btn-outline">
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                {['Pay ID','Bill ID','Patient','Amount (₹)','Mode','Date','Status','Action']
                  .map(h => <th key={h} className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wider">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={8} className="py-12 text-center">
                  <Loader2 size={24} className="animate-spin text-sky-500 mx-auto" />
                  <div className="text-slate-400 text-sm mt-2">Loading…</div>
                </td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={8} className="py-10 text-center text-slate-400">No payment records yet.</td></tr>
              ) : rows.map(r => (
                <tr key={r.Payment_ID} className="hover:bg-slate-50 transition">
                  <td className="px-4 py-3 font-mono text-xs">{r.Payment_ID}</td>
                  <td className="px-4 py-3 font-mono text-xs">{r.Bill_ID}</td>
                  <td className="px-4 py-3">{r.Patient_Name}</td>
                  <td className="px-4 py-3 font-semibold">
                    {r.Total_Amount != null ? `₹${Number(r.Total_Amount).toLocaleString('en-IN')}` : '—'}
                  </td>
                  <td className="px-4 py-3">{r.Mode || '—'}</td>
                  <td className="px-4 py-3 font-mono text-xs">{r.Payment_Date || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge value={r.Status} /></td>
                  <td className="px-4 py-3">
                    {r.Status === 'Pending' ? (
                      <button
                        onClick={() => openPay(r)}
                        className="flex items-center gap-1 text-xs bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg transition"
                      >
                        <CreditCard size={13} /> Pay Now
                      </button>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-green-600">
                        <CheckCircle2 size={13} /> Paid
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Process Payment Modal */}
      <Modal
        open={!!payModal}
        onClose={() => setPayModal(null)}
        title="Process Payment"
        maxWidth="max-w-sm"
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setPayModal(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={submitPayment} disabled={saving}>
              {saving ? <Loader2 size={15} className="animate-spin" /> : <CreditCard size={15} />}
              Confirm Payment
            </button>
          </>
        }
      >
        <div className="space-y-3 text-sm">
          <div className="bg-slate-50 rounded-xl p-3">
            <div className="text-xs text-slate-500">Bill ID</div>
            <div className="font-semibold">{payModal?.Bill_ID}</div>
            <div className="text-xs text-slate-500 mt-1">Patient</div>
            <div className="font-semibold">{payModal?.Patient_Name}</div>
            <div className="text-xs text-slate-500 mt-1">Amount</div>
            <div className="font-bold text-green-600 text-lg">
              ₹{payModal?.Total_Amount != null ? Number(payModal.Total_Amount).toLocaleString('en-IN') : ''}
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Payment Mode *</label>
            <select
              className="input mt-1"
              value={form.Mode}
              onChange={e => setForm(f => ({ ...f, Mode: e.target.value }))}
            >
              {['Cash','Card','UPI','Insurance'].map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Payment Date *</label>
            <input
              type="date"
              className="input mt-1"
              value={form.Payment_Date}
              onChange={e => setForm(f => ({ ...f, Payment_Date: e.target.value }))}
            />
          </div>
        </div>
      </Modal>
    </>
  )
}
