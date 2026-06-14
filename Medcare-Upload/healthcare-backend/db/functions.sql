-- ============================================================
-- MedCare HDMS - Functions (functions.sql)
-- ============================================================

-- ─────────────────────────────────────────────
-- FUNCTION 1: Calculate Total Revenue (Paid bills)
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION GetTotalRevenue
RETURN NUMBER AS
  v_total NUMBER := 0;
BEGIN
  SELECT NVL(SUM(B.Total_Amount), 0) INTO v_total
  FROM BILL B
  JOIN PAYMENT P ON B.Bill_ID = P.Bill_ID
  WHERE P.Status = 'Paid';

  RETURN v_total;
EXCEPTION
  WHEN OTHERS THEN RETURN 0;
END GetTotalRevenue;
/

-- ─────────────────────────────────────────────
-- FUNCTION 2: Get Appointment Count for a Patient
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION GetPatientAppointmentCount(
  p_patient_id IN NUMBER
) RETURN NUMBER AS
  v_count NUMBER;
BEGIN
  SELECT COUNT(*) INTO v_count FROM APPOINTMENT
  WHERE Patient_ID = p_patient_id;
  RETURN v_count;
EXCEPTION
  WHEN OTHERS THEN RETURN 0;
END GetPatientAppointmentCount;
/

-- ─────────────────────────────────────────────
-- FUNCTION 3: Check Doctor Availability
-- Returns 1 = Available, 0 = Not Available
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION IsDoctorAvailable(
  p_doctor_id IN NUMBER,
  p_date      IN DATE,
  p_time_slot IN VARCHAR2
) RETURN NUMBER AS
  v_count NUMBER;
BEGIN
  SELECT COUNT(*) INTO v_count FROM APPOINTMENT
  WHERE Doctor_ID  = p_doctor_id
    AND Appt_Date  = p_date
    AND Time_Slot  = p_time_slot
    AND Status     = 'Scheduled';

  IF v_count = 0 THEN RETURN 1;  -- Available
  ELSE RETURN 0;                  -- Not Available
  END IF;
END IsDoctorAvailable;
/

-- ─────────────────────────────────────────────
-- FUNCTION 4: Get Total Pending Bill Amount
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION GetPendingAmount
RETURN NUMBER AS
  v_total NUMBER := 0;
BEGIN
  SELECT NVL(SUM(B.Total_Amount), 0) INTO v_total
  FROM BILL B
  JOIN PAYMENT P ON B.Bill_ID = P.Bill_ID
  WHERE P.Status = 'Pending';
  RETURN v_total;
EXCEPTION
  WHEN OTHERS THEN RETURN 0;
END GetPendingAmount;
/
