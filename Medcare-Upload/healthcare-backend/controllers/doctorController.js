const { execute, pool } = require('../db/connection');

// GET /api/doctors
exports.getAll = async (req, res) => {
  try {
    const result = await execute(
      `SELECT Doctor_ID, Name, Specialization, Contact,
              DATE_FORMAT(Created_At, '%Y-%m-%d %H:%i') AS Created_At
       FROM DOCTOR ORDER BY Created_At DESC`
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/doctors/:id
exports.getById = async (req, res) => {
  try {
    const result = await execute(
      `SELECT Doctor_ID, Name, Specialization, Contact,
              DATE_FORMAT(Created_At, '%Y-%m-%d %H:%i') AS Created_At
       FROM DOCTOR WHERE Doctor_ID = ?`,
      [req.params.id]
    );
    if (!result.rows.length)
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/doctors — calls AddDoctor stored procedure
exports.create = async (req, res) => {
  try {
    const { Name, Specialization, Contact } = req.body;
    if (!Name || !Contact)
      return res.status(400).json({ success: false, message: 'Name and Contact are required' });

    const db = pool();
    const conn = await db.getConnection();
    try {
      await conn.query('SET @p_id = 0');
      await conn.query('CALL AddDoctor(?, ?, ?, @p_id)', [Name, Specialization || 'General', Contact]);
      const [[row]] = await conn.query('SELECT @p_id AS id');
      res.status(201).json({
        success: true,
        message: 'Doctor added successfully',
        data: { Doctor_ID: row.id }
      });
    } finally {
      conn.release();
    }
  } catch (err) {
    const msg = err.message.includes('Duplicate') ? 'Contact number already registered for another doctor' : err.message;
    res.status(400).json({ success: false, message: msg });
  }
};

// PUT /api/doctors/:id
exports.update = async (req, res) => {
  try {
    const { Name, Specialization, Contact } = req.body;
    const r = await execute(
      `UPDATE DOCTOR SET Name=?, Specialization=?, Contact=? WHERE Doctor_ID=?`,
      [Name, Specialization, Contact, req.params.id]
    );
    if (r.rowsAffected === 0)
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, message: 'Doctor updated successfully' });
  } catch (err) {
    const msg = err.message.includes('Duplicate') ? 'Contact number already in use' : err.message;
    res.status(400).json({ success: false, message: msg });
  }
};

// DELETE /api/doctors/:id
exports.remove = async (req, res) => {
  try {
    const r = await execute(`DELETE FROM DOCTOR WHERE Doctor_ID=?`, [req.params.id]);
    if (r.rowsAffected === 0)
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, message: 'Doctor deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
