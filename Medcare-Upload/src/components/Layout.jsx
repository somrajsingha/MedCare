import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Heart, PanelLeft, LogOut,
  LayoutDashboard, Users2, Stethoscope, CalendarDays,
  ClipboardList, Receipt, CreditCard, Activity,
} from 'lucide-react'
import clsx from 'clsx'
import { useAuth } from '../context/AuthContext.jsx'

const adminNav = [
  { to: '/dashboard',     label: 'Dashboard',    icon: LayoutDashboard },
  { to: '/patients',      label: 'Patients',     icon: Users2 },
  { to: '/doctors',       label: 'Doctors',      icon: Stethoscope },
  { to: '/appointments',  label: 'Appointments', icon: CalendarDays },
  { to: '/treatments',    label: 'Treatments',   icon: ClipboardList },
  { to: '/billing',       label: 'Billing',      icon: Receipt },
  { to: '/payments',      label: 'Payments',     icon: CreditCard },
  { to: '/disease-stats', label: 'Disease Stats',icon: Activity },
]

const patientNav = [
  { to: '/my-portal',       label: 'My Portal',    icon: Heart },
  { to: '/my-appointments', label: 'Appointments', icon: CalendarDays },
  { to: '/my-treatments',   label: 'Treatments',   icon: ClipboardList },
  { to: '/my-bills',        label: 'Bills',        icon: Receipt },
]

export default function Layout() {
  const { auth, logout } = useAuth()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const adminRole = auth?.user?.role || 'admin'
  const nav = adminRole === 'patient' ? patientNav : adminNav

  const handleLogout = () => { logout(); navigate('/login') }

  // Admin name from JWT payload
  const adminName = auth?.user?.name || auth?.user?.username || (adminRole === 'patient' ? 'Patient' : 'Admin')

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50">
      {/* Sidebar */}
      <aside className={clsx(
        'shrink-0 bg-white border-r border-slate-200 transition-all duration-200',
        collapsed ? 'w-16' : 'w-60'
      )}>
        {/* Logo */}
        <div className="h-14 flex items-center gap-2 px-3 border-b border-slate-200">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-sky-500 to-teal-600 grid place-items-center text-white shrink-0">
            <Heart size={18} />
          </div>
          {!collapsed && (
            <div className="leading-tight">
              <div className="font-bold text-slate-900">MediCare</div>
              <div className="text-[10px] text-slate-400 -mt-0.5">HDMS v1.0</div>
            </div>
          )}
        </div>

        {!collapsed && (
          <div className="px-3 pt-3">
            <span className={clsx("badge", adminRole === 'patient' ? "bg-teal-100 text-teal-700" : "bg-sky-100 text-sky-700")}>
              {adminRole === 'patient' ? 'Patient Portal' : 'Admin View'}
            </span>
          </div>
        )}

        <div className="px-3 mt-4">
          {!collapsed && (
            <div className="px-1 pb-2 text-[10px] uppercase tracking-wider text-slate-400">
              {adminRole === 'patient' ? 'Patient Menu' : 'Admin Modules'}
            </div>
          )}
          <nav className="flex flex-col gap-0.5">
            {nav.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) => clsx(
                  'flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition',
                  isActive
                    ? 'bg-sky-50 text-sky-700 font-medium'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                )}
              >
                <Icon size={18} className="shrink-0" />
                {!collapsed && <span>{label}</span>}
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-14 bg-white border-b border-slate-200 flex items-center px-4 gap-3">
          <button
            onClick={() => setCollapsed(c => !c)}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
          >
            <PanelLeft size={18} />
          </button>
          <div className="font-semibold text-slate-800 hidden md:block">
            Healthcare Data Management System
          </div>
          <div className="flex-1" />

          <span className="badge bg-green-50 text-green-700">
            <span className="h-2 w-2 rounded-full bg-green-500" /> System online
          </span>
          <span className="badge bg-sky-100 text-sky-700">
            {adminRole.charAt(0).toUpperCase() + adminRole.slice(1)}
          </span>
          <span className="text-sm text-slate-700 font-medium hidden sm:block">{adminName}</span>
          <button
            onClick={handleLogout}
            title="Logout"
            className="btn btn-outline hover:bg-red-50 hover:text-red-600 hover:border-red-200"
          >
            <LogOut size={16} /> Logout
          </button>
        </header>

        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
