import { useNavigate } from 'react-router-dom'
import { Heart, CalendarDays, ClipboardList, Receipt, CalendarPlus, FileText, CreditCard } from 'lucide-react'
import { PageHeader } from '../components/UI.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function MyPortal() {
  const navigate = useNavigate()
  const { auth } = useAuth()
  
  const name = auth?.user?.name || 'Patient'
  const id   = auth?.user?.id || '?'
  const initials = name.split(' ').map(n => n[0]).join('').substring(0,2).toUpperCase()

  const stats = [
    { label: 'MY APPOINTMENTS', value: 'Check schedule',  icon: CalendarDays,  bg: 'bg-amber-100 text-amber-700', to: '/my-appointments' },
    { label: 'MY TREATMENTS',   value: 'Medical history', icon: ClipboardList, bg: 'bg-sky-100 text-sky-700',     to: '/my-treatments' },
    { label: 'MY BILLS',        value: 'Financials',      icon: Receipt,       bg: 'bg-red-100 text-red-700',     to: '/my-bills' },
  ]
  return (
    <>
      <PageHeader title={`Welcome, ${name}`} subtitle="Your health at a glance." />

      <div className="card p-5 flex items-center gap-4">
        <div className="h-12 w-12 rounded-full bg-sky-500 text-white grid place-items-center font-semibold">{initials}</div>
        <div className="flex-1">
          <div className="font-semibold text-slate-900">{name}</div>
          <div className="text-xs text-slate-500 font-mono">P-{id} · Active</div>
        </div>
        <span className="badge bg-teal-100 text-teal-700"><Heart size={12} /> Healthy</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
        {stats.map(s => (
          <button key={s.label} onClick={() => navigate(s.to)} className="card p-5 text-left hover:shadow-md hover:-translate-y-0.5 transition">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[11px] font-semibold tracking-wider text-slate-500">{s.label}</div>
                <div className="text-xl font-semibold text-slate-900 mt-1.5">{s.value}</div>
              </div>
              <div className={`h-11 w-11 rounded-xl grid place-items-center ${s.bg}`}><s.icon size={20} /></div>
            </div>
          </button>
        ))}
      </div>

      <div className="card p-5 mt-4">
        <h3 className="font-semibold text-slate-900">Quick Actions</h3>
        <div className="flex flex-wrap gap-2 mt-3">
          <button className="btn btn-primary" onClick={() => navigate('/my-appointments')}><CalendarDays size={16}/> My Appointments</button>
          <button className="btn btn-outline" onClick={() => navigate('/my-treatments')}><FileText size={16}/> View Prescriptions</button>
          <button className="btn btn-outline" onClick={() => navigate('/my-bills')}><CreditCard size={16}/> Pay Bill</button>
        </div>
      </div>
    </>
  )
}
