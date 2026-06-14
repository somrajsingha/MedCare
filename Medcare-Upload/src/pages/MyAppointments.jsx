import { useEffect, useState } from 'react'
import { PageHeader, StatusBadge } from '../components/UI.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import api from '../api/axios.js'
import { CalendarDays, RefreshCw, AlertCircle } from 'lucide-react'

export default function MyAppointments() {
  const { auth } = useAuth()
  const patientId = auth?.user?.id

  const [rows, setRows]       = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  const fetchData = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get(`/appointments/patient/${patientId}`)
      setRows(res.data || [])
    } catch (err) {
      setError(err.message || 'Failed to load appointments')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (patientId) fetchData()
  }, [patientId])

  return (
    <>
      <PageHeader title="My Appointments" subtitle="Your upcoming and past visits." />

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
              {['App ID', 'Doctor', 'Specialization', 'Date', 'Time Slot', 'Status'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs uppercase tracking-wider font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                  <RefreshCw size={20} className="animate-spin inline mr-2" />Loading…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                  <CalendarDays size={32} className="mx-auto mb-2 opacity-40" />
                  No appointments found.
                </td>
              </tr>
            ) : rows.map(a => (
              <tr key={a.App_ID} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs">APT-{a.App_ID}</td>
                <td className="px-4 py-3 font-medium">{a.Doctor_Name}</td>
                <td className="px-4 py-3 text-slate-500 text-xs">{a.Specialization}</td>
                <td className="px-4 py-3 font-mono text-xs">{a.Appt_Date}</td>
                <td className="px-4 py-3 text-xs">{a.Time_Slot}</td>
                <td className="px-4 py-3"><StatusBadge value={a.Status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
