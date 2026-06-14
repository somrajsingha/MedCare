import { useState } from 'react'
import ApiTable from '../components/ApiTable.jsx'
import api from '../api/axios.js'

export default function Treatments() {
  const [appointments, setAppointments] = useState([])
  const [apptWarning, setApptWarning] = useState('')

  // Called fresh each time the "Record Treatment" modal opens
  const refreshAppointments = async () => {
    try {
      const r = await api.get('/appointments')
      const scheduled = (r.data || []).filter(a => a.Status === 'Scheduled')
      setAppointments(scheduled)
      setApptWarning(
        scheduled.length === 0
          ? 'No Scheduled appointments found. Please book an appointment first.'
          : ''
      )
    } catch (e) {
      setApptWarning('Could not load appointments: ' + e.message)
      setAppointments([])
    }
  }

  return (
    <ApiTable
      title="Treatments"
      subtitle="Record diagnoses — uses RecordTreatment procedure (auto-generates bill + payment)."
      addLabel="Record Treatment"
      idKey="Treat_ID"
      searchKeys={['Patient_Name', 'Doctor_Name', 'Diagnosis', 'Disease_Type']}
      fetchFn={async () => {
        const res = await api.get('/treatments')
        return res.data
      }}
      createFn={async (form) => {
        await api.post('/treatments', {
          App_ID:           form.App_ID,
          Diagnosis:        form.Diagnosis,
          Prescription:     form.Prescription,
          Disease_Type:     form.Disease_Type,
          Consultation_Fee: form.Consultation_Fee,
        })
      }}
      columns={[
        { key: 'Treat_ID',         header: 'Treat ID',   mono: true },
        { key: 'App_ID',           header: 'App ID',     mono: true },
        { key: 'Patient_Name',     header: 'Patient' },
        { key: 'Doctor_Name',      header: 'Doctor' },
        { key: 'Diagnosis',        header: 'Diagnosis' },
        { key: 'Disease_Type',     header: 'Disease Type' },
        {
          key: 'Consultation_Fee', header: 'Fee (₹)',
          render: r => r.Consultation_Fee != null
            ? `₹${Number(r.Consultation_Fee).toLocaleString('en-IN')}`
            : '—'
        },
        { key: 'Bill_ID', header: 'Bill ID', mono: true },
      ]}
      onBeforeAdd={refreshAppointments}
      fields={[
        {
          key: 'App_ID', label: 'Appointment (Scheduled)', type: 'select', required: true,
          options: appointments.map(a => ({
            value: String(a.App_ID),
            label: `ID ${a.App_ID} — ${a.Patient_Name} → ${a.Doctor_Name} (${a.Appt_Date})`
          })),
          hint: apptWarning,
        },
        { key: 'Diagnosis',        label: 'Diagnosis',              required: true, full: true, type: 'textarea' },
        { key: 'Prescription',     label: 'Prescription',           full: true,     type: 'textarea' },
        { key: 'Disease_Type',     label: 'Disease Type',           type: 'select', required: true,
          options: ['Viral','Bacterial','Chronic','Injury','Mental','Other'] },
        { key: 'Consultation_Fee', label: 'Consultation Fee (₹)',   type: 'number', required: true },
      ]}
    />
  )
}
