import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, Lock, Eye, EyeOff, User, AlertCircle, Loader2 } from 'lucide-react'
import clsx from 'clsx'
import { useAuth } from '../context/AuthContext.jsx'
import api from '../api/axios.js'

export default function Login() {
  const { login } = useAuth()
  const navigate  = useNavigate()
  const [form, setForm]       = useState({ username: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [loginType, setLoginType] = useState('admin') // 'admin' or 'patient'

  const handleChange = e =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.username || !form.password) {
      setError('Username and password are required')
      return
    }
    setLoading(true)
    try {
      const endpoint = loginType === 'patient' ? '/auth/patient-login' : '/auth/login'
      const payload = loginType === 'patient' 
        ? { patientId: form.username, contact: form.password }
        : { username: form.username, password: form.password }

      const res = await api.post(endpoint, payload)
      if (res.success) {
        login(res.data.token, res.data.admin)
        // Redirect based on role
        const role = res.data.admin?.role
        navigate(role === 'patient' ? '/my-portal' : '/dashboard')
      } else {
        setError(res.message || 'Login failed')
      }
    } catch (err) {
      setError(err.message || 'Unable to connect to server. Make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full grid lg:grid-cols-2">
      {/* ── Left panel ── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-sky-500 to-teal-600 text-white p-10 flex flex-col justify-between">
        <div className="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-white/10" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-white/10" />

        <div className="relative flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-white/20 grid place-items-center">
            <Heart size={22} />
          </div>
          <div>
            <div className="text-xl font-bold">MediCare</div>
            <div className="text-xs opacity-70 -mt-0.5">HDMS v1.0</div>
          </div>
        </div>

        <div className="relative max-w-lg">
          <h1 className="text-[32px] font-semibold leading-tight">
            Healthcare Data<br />Management System
          </h1>
          <p className="mt-4 text-white/80 font-light">
            Hospital-grade dashboard for patients, doctors, appointments,
            treatments and billing — secured with JWT role-based access.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-4">
            {[
              { label: 'MySQL DB',    sub: 'Stored procedures' },
              { label: 'JWT Secured', sub: '8h token expiry'  },
              { label: 'REST API',    sub: 'Express.js'        },
              { label: 'Real-time',   sub: 'Live data'         },
            ].map(item => (
              <div key={item.label} className="bg-white/10 rounded-xl p-3">
                <div className="font-semibold text-sm">{item.label}</div>
                <div className="text-xs opacity-70 mt-0.5">{item.sub}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative text-xs opacity-50">© 2026 MediCare Hospitals</div>
      </div>

      {/* ── Right panel ── */}
      <div className="bg-white flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-md">
          <div className="mb-6 flex gap-2">
            <button
              type="button"
              className={clsx("flex-1 py-2 rounded-lg text-sm font-medium transition", loginType === 'admin' ? "bg-sky-100 text-sky-700" : "bg-slate-50 text-slate-500 hover:bg-slate-100")}
              onClick={() => { setLoginType('admin'); setForm({username:'', password:''}); setError(''); }}
            >
              Admin Login
            </button>
            <button
              type="button"
              className={clsx("flex-1 py-2 rounded-lg text-sm font-medium transition", loginType === 'patient' ? "bg-teal-100 text-teal-700" : "bg-slate-50 text-slate-500 hover:bg-slate-100")}
              onClick={() => { setLoginType('patient'); setForm({username:'', password:''}); setError(''); }}
            >
              Patient Login
            </button>
          </div>

          <div className="mb-6">
            <h2 className="text-[26px] font-semibold text-slate-900">Sign in</h2>
            <p className="text-sm text-slate-500 mt-1">
              Enter your {loginType} credentials to continue
            </p>
          </div>

          {/* Error alert */}
          {error && (
            <div className="mb-5 flex items-start gap-2 bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 text-sm">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            {/* Username / Patient ID */}
            <div>
              <label className="text-xs font-medium text-slate-600">
                {loginType === 'patient' ? 'Patient ID' : 'Username'}
              </label>
              <div className="relative mt-1">
                <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="username"
                  name="username"
                  className="input !pl-10"
                  placeholder={loginType === 'patient' ? "Enter Patient ID (e.g. 1)" : "Enter username"}
                  value={form.username}
                  onChange={handleChange}
                  autoComplete="username"
                  autoFocus
                />
              </div>
            </div>

            {/* Password / Contact Number */}
            <div>
              <label className="text-xs font-medium text-slate-600">
                {loginType === 'patient' ? 'Contact Number' : 'Password'}
              </label>
              <div className="relative mt-1">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  name="password"
                  type={loginType === 'patient' ? 'text' : (showPass ? 'text' : 'password')}
                  className="input !pl-10 !pr-10"
                  placeholder={loginType === 'patient' ? "Enter Contact Number" : "Enter password"}
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                />
                {loginType === 'admin' && (
                  <button
                    type="button"
                    onClick={() => setShowPass(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                )}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full bg-sky-500 hover:bg-sky-600 disabled:bg-sky-300 text-white rounded-xl py-3 font-medium transition shadow-sm hover:-translate-y-0.5 hover:shadow-sky-200 hover:shadow-lg active:translate-y-0 flex items-center justify-center gap-2"
          >
            {loading
              ? <><Loader2 size={18} className="animate-spin" /> Signing in…</>
              : 'Sign in →'
            }
          </button>

          {/* Patient login hint */}
          {loginType === 'patient' && (
            <div className="mt-5 bg-teal-50 rounded-xl p-4 text-sm text-teal-700">
              <div className="font-semibold mb-1">🏥 Patient Login</div>
              <div className="font-mono text-xs">
                Enter your <strong>Patient ID</strong> and registered <strong>Contact Number</strong>.
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
