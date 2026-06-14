-- ============================================================
-- MedCare HDMS - Views (views.sql)
-- ============================================================

CREATE OR REPLACE VIEW PatientAppointmentView AS
SELECT
  A.App_ID,
  P.Patient_ID,
  P.Name          AS Patient_Name,
  P.Contact       AS Patient_Contact,
  D.Doctor_ID,
  D.Name          AS Doctor_Name,
  D.Specialization,
  A.Appt_Date     AS "Date",
  A.Time_Slot,
  A.Status,
  A.Created_At
FROM APPOINTMENT A
JOIN PATIENT P ON A.Patient_ID = P.Patient_ID
JOIN DOCTOR  D ON A.Doctor_ID  = D.Doctor_ID;

CREATE OR REPLACE VIEW BillingReportView AS
SELECT
  B.Bill_ID,
  P.Name          AS Patient_Name,
  D.Name          AS Doctor_Name,
  T.Disease_Type,
  T.Diagnosis,
  B.Total_Amount,
  PAY.Mode,
  PAY.Status      AS Payment_Status,
  PAY.Payment_Date,
  B.Created_At
FROM BILL B
JOIN TREATMENT   T   ON B.Treat_ID   = T.Treat_ID
JOIN APPOINTMENT A   ON T.App_ID     = A.App_ID
JOIN PATIENT     P   ON A.Patient_ID = P.Patient_ID
JOIN DOCTOR      D   ON A.Doctor_ID  = D.Doctor_ID
LEFT JOIN PAYMENT PAY ON B.Bill_ID   = PAY.Bill_ID;

CREATE OR REPLACE VIEW DashboardStatsView AS
SELECT
  (SELECT COUNT(*) FROM PATIENT)     AS Total_Patients,
  (SELECT COUNT(*) FROM DOCTOR)      AS Total_Doctors,
  (SELECT COUNT(*) FROM APPOINTMENT
   WHERE Appt_Date = TRUNC(SYSDATE)) AS Today_Appointments,
  (SELECT GetTotalRevenue FROM DUAL)  AS Total_Revenue,
  (SELECT COUNT(*) FROM PAYMENT
   WHERE Status = 'Pending')         AS Pending_Payments
FROM DUAL;
