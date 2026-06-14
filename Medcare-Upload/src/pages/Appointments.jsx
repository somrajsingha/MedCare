import { useEffect, useState } from 'react'
import ApiTable from '../components/ApiTable.jsx'
import { StatusBadge } from '../components/UI.jsx'
import api from '../api/axios.js'

export default function Appointments() {
  const [patients, setPatients] = useState([])
  const [doctors,  setDoctors]  = useState([])

  useEffect(() => {
    api.get('/patients').then(r => setPatients(r.data || [])).catch(() => {})
    api.get('/doctors').then(r => setDoctors(r.data || [])).catch(() => {})
  }, [])

  return (
    <ApiTable
      title="Appointments"
      subtitle="Book and manage appointments — uses BookAppointment MySQL procedure."
      addLabel="Book Appointment"
      idKey="App_ID"
      searchKeys={['Patient_Name', 'Doctor_Name', 'App_ID', 'Status']}
      fetchFn={async () => {
        const res = await api.get('/appointments')
        return res.data
      }}
      createFn={async (form) => {
        await api.post('/appointments', {
          Patient_ID: form.Patient_ID,
          Doctor_ID:  form.Doctor_ID,
          Appt_Date:  form.Appt_Date,
          Time_Slot:  form.Time_Slot,
        })
      }}
      columns={[
        { key: 'App_ID',        header: 'App ID',   mono: true },
        { key: 'Patient_Name',  header: 'Patient' },
        { key: 'Doctor_Name',   header: 'Doctor' },
        { key: 'Specialization',header: 'Specialty' },
        { key: 'Appt_Date',     header: 'Date',     mono: true },
        { key: 'Time_Slot',     header: 'Time' },
        {
          key: 'Status', header: 'Status',
          render: r => <StatusBadge value={r.Status} />
        },
        {
          key: '_cancel', header: '',
          render: r => r.Status === 'Scheduled' ? (
            <button
              onClick={async () => {
                try {
                  await api.patch(`/appointments/${r.App_ID}/cancel`)
                  window.location.reload()
                } catch (e) {
                  alert(e.message)
                }
              }}
              className="text-xs text-red-600 hover:text-red-700 font-medium px-2 py-1 rounded hover:bg-red-50 transition"
            >
              Cancel
            </button>
          ) : null
        },
      ]}
      fields={[
        {
          key: 'Patient_ID', label: 'Patient', type: 'select', required: true,
          options: patients.map(p => ({
            value: String(p.Patient_ID),
            label: `${p.Name} (ID: ${p.Patient_ID})`
          }))
        },
        {
          key: 'Doctor_ID', label: 'Doctor', type: 'select', required: true,
          options: doctors.map(d => ({
            value: String(d.Doctor_ID),
            label: `${d.Name} — ${d.Specialization}`
          }))
        },
        { key: 'Appt_Date', label: 'Date',      type: 'date',   required: true },
        {
          key: 'Time_Slot', label: 'Time Slot', type: 'select', required: true,
          options: ['09:00','09:30','10:00','10:30','11:00','11:30',
                    '12:00','14:00','14:30','15:00','15:30','16:00','16:30']
        },
      ]}
    />
  )
}
