import { useEffect, useState } from 'react'
import { Users2, Stethoscope, CalendarDays, Wallet, TrendingUp, Clock } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { PageHeader } from '../components/UI.jsx'
import api from '../api/axios.js'

export default function Dashboard() {
  const [stats, setStats]     = useState(null)
  const [revenue, setRevenue] = useState([])
  const [diseases, setDiseases] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true)
        const [s, r, d] = await Promise.all([
          api.get('/stats/dashboard'),
          api.get('/stats/revenue'),
          api.get('/stats/diseases'),
        ])
        setStats(s.data)
        setRevenue(r.data || [])
        setDiseases(d.data || [])
      } catch (err) {
        setError(err.message)
        // Fall back to placeholder stats if backend is unreachable
        setStats({
          TOTAL_PATIENTS: '--', TOTAL_DOCTORS: '--',
          TODAY_APPOINTMENTS: '--', TOTAL_REVENUE: '--', PENDING_PAYMENTS: '--'
        })
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [])

  const cards = stats ? [
    {
      label: 'TOTAL PATIENTS',
      value: stats.Total_Patients ?? '--',
      icon: Users2,
      iconBg: 'bg-sky-100 text-sky-700',
      sub: 'Registered patients'
    },
    {
      label: 'TOTAL DOCTORS',
      value: stats.Total_Doctors ?? '--',
      icon: Stethoscope,
      iconBg: 'bg-blue-100 text-blue-700',
      sub: 'Active doctors'
    },
    {
      label: 'APPOINTMENTS TODAY',
      value: stats.Today_Appointments ?? '--',
      icon: CalendarDays,
      iconBg: 'bg-amber-100 text-amber-700',
      sub: `${stats.Pending_Payments ?? '--'} payments pending`
    },
    {
      label: 'TOTAL REVENUE',
      value: stats.Total_Revenue != null && stats.Total_Revenue !== '--'
        ? `₹${Number(stats.Total_Revenue).toLocaleString('en-IN')}`
        : '₹0',
      icon: Wallet,
      iconBg: 'bg-green-100 text-green-700',
      sub: 'Paid bills only'
    },
  ] : []

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Live overview from MySQL database." />

      {error && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 text-amber-700 rounded-xl text-sm">
          ⚠️ Backend offline — showing live data requires the backend on port 3000. ({error})
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-24 mb-3" />
              <div className="h-8 bg-slate-200 rounded w-16" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map(s => (
            <div key={s.label} className="card p-5 transition hover:shadow-md hover:-translate-y-0.5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[11px] font-semibold tracking-wider text-slate-500">{s.label}</div>
                  <div className="text-2xl font-semibold text-slate-900 mt-1.5">{s.value}</div>
                  <div className="text-xs mt-1 text-slate-500">{s.sub}</div>
                </div>
                <div className={`h-11 w-11 rounded-xl grid place-items-center ${s.iconBg}`}>
                  <s.icon size={20} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
        {/* Revenue chart */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp size={18} className="text-sky-600" />
              <h3 className="font-semibold text-slate-900">Monthly Revenue (This Year)</h3>
            </div>
            <span className="badge bg-green-50 text-green-700">₹ Paid only</span>
          </div>
          <div className="mt-4" style={{ width: '100%', height: 200 }}>
            {revenue.length > 0 ? (
              <ResponsiveContainer>
                <BarChart data={revenue} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="MONTH_NAME" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip
                    formatter={v => [`₹${Number(v).toLocaleString('en-IN')}`, 'Revenue']}
                    contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 12 }}
                  />
                  <Bar dataKey="REVENUE" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                No revenue data yet
              </div>
            )}
          </div>
        </div>

        {/* Disease breakdown */}
        <div className="card p-5">
          <div className="flex items-center gap-2">
            <Clock size={18} className="text-sky-600" />
            <h3 className="font-semibold text-slate-900">Disease Breakdown</h3>
          </div>
          <div className="mt-4 space-y-3">
            {diseases.length > 0 ? diseases.map(d => (
              <div key={d.NAME}>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-700">{d.NAME}</span>
                  <span className="text-slate-500 font-medium">{d.count}</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-sky-500 to-teal-500 rounded-full transition-all duration-700"
                    style={{ width: `${Math.min(100, (d.count / (diseases[0]?.count || 1)) * 100)}%` }}
                  />
                </div>
              </div>
            )) : (
              <p className="text-slate-400 text-sm">No treatment data yet</p>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
