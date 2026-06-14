import { useEffect, useState } from 'react'
import { PageHeader } from '../components/UI.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import api from '../api/axios.js'
import { ClipboardList, RefreshCw, AlertCircle } from 'lucide-react'

export default function MyTreatments() {
  const { auth } = useAuth()
  const patientId = auth?.user?.id

  const [rows, setRows]       = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  const fetchData = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get(`/treatments/patient/${patientId}`)
      setRows(res.data || [])
    } catch (err) {
      setError(err.message || 'Failed to load treatments')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (patientId) fetchData()
  }, [patientId])

  return (
    <>
      <PageHeader title="My Treatments" subtitle="Diagnoses and prescriptions." />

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
              {['Treat ID', 'Doctor', 'Diagnosis', 'Disease Type', 'Prescription', 'Fee', 'Date'].map(h => (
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
                  <ClipboardList size={32} className="mx-auto mb-2 opacity-40" />
                  No treatment records found.
                </td>
              </tr>
            ) : rows.map(t => (
              <tr key={t.Treat_ID} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs">TRT-{t.Treat_ID}</td>
                <td className="px-4 py-3 font-medium">{t.Doctor_Name}</td>
                <td className="px-4 py-3">{t.Diagnosis}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-sky-100 text-sky-700">
                    {t.Disease_Type}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600 max-w-[200px] truncate" title={t.Prescription}>
                  {t.Prescription || '—'}
                </td>
                <td className="px-4 py-3 font-medium">₹{Number(t.Consultation_Fee || 0).toLocaleString('en-IN')}</td>
                <td className="px-4 py-3 font-mono text-xs">{t.Appt_Date || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
