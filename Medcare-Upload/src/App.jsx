import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import Login        from './pages/Login.jsx'
import Layout       from './components/Layout.jsx'
import Dashboard    from './pages/Dashboard.jsx'
import Patients     from './pages/Patients.jsx'
import Doctors      from './pages/Doctors.jsx'
import Appointments from './pages/Appointments.jsx'
import Treatments   from './pages/Treatments.jsx'
import Billing      from './pages/Billing.jsx'
import Payments     from './pages/Payments.jsx'
import DiseaseStats from './pages/DiseaseStats.jsx'
import MyPortal     from './pages/MyPortal.jsx'
import MyAppointments from './pages/MyAppointments.jsx'
import MyTreatments from './pages/MyTreatments.jsx'
import MyBills      from './pages/MyBills.jsx'

function Protected({ children }) {
  const { auth } = useAuth()
  if (!auth?.token) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  const { auth } = useAuth()
  return (
    <Routes>
      <Route
        path="/login"
        element={auth?.token ? <Navigate to={auth?.user?.role === 'patient' ? '/my-portal' : '/dashboard'} replace /> : <Login />}
      />

      <Route element={<Protected><Layout /></Protected>}>
        {/* Admin Routes */}
        <Route path="/dashboard"    element={<Dashboard />} />
        <Route path="/patients"     element={<Patients />} />
        <Route path="/doctors"      element={<Doctors />} />
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/treatments"   element={<Treatments />} />
        <Route path="/billing"      element={<Billing />} />
        <Route path="/payments"     element={<Payments />} />
        <Route path="/disease-stats" element={<DiseaseStats />} />

        {/* Patient Routes */}
        <Route path="/my-portal"       element={<MyPortal />} />
        <Route path="/my-appointments" element={<MyAppointments />} />
        <Route path="/my-treatments"   element={<MyTreatments />} />
        <Route path="/my-bills"        element={<MyBills />} />
      </Route>

      <Route
        path="*"
        element={<Navigate to={auth?.token ? (auth?.user?.role === 'patient' ? '/my-portal' : '/dashboard') : '/login'} replace />}
      />
    </Routes>
  )
}
