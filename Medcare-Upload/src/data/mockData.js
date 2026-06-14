export const patients = [
  { id: 'P-1001', name: 'Aarav Sharma',   age: 28, gender: 'Male',   contact: '9876543210', address: 'Patiala, Punjab',    status: 'Active' },
  { id: 'P-1002', name: 'Priya Mehta',    age: 34, gender: 'Female', contact: '9812345678', address: 'Chandigarh',         status: 'Active' },
  { id: 'P-1003', name: 'Rajesh Kumar',   age: 52, gender: 'Male',   contact: '9898989898', address: 'Ludhiana',           status: 'Inactive' },
  { id: 'P-1004', name: 'Sunita Devi',    age: 45, gender: 'Female', contact: '9765432109', address: 'Amritsar',           status: 'Active' },
  { id: 'P-1005', name: 'Vikram Singh',   age: 31, gender: 'Male',   contact: '9654321098', address: 'Delhi',              status: 'Active' },
  { id: 'P-1006', name: 'Ananya Gupta',   age: 27, gender: 'Female', contact: '9543210987', address: 'Mumbai',             status: 'Active' },
  { id: 'P-1007', name: 'Harpreet Kaur',  age: 39, gender: 'Female', contact: '9432109876', address: 'Jalandhar',          status: 'Inactive' },
  { id: 'P-1008', name: 'Mohan Das',      age: 61, gender: 'Male',   contact: '9321098765', address: 'Jaipur',             status: 'Active' },
  { id: 'P-1009', name: 'Deepika Sharma', age: 22, gender: 'Female', contact: '9210987654', address: 'Bengaluru',          status: 'Active' },
  { id: 'P-1010', name: 'Arjun Nair',     age: 44, gender: 'Male',   contact: '9109876543', address: 'Kochi',              status: 'Active' },
]

export const doctors = [
  { id: 'D-001', name: 'Dr. Anand Sharma',  specialization: 'Cardiology',      contact: '9876500001' },
  { id: 'D-002', name: 'Dr. Meera Nair',    specialization: 'Neurology',       contact: '9876500002' },
  { id: 'D-003', name: 'Dr. Rajiv Khanna',  specialization: 'Orthopedics',     contact: '9876500003' },
  { id: 'D-004', name: 'Dr. Priya Singh',   specialization: 'Pediatrics',      contact: '9876500004' },
  { id: 'D-005', name: 'Dr. Suresh Pillai', specialization: 'Oncology',        contact: '9876500005' },
  { id: 'D-006', name: 'Dr. Kavita Rao',    specialization: 'Dermatology',     contact: '9876500006' },
  { id: 'D-007', name: 'Dr. Amit Joshi',    specialization: 'General Surgery', contact: '9876500007' },
  { id: 'D-008', name: 'Dr. Nisha Kapoor',  specialization: 'Gynecology',      contact: '9876500008' },
]

export const appointments = [
  { id: 'A-001', patient: 'Aarav Sharma',   doctor: 'Dr. Anand Sharma',  date: '2026-05-02', status: 'Scheduled' },
  { id: 'A-002', patient: 'Priya Mehta',    doctor: 'Dr. Meera Nair',    date: '2026-05-02', status: 'Completed' },
  { id: 'A-003', patient: 'Rajesh Kumar',   doctor: 'Dr. Rajiv Khanna',  date: '2026-05-01', status: 'Cancelled' },
  { id: 'A-004', patient: 'Sunita Devi',    doctor: 'Dr. Priya Singh',   date: '2026-05-03', status: 'Scheduled' },
  { id: 'A-005', patient: 'Vikram Singh',   doctor: 'Dr. Suresh Pillai', date: '2026-05-03', status: 'Completed' },
  { id: 'A-006', patient: 'Ananya Gupta',   doctor: 'Dr. Kavita Rao',    date: '2026-05-04', status: 'Scheduled' },
  { id: 'A-007', patient: 'Harpreet Kaur',  doctor: 'Dr. Amit Joshi',    date: '2026-04-30', status: 'Completed' },
  { id: 'A-008', patient: 'Mohan Das',      doctor: 'Dr. Anand Sharma',  date: '2026-05-05', status: 'Scheduled' },
  { id: 'A-009', patient: 'Deepika Sharma', doctor: 'Dr. Nisha Kapoor',  date: '2026-05-01', status: 'Cancelled' },
  { id: 'A-010', patient: 'Arjun Nair',     doctor: 'Dr. Meera Nair',    date: '2026-05-06', status: 'Scheduled' },
]

export const treatments = [
  { id: 'T-001', appointmentId: 'A-001', patient: 'Aarav Sharma',  diagnosis: 'Hypertension',  prescription: 'Amlodipine 5mg',    diseaseType: 'Cardiovascular' },
  { id: 'T-002', appointmentId: 'A-002', patient: 'Priya Mehta',   diagnosis: 'Migraine',      prescription: 'Sumatriptan 50mg',  diseaseType: 'Neurological' },
  { id: 'T-003', appointmentId: 'A-005', patient: 'Vikram Singh',  diagnosis: 'Bone Fracture', prescription: 'Calcium + Rest',    diseaseType: 'Orthopedic' },
  { id: 'T-004', appointmentId: 'A-007', patient: 'Harpreet Kaur', diagnosis: 'Appendicitis',  prescription: 'Surgery Required',  diseaseType: 'Surgical' },
  { id: 'T-005', appointmentId: 'A-004', patient: 'Sunita Devi',   diagnosis: 'Viral Fever',   prescription: 'Paracetamol 500mg', diseaseType: 'Infectious' },
]

export const bills = [
  { id: 'B-001', treatmentId: 'T-001', patient: 'Aarav Sharma',  amount: 2500,  date: '2026-05-02' },
  { id: 'B-002', treatmentId: 'T-002', patient: 'Priya Mehta',   amount: 1800,  date: '2026-05-02' },
  { id: 'B-003', treatmentId: 'T-003', patient: 'Vikram Singh',  amount: 4200,  date: '2026-05-03' },
  { id: 'B-004', treatmentId: 'T-004', patient: 'Harpreet Kaur', amount: 12000, date: '2026-04-30' },
  { id: 'B-005', treatmentId: 'T-005', patient: 'Sunita Devi',   amount: 800,   date: '2026-05-03' },
]

export const payments = [
  { id: 'PAY-001', billId: 'B-001', patient: 'Aarav Sharma',  date: '2026-05-02', mode: 'UPI',  amount: 2500,  status: 'Paid' },
  { id: 'PAY-002', billId: 'B-002', patient: 'Priya Mehta',   date: '2026-05-02', mode: 'Card', amount: 1800,  status: 'Paid' },
  { id: 'PAY-003', billId: 'B-003', patient: 'Vikram Singh',  date: '2026-05-03', mode: 'Cash', amount: 4200,  status: 'Pending' },
  { id: 'PAY-004', billId: 'B-004', patient: 'Harpreet Kaur', date: '2026-04-30', mode: 'Card', amount: 12000, status: 'Paid' },
  { id: 'PAY-005', billId: 'B-005', patient: 'Sunita Devi',   date: '2026-05-03', mode: 'UPI',  amount: 800,   status: 'Pending' },
]

export const diseaseStats = [
  { name: 'Cardiovascular', count: 24 },
  { name: 'Neurological',   count: 18 },
  { name: 'Orthopedic',     count: 15 },
  { name: 'Infectious',     count: 31 },
  { name: 'Surgical',       count: 9  },
]
