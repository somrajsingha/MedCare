import ApiTable from '../components/ApiTable.jsx'
import api from '../api/axios.js'

export default function Doctors() {
  return (
    <ApiTable
      title="Doctors"
      subtitle="Manage doctor records — stored in MySQL DOCTOR table."
      addLabel="Add Doctor"
      idKey="Doctor_ID"
      searchKeys={['Name', 'Specialization', 'Contact']}
      fetchFn={async () => {
        const res = await api.get('/doctors')
        return res.data
      }}
      createFn={async (form) => {
        await api.post('/doctors', {
          Name:           form.Name,
          Specialization: form.Specialization,
          Contact:        form.Contact,
        })
      }}
      updateFn={async (id, form) => {
        await api.put(`/doctors/${id}`, {
          Name:           form.Name,
          Specialization: form.Specialization,
          Contact:        form.Contact,
        })
      }}
      deleteFn={async (id) => {
        await api.delete(`/doctors/${id}`)
      }}
      columns={[
        { key: 'Doctor_ID',      header: 'ID',             mono: true },
        { key: 'Name',           header: 'Name' },
        { key: 'Specialization', header: 'Specialization' },
        { key: 'Contact',        header: 'Contact',        mono: true },
        { key: 'Created_At',     header: 'Added' },
      ]}
      fields={[
        { key: 'Name',           label: 'Full Name',       required: true },
        { key: 'Specialization', label: 'Specialization',  required: true },
        { key: 'Contact',        label: 'Contact No',      required: true, full: true },
      ]}
    />
  )
}
