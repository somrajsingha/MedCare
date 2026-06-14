const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const { execute, pool } = require('../db/connection');

function friendlyError(err) {
  const msg = err.message || '';
  if (msg.includes('ECONNREFUSED') || msg.code === 'ECONNREFUSED')
    return 'Cannot connect to MySQL. Make sure MySQL is running on port 3306.';
  if (msg.includes('ER_ACCESS_DENIED') || err.code === 'ER_ACCESS_DENIED_ERROR')
    return 'MySQL access denied — check DB_USER and DB_PASSWORD in .env';
  if (msg.includes('ER_NO_SUCH_TABLE'))
    return 'Database tables not found. Please run: node setup.js';
  return msg;
}

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password are required' });
    }

    const result = await execute(
      `SELECT Admin_ID, Username, Password_Hash, Full_Name, Email, Role, Is_Active
       FROM ADMIN_USERS WHERE Username = ?`,
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid username or password' });
    }

    const admin = result.rows[0];
    if (!admin.Is_Active) {
      return res.status(403).json({ success: false, message: 'Account is deactivated.' });
    }

    const isValid = await bcrypt.compare(password, admin.Password_Hash);
    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Invalid username or password' });
    }

    await execute(
      `UPDATE ADMIN_USERS SET Last_Login = NOW() WHERE Admin_ID = ?`,
      [admin.Admin_ID]
    );

    const token = jwt.sign(
      { id: admin.Admin_ID, username: admin.Username, role: admin.Role, name: admin.Full_Name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        admin: { id: admin.Admin_ID, username: admin.Username, name: admin.Full_Name, email: admin.Email, role: admin.Role }
      }
    });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ success: false, message: friendlyError(err) });
  }
};

// POST /api/auth/patient-login
exports.patientLogin = async (req, res) => {
  try {
    const { contact, patientId } = req.body;
    if (!contact || !patientId) {
      return res.status(400).json({ success: false, message: 'Patient ID and Contact Number are required' });
    }

    const result = await execute(
      `SELECT Patient_ID, Name, Contact, Address
       FROM PATIENT WHERE Patient_ID = ? AND Contact = ?`,
      [patientId, contact]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid Patient ID or Contact Number' });
    }

    const patient = result.rows[0];

    const token = jwt.sign(
      { id: patient.Patient_ID, username: patient.Contact, role: 'patient', name: patient.Name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        admin: { id: patient.Patient_ID, username: patient.Contact, name: patient.Name, role: 'patient' }
      }
    });
  } catch (err) {
    console.error('Patient login error:', err.message);
    res.status(500).json({ success: false, message: friendlyError(err) });
  }
};

// POST /api/auth/logout
exports.logout = async (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
};

// GET /api/auth/me
exports.me = async (req, res) => {
  try {
    const result = await execute(
      `SELECT Admin_ID, Username, Full_Name, Email, Role, Last_Login
       FROM ADMIN_USERS WHERE Admin_ID = ?`,
      [req.admin.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Admin not found' });
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/change-password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword)
      return res.status(400).json({ success: false, message: 'Both passwords required' });
    if (newPassword.length < 6)
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters' });

    const result = await execute(
      `SELECT Password_Hash FROM ADMIN_USERS WHERE Admin_ID = ?`, [req.admin.id]
    );
    if (!result.rows.length)
      return res.status(404).json({ success: false, message: 'Admin not found' });

    const isValid = await bcrypt.compare(currentPassword, result.rows[0].Password_Hash);
    if (!isValid)
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });

    const newHash = await bcrypt.hash(newPassword, 10);
    await execute(`UPDATE ADMIN_USERS SET Password_Hash = ? WHERE Admin_ID = ?`, [newHash, req.admin.id]);
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
