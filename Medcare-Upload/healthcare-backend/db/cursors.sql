-- ============================================================
-- MedCare HDMS - Cursors / Reports (cursors.sql)
-- ============================================================

-- ─────────────────────────────────────────────
-- CURSOR 1: Patient treatment history report
-- ─────────────────────────────────────────────
CREATE OR REPLACE PROCEDURE GetPatientHistoryReport(
  p_patient_id IN NUMBER
) AS
  CURSOR c_history IS
    SELECT T.Treat_ID, T.Diagnosis, T.Disease_Type,
           T.Consultation_Fee, A.Appt_Date, D.Name AS Doctor_Name
    FROM TREATMENT T
    JOIN APPOINTMENT A ON T.App_ID = A.App_ID
    JOIN DOCTOR D      ON A.Doctor_ID = D.Doctor_ID
    WHERE A.Patient_ID = p_patient_id
    ORDER BY A.Appt_Date DESC;

  v_rec c_history%ROWTYPE;
BEGIN
  OPEN c_history;
  LOOP
    FETCH c_history INTO v_rec;
    EXIT WHEN c_history%NOTFOUND;
    DBMS_OUTPUT.PUT_LINE(
      'Date: '      || TO_CHAR(v_rec.Appt_Date, 'DD-Mon-YYYY') ||
      ' | Doctor: ' || v_rec.Doctor_Name ||
      ' | Diagnosis: ' || v_rec.Diagnosis ||
      ' | Fee: '    || v_rec.Consultation_Fee
    );
  END LOOP;
  CLOSE c_history;
END GetPatientHistoryReport;
/

-- ─────────────────────────────────────────────
-- CURSOR 2: Monthly revenue report (current year)
-- ─────────────────────────────────────────────
CREATE OR REPLACE PROCEDURE GetMonthlyRevenueReport AS
  CURSOR c_revenue IS
    SELECT
      TO_CHAR(PAY.Payment_Date, 'Month YYYY') AS Month_Name,
      SUM(B.Total_Amount) AS Revenue
    FROM PAYMENT PAY
    JOIN BILL B ON PAY.Bill_ID = B.Bill_ID
    WHERE PAY.Status = 'Paid'
      AND EXTRACT(YEAR FROM PAY.Payment_Date) = EXTRACT(YEAR FROM SYSDATE)
    GROUP BY TO_CHAR(PAY.Payment_Date, 'Month YYYY'),
             EXTRACT(MONTH FROM PAY.Payment_Date)
    ORDER BY EXTRACT(MONTH FROM PAY.Payment_Date);

  v_rec c_revenue%ROWTYPE;
BEGIN
  OPEN c_revenue;
  LOOP
    FETCH c_revenue INTO v_rec;
    EXIT WHEN c_revenue%NOTFOUND;
    DBMS_OUTPUT.PUT_LINE(v_rec.Month_Name || ': Rs.' || v_rec.Revenue);
  END LOOP;
  CLOSE c_revenue;
END GetMonthlyRevenueReport;
/

-- ─────────────────────────────────────────────
-- CURSOR 3: Doctor workload report
-- ─────────────────────────────────────────────
CREATE OR REPLACE PROCEDURE GetDoctorWorkloadReport AS
  CURSOR c_doctors IS
    SELECT D.Name, D.Specialization,
           COUNT(A.App_ID) AS Total_Appointments,
           SUM(CASE WHEN A.Status = 'Completed' THEN 1 ELSE 0 END) AS Completed,
           SUM(CASE WHEN A.Status = 'Scheduled' THEN 1 ELSE 0 END) AS Scheduled,
           SUM(CASE WHEN A.Status = 'Cancelled' THEN 1 ELSE 0 END) AS Cancelled
    FROM DOCTOR D
    LEFT JOIN APPOINTMENT A ON D.Doctor_ID = A.Doctor_ID
    GROUP BY D.Doctor_ID, D.Name, D.Specialization
    ORDER BY Total_Appointments DESC;

  v_rec c_doctors%ROWTYPE;
BEGIN
  OPEN c_doctors;
  LOOP
    FETCH c_doctors INTO v_rec;
    EXIT WHEN c_doctors%NOTFOUND;
    DBMS_OUTPUT.PUT_LINE(
      v_rec.Name || ' (' || v_rec.Specialization || ')' ||
      ' | Total: ' || v_rec.Total_Appointments ||
      ' | Completed: ' || v_rec.Completed ||
      ' | Scheduled: ' || v_rec.Scheduled
    );
  END LOOP;
  CLOSE c_doctors;
END GetDoctorWorkloadReport;
/
