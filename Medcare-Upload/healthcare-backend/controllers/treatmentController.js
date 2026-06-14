const { execute, pool } = require('../db/connection');

// GET /api/treatments
exports.getAll = async (req, res) => {
  try {
    const result = await execute(
      `SELECT T.Treat_ID, T.App_ID, T.Diagnosis, T.Disease_Type,
              T.Prescription, T.Consultation_Fee,
              DATE_FORMAT(T.Created_At, '%Y-%m-%d %H:%i') AS Created_At,
              P.Name AS Patient_Name, D.Name AS Doctor_Name,
              B.Total_Amount, B.Bill_ID
       FROM TREATMENT T
       JOIN APPOINTMENT A ON T.App_ID     = A.App_ID
       JOIN PATIENT     P ON A.Patient_ID = P.Patient_ID
       JOIN DOCTOR      D ON A.Doctor_ID  = D.Doctor_ID
       LEFT JOIN BILL   B ON T.Treat_ID   = B.Treat_ID
       ORDER BY T.Created_At DESC`
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/treatments/patient/:patientId — filter by patient
exports.getByPatient = async (req, res) => {
  try {
    const result = await execute(
      `SELECT T.Treat_ID, T.App_ID, T.Diagnosis, T.Disease_Type,
              T.Prescription, T.Consultation_Fee,
              DATE_FORMAT(A.Appt_Date, '%Y-%m-%d') AS Appt_Date,
              DATE_FORMAT(T.Created_At, '%Y-%m-%d %H:%i') AS Created_At,
              D.Name AS Doctor_Name,
              B.Total_Amount, B.Bill_ID,
              COALESCE(PAY.Status, 'Pending') AS Payment_Status
       FROM TREATMENT T
       JOIN APPOINTMENT A   ON T.App_ID     = A.App_ID
       JOIN DOCTOR      D   ON A.Doctor_ID  = D.Doctor_ID
       LEFT JOIN BILL    B   ON T.Treat_ID   = B.Treat_ID
       LEFT JOIN PAYMENT PAY ON B.Bill_ID    = PAY.Bill_ID
       WHERE A.Patient_ID = ?
       ORDER BY T.Created_At DESC`,
      [req.params.patientId]
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/treatments/appointment/:appId
exports.getByAppId = async (req, res) => {
  try {
    const result = await execute(
      `SELECT T.Treat_ID, T.App_ID, T.Diagnosis, T.Disease_Type,
              T.Prescription, T.Consultation_Fee,
              DATE_FORMAT(T.Created_At, '%Y-%m-%d %H:%i') AS Created_At,
              P.Name AS Patient_Name, D.Name AS Doctor_Name
       FROM TREATMENT T
       JOIN APPOINTMENT A ON T.App_ID = A.App_ID
       JOIN PATIENT P ON A.Patient_ID = P.Patient_ID
       JOIN DOCTOR D  ON A.Doctor_ID  = D.Doctor_ID
       WHERE T.App_ID = ?`,
      [req.params.appId]
    );
    res.json({ success: true, data: result.rows[0] || null });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/treatments — calls RecordTreatment stored procedure
exports.create = async (req, res) => {
  try {
    const { App_ID, Diagnosis, Prescription, Disease_Type, Consultation_Fee } = req.body;
    if (!App_ID || !Diagnosis || !Consultation_Fee)
      return res.status(400).json({ success: false, message: 'App_ID, Diagnosis and Consultation_Fee are required' });

    const db = pool();
    const conn = await db.getConnection();
    try {
      await conn.query('SET @p_treat_id = 0, @p_bill_id = 0');
      await conn.query(
        'CALL RecordTreatment(?, ?, ?, ?, ?, @p_treat_id, @p_bill_id)',
        [Number(App_ID), Diagnosis, Prescription || '', Disease_Type || 'Other', Number(Consultation_Fee)]
      );
      const [[row]] = await conn.query('SELECT @p_treat_id AS treat_id, @p_bill_id AS bill_id');
      res.status(201).json({
        success: true,
        message: 'Treatment recorded and bill generated',
        data: { Treat_ID: row.treat_id, Bill_ID: row.bill_id, Amount: Consultation_Fee }
      });
    } finally {
      conn.release();
    }
  } catch (err) {
    const msg = err.message.includes('not in Scheduled')
      ? 'Appointment is not in Scheduled status'
      : err.message.includes('not found')
      ? 'Appointment not found'
      : err.message;
    res.status(400).json({ success: false, message: msg });
  }
};
