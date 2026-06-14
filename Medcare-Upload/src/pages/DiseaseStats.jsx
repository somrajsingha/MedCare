import { useEffect, useState } from 'react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { PageHeader } from '../components/UI.jsx'
import { Loader2, RefreshCw } from 'lucide-react'
import api from '../api/axios.js'

const COLORS = ['#0ea5e9','#14b8a6','#f59e0b','#ef4444','#8b5cf6','#10b981']

export default function DiseaseStats() {
  const [diseases, setDiseases] = useState([])
  const [doctors,  setDoctors]  = useState([])
  const [loading,  setLoading]  = useState(true)

  const load = async () => {
    try {
      setLoading(true)
      const [d, dr] = await Promise.all([
        api.get('/stats/diseases'),
        api.get('/stats/doctors'),
      ])
      setDiseases((d.data || []).map(x => ({ name: x.name, count: Number(x.count) })))
      setDoctors((dr.data || []).map(x => ({
        name:         x.Name,
        Appointments: Number(x.Appointments || 0),
        Completed:    Number(x.Completed    || 0),
      })))
    } catch {
      setDiseases([])
      setDoctors([])
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  return (
    <>
      <PageHeader title="Disease Stats" subtitle="Analytics from Oracle TREATMENT and APPOINTMENT tables." />

      <div className="flex justify-end mb-4">
        <button onClick={load} disabled={loading} className="btn btn-outline">
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={32} className="animate-spin text-sky-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Disease Pie */}
          <div className="card p-5">
            <h3 className="font-semibold text-slate-900 mb-4">Disease Type Distribution</h3>
            {diseases.length === 0 ? (
              <p className="text-slate-400 text-sm py-8 text-center">No treatment data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={diseases}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="count"
                    label={({ name, count }) => `${name}: ${count}`}
                    labelLine={false}
                  >
                    {diseases.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v, n) => [v, 'Cases']} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Doctor Appointments Bar */}
          <div className="card p-5">
            <h3 className="font-semibold text-slate-900 mb-4">Doctor Appointment Load</h3>
            {doctors.length === 0 ? (
              <p className="text-slate-400 text-sm py-8 text-center">No appointment data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={doctors}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 60, bottom: 5 }}
                >
                  <CartesianGrid horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={70} />
                  <Tooltip />
                  <Bar dataKey="Appointments" fill="#0ea5e9" radius={[0, 4, 4, 0]} name="Total" />
                  <Bar dataKey="Completed"    fill="#14b8a6" radius={[0, 4, 4, 0]} name="Completed" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Disease table */}
          {diseases.length > 0 && (
            <div className="card p-5 lg:col-span-2">
              <h3 className="font-semibold text-slate-900 mb-4">Disease Summary</h3>
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="text-left px-4 py-2 text-xs uppercase">Disease Type</th>
                    <th className="text-left px-4 py-2 text-xs uppercase">Cases</th>
                    <th className="text-left px-4 py-2 text-xs uppercase">Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {diseases.map((d, i) => {
                    const total = diseases.reduce((a, b) => a + b.count, 0)
                    return (
                      <tr key={d.name} className="hover:bg-slate-50">
                        <td className="px-4 py-2 flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-full inline-block" style={{ background: COLORS[i % COLORS.length] }} />
                          {d.name}
                        </td>
                        <td className="px-4 py-2 font-semibold">{d.count}</td>
                        <td className="px-4 py-2">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 bg-slate-100 rounded-full w-24 overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${(d.count / total * 100).toFixed(0)}%`,
                                  background: COLORS[i % COLORS.length]
                                }}
                              />
                            </div>
                            <span className="text-slate-500">{(d.count / total * 100).toFixed(1)}%</span>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </>
  )
}
