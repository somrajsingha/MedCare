const { execute, pool } = require('../db/connection');

// POST /api/payments — calls ProcessPayment stored procedure
exports.process = async (req, res) => {
  try {
    const { Bill_ID, Mode } = req.body;
    // Payment_Date is optional — default to today
    const Payment_Date = req.body.Payment_Date || new Date().toISOString().split('T')[0];

    if (Bill_ID == null)
      return res.status(400).json({ success: false, message: 'Bill_ID is required' });
    if (!Mode)
      return res.status(400).json({ success: false, message: 'Mode is required' });

    const validModes = ['Cash', 'Card', 'UPI', 'Insurance'];
    if (!validModes.includes(Mode))
      return res.status(400).json({ success: false, message: `Mode must be one of: ${validModes.join(', ')}` });

    const db = pool();
    const conn = await db.getConnection();
    try {
      await conn.query('CALL ProcessPayment(?, ?, ?)', [Number(Bill_ID), Mode, Payment_Date]);
      res.json({ success: true, message: 'Payment processed successfully' });
    } finally {
      conn.release();
    }
  } catch (err) {
    const msg = err.message.includes('already paid') ? 'Bill already paid'
      : err.message.includes('not found') ? 'Bill not found'
      : err.message;
    res.status(400).json({ success: false, message: msg });
  }
};

// GET /api/payments — list all payments with patient info
exports.getAll = async (req, res) => {
  try {
    const result = await execute(
      `SELECT PAY.Payment_ID, PAY.Bill_ID,
              DATE_FORMAT(PAY.Payment_Date, '%Y-%m-%d') AS Payment_Date,
              PAY.Mode, PAY.Status, B.Total_Amount,
              P.Name AS Patient_Name,
              DATE_FORMAT(PAY.Created_At, '%Y-%m-%d %H:%i') AS Created_At
       FROM PAYMENT PAY
       JOIN BILL        B ON PAY.Bill_ID   = B.Bill_ID
       JOIN TREATMENT   T ON B.Treat_ID    = T.Treat_ID
       JOIN APPOINTMENT A ON T.App_ID      = A.App_ID
       JOIN PATIENT     P ON A.Patient_ID  = P.Patient_ID
       ORDER BY PAY.Created_At DESC`
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
