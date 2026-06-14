import ApiTable from '../components/ApiTable.jsx'
import api from '../api/axios.js'

export default function Patients() {
  return (
    <ApiTable
      title="Patients"
      subtitle="Manage patient records — stored in MySQL PATIENT table."
      addLabel="Add Patient"
      idKey="Patient_ID"
      searchKeys={['Name', 'Contact', 'Patient_ID']}
      fetchFn={async () => {
        const res = await api.get('/patients')
        return res.data
      }}
      createFn={async (form) => {
        await api.post('/patients', {
          Name:    form.Name,
          Age:     form.Age,
          Gender:  form.Gender,
          Contact: form.Contact,
          Address: form.Address,
        })
      }}
      updateFn={async (id, form) => {
        await api.put(`/patients/${id}`, {
          Name:    form.Name,
          Age:     form.Age,
          Gender:  form.Gender,
          Contact: form.Contact,
          Address: form.Address,
        })
      }}
      deleteFn={async (id) => {
        await api.delete(`/patients/${id}`)
      }}
      columns={[
        { key: 'Patient_ID', header: 'ID',         mono: true },
        { key: 'Name',       header: 'Name' },
        { key: 'Age',        header: 'Age' },
        { key: 'Gender',     header: 'Gender' },
        { key: 'Contact',    header: 'Contact',    mono: true },
        { key: 'Address',    header: 'Address' },
        { key: 'Created_At', header: 'Registered' },
      ]}
      fields={[
        { key: 'Name',    label: 'Full Name',  required: true },
        { key: 'Age',     label: 'Age',        type: 'number', required: true },
        { key: 'Gender',  label: 'Gender',     type: 'select', options: ['Male', 'Female', 'Other'], required: true },
        { key: 'Contact', label: 'Contact No', required: true },
        { key: 'Address', label: 'Address',    required: true, full: true },
      ]}
    />
  )
}
