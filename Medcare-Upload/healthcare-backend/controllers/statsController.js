const { execute } = require('../db/connection');

// GET /api/stats/dashboard
exports.dashboard = async (req, res) => {
  try {
    const [[stats]] = await require('../db/connection').pool().execute(
      `SELECT
        (SELECT COUNT(*) FROM PATIENT) AS Total_Patients,
        (SELECT COUNT(*) FROM DOCTOR)  AS Total_Doctors,
        (SELECT COUNT(*) FROM APPOINTMENT WHERE Appt_Date = CURDATE()) AS Today_Appointments,
        (SELECT COALESCE(SUM(B.Total_Amount),0) FROM BILL B
         JOIN PAYMENT P ON B.Bill_ID = P.Bill_ID WHERE P.Status='Paid') AS Total_Revenue,
        (SELECT COUNT(*) FROM PAYMENT WHERE Status='Pending') AS Pending_Payments`
    );
    res.json({ success: true, data: stats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/stats/diseases
exports.diseases = async (req, res) => {
  try {
    const result = await execute(
      `SELECT Disease_Type AS NAME, COUNT(*) AS \`count\`
       FROM TREATMENT WHERE Disease_Type IS NOT NULL
       GROUP BY Disease_Type ORDER BY \`count\` DESC`
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/stats/doctors
exports.doctors = async (req, res) => {
  try {
    const result = await execute(
      `SELECT D.Name, D.Specialization,
              COUNT(A.App_ID) AS Appointments,
              SUM(CASE WHEN A.Status='Completed' THEN 1 ELSE 0 END) AS Completed
       FROM DOCTOR D
       LEFT JOIN APPOINTMENT A ON D.Doctor_ID = A.Doctor_ID
       GROUP BY D.Doctor_ID, D.Name, D.Specialization
       ORDER BY Appointments DESC`
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/stats/revenue
exports.revenue = async (req, res) => {
  try {
    const result = await execute(
      `SELECT MONTH(PAY.Payment_Date) AS Month,
              DATE_FORMAT(PAY.Payment_Date, '%b') AS MONTH_NAME,
              SUM(B.Total_Amount) AS REVENUE
       FROM PAYMENT PAY
       JOIN BILL B ON PAY.Bill_ID = B.Bill_ID
       WHERE PAY.Status = 'Paid'
         AND YEAR(PAY.Payment_Date) = YEAR(CURDATE())
       GROUP BY MONTH(PAY.Payment_Date), DATE_FORMAT(PAY.Payment_Date, '%b')
       ORDER BY Month`
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
