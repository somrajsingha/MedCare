const { execute, pool } = require('../db/connection');

// GET /api/appointments — uses PatientAppointmentView
exports.getAll = async (req, res) => {
  try {
    const result = await execute(
      `SELECT App_ID, Patient_ID, Patient_Name, Patient_Contact,
              Doctor_ID, Doctor_Name, Specialization,
              DATE_FORMAT(Appt_Date, '%Y-%m-%d') AS Appt_Date,
              Time_Slot, Status,
              DATE_FORMAT(Created_At, '%Y-%m-%d %H:%i') AS Created_At
       FROM PatientAppointmentView ORDER BY Appt_Date DESC`
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/appointments/patient/:patientId — filter by patient
exports.getByPatient = async (req, res) => {
  try {
    const result = await execute(
      `SELECT App_ID, Patient_ID, Patient_Name, Patient_Contact,
              Doctor_ID, Doctor_Name, Specialization,
              DATE_FORMAT(Appt_Date, '%Y-%m-%d') AS Appt_Date,
              Time_Slot, Status,
              DATE_FORMAT(Created_At, '%Y-%m-%d %H:%i') AS Created_At
       FROM PatientAppointmentView
       WHERE Patient_ID = ? ORDER BY Appt_Date DESC`,
      [req.params.patientId]
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/appointments/:id
exports.getById = async (req, res) => {
  try {
    const result = await execute(
      `SELECT App_ID, Patient_ID, Patient_Name, Patient_Contact,
              Doctor_ID, Doctor_Name, Specialization,
              DATE_FORMAT(Appt_Date, '%Y-%m-%d') AS Appt_Date,
              Time_Slot, Status,
              DATE_FORMAT(Created_At, '%Y-%m-%d %H:%i') AS Created_At
       FROM PatientAppointmentView WHERE App_ID = ?`,
      [req.params.id]
    );
    if (!result.rows.length)
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/appointments — calls BookAppointment stored procedure
exports.create = async (req, res) => {
  try {
    const { Patient_ID, Doctor_ID, Appt_Date, Time_Slot } = req.body;
    if (!Patient_ID || !Doctor_ID || !Appt_Date)
      return res.status(400).json({ success: false, message: 'Patient_ID, Doctor_ID and Appt_Date are required' });

    const db = pool();
    const conn = await db.getConnection();
    try {
      await conn.query('SET @p_app_id = 0');
      await conn.query(
        'CALL BookAppointment(?, ?, ?, ?, @p_app_id)',
        [Number(Patient_ID), Number(Doctor_ID), Appt_Date, Time_Slot || '09:00']
      );
      const [[row]] = await conn.query('SELECT @p_app_id AS id');
      res.status(201).json({
        success: true,
        message: 'Appointment booked successfully',
        data: { App_ID: row.id }
      });
    } finally {
      conn.release();
    }
  } catch (err) {
    const msg = err.message.includes('already has an appointment')
      ? 'Doctor already has an appointment at this time slot'
      : err.message;
    res.status(400).json({ success: false, message: msg });
  }
};

// PATCH /api/appointments/:id/cancel — calls CancelAppointment procedure
exports.cancel = async (req, res) => {
  try {
    const db = pool();
    const conn = await db.getConnection();
    try {
      await conn.query('CALL CancelAppointment(?)', [parseInt(req.params.id)]);
      res.json({ success: true, message: 'Appointment cancelled successfully' });
    } finally {
      conn.release();
    }
  } catch (err) {
    const msg = err.message.includes('Only Scheduled')
      ? 'Only Scheduled appointments can be cancelled'
      : err.message.includes('not found')
      ? 'Appointment not found'
      : err.message;
    res.status(400).json({ success: false, message: msg });
  }
};
