const { execute, pool } = require('../db/connection');

// GET /api/patients
exports.getAll = async (req, res) => {
  try {
    const result = await execute(
      `SELECT Patient_ID, Name, Age, Gender, Contact, Address,
              DATE_FORMAT(Created_At, '%Y-%m-%d %H:%i') AS Created_At
       FROM PATIENT ORDER BY Created_At DESC`
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/patients/:id
exports.getById = async (req, res) => {
  try {
    const result = await execute(
      `SELECT Patient_ID, Name, Age, Gender, Contact, Address,
              DATE_FORMAT(Created_At, '%Y-%m-%d %H:%i') AS Created_At
       FROM PATIENT WHERE Patient_ID = ?`,
      [req.params.id]
    );
    if (!result.rows.length)
      return res.status(404).json({ success: false, message: 'Patient not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/patients — calls RegisterPatient stored procedure
exports.create = async (req, res) => {
  try {
    const { Name, Age, Gender, Contact, Address } = req.body;
    if (!Name || !Contact)
      return res.status(400).json({ success: false, message: 'Name and Contact are required' });

    const db = pool();
    const conn = await db.getConnection();
    try {
      await conn.query('SET @p_id = 0');
      await conn.query(
        'CALL RegisterPatient(?, ?, ?, ?, ?, @p_id)',
        [Name, Number(Age) || 0, Gender || 'Other', Contact, Address || '']
      );
      const [[row]] = await conn.query('SELECT @p_id AS id');
      res.status(201).json({
        success: true,
        message: 'Patient registered successfully',
        data: { Patient_ID: row.id }
      });
    } finally {
      conn.release();
    }
  } catch (err) {
    const msg = err.message.includes('Duplicate') ? 'Contact number already registered' : err.message;
    res.status(400).json({ success: false, message: msg });
  }
};

// PUT /api/patients/:id
exports.update = async (req, res) => {
  try {
    const { Name, Age, Gender, Contact, Address } = req.body;
    const r = await execute(
      `UPDATE PATIENT SET Name=?, Age=?, Gender=?, Contact=?, Address=?
       WHERE Patient_ID = ?`,
      [Name, Number(Age), Gender, Contact, Address, req.params.id]
    );
    if (r.rowsAffected === 0)
      return res.status(404).json({ success: false, message: 'Patient not found' });
    res.json({ success: true, message: 'Patient updated successfully' });
  } catch (err) {
    const msg = err.message.includes('Duplicate') ? 'Contact number already in use' : err.message;
    res.status(400).json({ success: false, message: msg });
  }
};

// DELETE /api/patients/:id
exports.remove = async (req, res) => {
  const db = pool();
  const conn = await db.getConnection();
  try {
    // Check patient exists
    const [[patient]] = await conn.query(
      'SELECT Patient_ID FROM PATIENT WHERE Patient_ID = ?', [req.params.id]
    );
    if (!patient)
      return res.status(404).json({ success: false, message: 'Patient not found' });

    await conn.beginTransaction();

    // Get all appointment IDs for this patient
    const [appointments] = await conn.query(
      'SELECT App_ID FROM APPOINTMENT WHERE Patient_ID = ?', [req.params.id]
    );
    const appIds = appointments.map(a => a.App_ID);

    if (appIds.length > 0) {
      // Get all treatment IDs linked to those appointments
      const [treatments] = await conn.query(
        `SELECT Treat_ID FROM TREATMENT WHERE App_ID IN (${appIds.map(() => '?').join(',')})`,
        appIds
      );
      const treatIds = treatments.map(t => t.Treat_ID);

      if (treatIds.length > 0) {
        // Get all bill IDs linked to those treatments
        const [bills] = await conn.query(
          `SELECT Bill_ID FROM BILL WHERE Treat_ID IN (${treatIds.map(() => '?').join(',')})`,
          treatIds
        );
        const billIds = bills.map(b => b.Bill_ID);

        // Delete PAYMENT → BILL → TREATMENT in order
        if (billIds.length > 0) {
          await conn.query(
            `DELETE FROM PAYMENT WHERE Bill_ID IN (${billIds.map(() => '?').join(',')})`,
            billIds
          );
          await conn.query(
            `DELETE FROM BILL WHERE Bill_ID IN (${billIds.map(() => '?').join(',')})`,
            billIds
          );
        }
        await conn.query(
          `DELETE FROM TREATMENT WHERE Treat_ID IN (${treatIds.map(() => '?').join(',')})`,
          treatIds
        );
      }

      // Delete appointments
      await conn.query(
        `DELETE FROM APPOINTMENT WHERE App_ID IN (${appIds.map(() => '?').join(',')})`,
        appIds
      );
    }

    // Finally delete the patient
    await conn.query('DELETE FROM PATIENT WHERE Patient_ID = ?', [req.params.id]);

    await conn.commit();
    res.json({ success: true, message: 'Patient and all related records deleted successfully' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ success: false, message: err.message });
  } finally {
    conn.release();
  }
};
