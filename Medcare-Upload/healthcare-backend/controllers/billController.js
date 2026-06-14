const { execute } = require('../db/connection');

// GET /api/bills — uses BillingReportView
exports.getAll = async (req, res) => {
  try {
    const result = await execute(
      `SELECT Bill_ID, Patient_Name, Doctor_Name, Disease_Type, Diagnosis,
              Total_Amount, Mode, Payment_Status,
              DATE_FORMAT(Payment_Date, '%Y-%m-%d') AS Payment_Date,
              DATE_FORMAT(Created_At, '%Y-%m-%d %H:%i') AS Created_At
       FROM BillingReportView ORDER BY Created_At DESC`
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/bills/pending
exports.getPending = async (req, res) => {
  try {
    const result = await execute(
      `SELECT Bill_ID, Patient_Name, Doctor_Name, Disease_Type, Diagnosis,
              Total_Amount, Mode, Payment_Status,
              DATE_FORMAT(Payment_Date, '%Y-%m-%d') AS Payment_Date,
              DATE_FORMAT(Created_At, '%Y-%m-%d %H:%i') AS Created_At
       FROM BillingReportView WHERE Payment_Status = 'Pending'
       ORDER BY Created_At DESC`
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/bills/paid
exports.getPaid = async (req, res) => {
  try {
    const result = await execute(
      `SELECT Bill_ID, Patient_Name, Doctor_Name, Disease_Type, Diagnosis,
              Total_Amount, Mode, Payment_Status,
              DATE_FORMAT(Payment_Date, '%Y-%m-%d') AS Payment_Date,
              DATE_FORMAT(Created_At, '%Y-%m-%d %H:%i') AS Created_At
       FROM BillingReportView WHERE Payment_Status = 'Paid'
       ORDER BY Created_At DESC`
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/bills/patient/:patientId — filter bills for one patient
exports.getByPatient = async (req, res) => {
  try {
    const result = await execute(
      `SELECT B.Bill_ID, B.Treat_ID, B.Total_Amount,
              DATE_FORMAT(B.Created_At, '%Y-%m-%d %H:%i') AS Created_At,
              T.Diagnosis, T.Disease_Type, T.Prescription,
              D.Name AS Doctor_Name,
              A.Patient_ID,
              PAY.Mode,
              COALESCE(PAY.Status, 'Pending') AS Payment_Status,
              DATE_FORMAT(PAY.Payment_Date, '%Y-%m-%d') AS Payment_Date
       FROM BILL B
       JOIN TREATMENT   T   ON B.Treat_ID   = T.Treat_ID
       JOIN APPOINTMENT A   ON T.App_ID     = A.App_ID
       JOIN DOCTOR      D   ON A.Doctor_ID  = D.Doctor_ID
       LEFT JOIN PAYMENT PAY ON B.Bill_ID   = PAY.Bill_ID
       WHERE A.Patient_ID = ?
       ORDER BY B.Created_At DESC`,
      [req.params.patientId]
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
