import { useEffect, useState } from 'react'
import { PageHeader, StatusBadge } from '../components/UI.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import api from '../api/axios.js'
import Modal from '../components/Modal.jsx'
import { Receipt, RefreshCw, AlertCircle, CreditCard, CheckCircle2 } from 'lucide-react'

export default function MyBills() {
  const { auth } = useAuth()
  const patientId = auth?.user?.id

  const [rows, setRows]       = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')
  const [payBill, setPayBill] = useState(null)
  const [mode, setMode]       = useState('UPI')
  const [paying, setPaying]   = useState(false)

  const fetchData = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get(`/bills/patient/${patientId}`)
      setRows(res.data || [])
    } catch (err) {
      setError(err.message || 'Failed to load bills')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (patientId) fetchData()
  }, [patientId])

  const confirmPay = async () => {
    if (!payBill) return
    setPaying(true)
    try {
      await api.post('/payments', {
        Bill_ID: payBill.Bill_ID,
        Mode: mode,
        Amount: payBill.Total_Amount
      })
      setPayBill(null)
      await fetchData()           // refresh list after payment
    } catch (err) {
      alert(err.message || 'Payment failed')
    } finally {
      setPaying(false)
    }
  }

  return (
    <>
      <PageHeader title="My Bills" subtitle="Outstanding and paid bills." />

      {error && (
        <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 text-sm">
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
          <button onClick={fetchData} className="ml-auto text-red-500 hover:text-red-700">
            <RefreshCw size={14} />
          </button>
        </div>
      )}

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              {['Bill ID', 'Diagnosis', 'Doctor', 'Amount', 'Date', 'Payment Status', 'Actions'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs uppercase tracking-wider font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                  <RefreshCw size={20} className="animate-spin inline mr-2" />Loading…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                  <Receipt size={32} className="mx-auto mb-2 opacity-40" />
                  No bills found.
                </td>
              </tr>
            ) : rows.map(b => (
              <tr key={b.Bill_ID} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs">BL-{b.Bill_ID}</td>
                <td className="px-4 py-3 text-xs">{b.Diagnosis || '—'}</td>
                <td className="px-4 py-3 font-medium">{b.Doctor_Name || '—'}</td>
                <td className="px-4 py-3 font-semibold">₹{Number(b.Total_Amount || 0).toLocaleString('en-IN')}</td>
                <td className="px-4 py-3 font-mono text-xs">{b.Created_At?.split(' ')[0] || '—'}</td>
                <td className="px-4 py-3"><StatusBadge value={b.Payment_Status} /></td>
                <td className="px-4 py-3">
                  {b.Payment_Status === 'Pending' ? (
                    <button
                      className="flex items-center gap-1 btn btn-primary py-1.5 text-xs"
                      onClick={() => setPayBill(b)}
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

      {/* Pay Bill Modal */}
      <Modal
        open={!!payBill}
        onClose={() => setPayBill(null)}
        title="Pay Bill"
        maxWidth="max-w-sm"
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setPayBill(null)} disabled={paying}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={confirmPay} disabled={paying}>
              {paying ? <><RefreshCw size={14} className="animate-spin" /> Processing…</> : 'Confirm Payment'}
            </button>
          </>
        }
      >
        {payBill && (
          <div className="space-y-3">
            <div className="text-sm text-slate-600">
              Bill <span className="font-mono">BL-{payBill.Bill_ID}</span>
            </div>
            <div className="text-xs text-slate-500">{payBill.Diagnosis}</div>
            <div className="text-2xl font-semibold text-slate-900">
              ₹{Number(payBill.Total_Amount || 0).toLocaleString('en-IN')}
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Payment Mode</label>
              <select className="input mt-1" value={mode} onChange={e => setMode(e.target.value)}>
                <option>UPI</option>
                <option>Card</option>
                <option>Cash</option>
              </select>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
