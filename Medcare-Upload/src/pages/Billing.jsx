import ApiTable from '../components/ApiTable.jsx'
import { StatusBadge } from '../components/UI.jsx'
import api from '../api/axios.js'

export default function Billing() {
  return (
    <ApiTable
      title="Billing"
      subtitle="Auto-generated bills from RecordTreatment procedure — MySQL BillingReportView."
      idKey="Bill_ID"
      readOnly
      searchKeys={['Patient_Name', 'Doctor_Name', 'Bill_ID']}
      fetchFn={async () => {
        const res = await api.get('/bills')
        return res.data
      }}
      columns={[
        { key: 'Bill_ID',        header: 'Bill ID',   mono: true },
        { key: 'Patient_Name',   header: 'Patient' },
        { key: 'Doctor_Name',    header: 'Doctor' },
        { key: 'Disease_Type',   header: 'Disease' },
        {
          key: 'Total_Amount', header: 'Amount (₹)',
          render: r => r.Total_Amount != null
            ? `₹${Number(r.Total_Amount).toLocaleString('en-IN')}`
            : '—'
        },
        {
          key: 'Payment_Status', header: 'Status',
          render: r => <StatusBadge value={r.Payment_Status} />
        },
        { key: 'Mode',           header: 'Mode' },
        { key: 'Payment_Date',   header: 'Paid On',   mono: true },
        { key: 'Created_At',     header: 'Created' },
      ]}
    />
  )
}
