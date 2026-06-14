-- ============================================================
-- MedCare HDMS - Stored Procedures (procedures.sql)
-- ============================================================

-- ─────────────────────────────────────────────
-- PROCEDURE 1: Register Patient
-- ─────────────────────────────────────────────
CREATE OR REPLACE PROCEDURE RegisterPatient(
  p_name    IN VARCHAR2,
  p_age     IN NUMBER,
  p_gender  IN VARCHAR2,
  p_contact IN VARCHAR2,
  p_address IN VARCHAR2,
  p_id      OUT NUMBER
) AS
BEGIN
  SELECT PATIENT_SEQ.NEXTVAL INTO p_id FROM DUAL;

  INSERT INTO PATIENT(Patient_ID, Name, Age, Gender, Contact, Address)
  VALUES (p_id, p_name, p_age, p_gender, p_contact, p_address);

  COMMIT;

EXCEPTION
  WHEN DUP_VAL_ON_INDEX THEN
    ROLLBACK;
    RAISE_APPLICATION_ERROR(-20001,
      'Contact number already registered');
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE_APPLICATION_ERROR(-20002,
      'Error registering patient: ' || SQLERRM);
END RegisterPatient;
/

-- ─────────────────────────────────────────────
-- PROCEDURE 2: Book Appointment
-- ─────────────────────────────────────────────
CREATE OR REPLACE PROCEDURE BookAppointment(
  p_patient_id IN NUMBER,
  p_doctor_id  IN NUMBER,
  p_date       IN DATE,
  p_time       IN VARCHAR2,
  p_app_id     OUT NUMBER
) AS
  v_count NUMBER;
BEGIN
  -- Check if doctor already has appointment at same date+time
  SELECT COUNT(*) INTO v_count FROM APPOINTMENT
  WHERE Doctor_ID = p_doctor_id
    AND Appt_Date = p_date
    AND Time_Slot = p_time
    AND Status    = 'Scheduled';

  IF v_count > 0 THEN
    RAISE_APPLICATION_ERROR(-20003,
      'Doctor already has an appointment at this time slot');
  END IF;

  SELECT APPOINTMENT_SEQ.NEXTVAL INTO p_app_id FROM DUAL;

  INSERT INTO APPOINTMENT(App_ID, Patient_ID, Doctor_ID, Appt_Date, Time_Slot)
  VALUES (p_app_id, p_patient_id, p_doctor_id, p_date, p_time);

  COMMIT;

EXCEPTION
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE_APPLICATION_ERROR(-20004,
      'Error booking appointment: ' || SQLERRM);
END BookAppointment;
/

-- ─────────────────────────────────────────────
-- PROCEDURE 3: Record Treatment + Generate Bill
-- ─────────────────────────────────────────────
CREATE OR REPLACE PROCEDURE RecordTreatment(
  p_app_id     IN  NUMBER,
  p_diagnosis  IN  VARCHAR2,
  p_presc      IN  VARCHAR2,
  p_disease    IN  VARCHAR2,
  p_fee        IN  NUMBER,
  p_treat_id   OUT NUMBER,
  p_bill_id    OUT NUMBER
) AS
  v_status VARCHAR2(20);
BEGIN
  -- Validate appointment exists and is Scheduled
  SELECT Status INTO v_status FROM APPOINTMENT
  WHERE App_ID = p_app_id;

  IF v_status != 'Scheduled' THEN
    RAISE_APPLICATION_ERROR(-20005,
      'Appointment is not in Scheduled status');
  END IF;

  -- Insert Treatment
  SELECT TREATMENT_SEQ.NEXTVAL INTO p_treat_id FROM DUAL;
  INSERT INTO TREATMENT(Treat_ID, App_ID, Diagnosis, Prescription,
                        Disease_Type, Consultation_Fee)
  VALUES (p_treat_id, p_app_id, p_diagnosis, p_presc, p_disease, p_fee);

  -- Trigger will auto-update Appointment to Completed

  -- Generate Bill
  SELECT BILL_SEQ.NEXTVAL INTO p_bill_id FROM DUAL;
  INSERT INTO BILL(Bill_ID, Treat_ID, Total_Amount)
  VALUES (p_bill_id, p_treat_id, p_fee);

  -- Create Pending Payment record
  INSERT INTO PAYMENT(Payment_ID, Bill_ID, Status)
  VALUES (PAYMENT_SEQ.NEXTVAL, p_bill_id, 'Pending');

  COMMIT;

EXCEPTION
  WHEN NO_DATA_FOUND THEN
    ROLLBACK;
    RAISE_APPLICATION_ERROR(-20006, 'Appointment not found');
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE_APPLICATION_ERROR(-20007,
      'Error recording treatment: ' || SQLERRM);
END RecordTreatment;
/

-- ─────────────────────────────────────────────
-- PROCEDURE 4: Process Payment
-- ─────────────────────────────────────────────
CREATE OR REPLACE PROCEDURE ProcessPayment(
  p_bill_id IN NUMBER,
  p_mode    IN VARCHAR2,
  p_date    IN DATE
) AS
  v_status VARCHAR2(10);
BEGIN
  SELECT Status INTO v_status FROM PAYMENT
  WHERE Bill_ID = p_bill_id;

  IF v_status = 'Paid' THEN
    RAISE_APPLICATION_ERROR(-20008, 'Bill already paid');
  END IF;

  UPDATE PAYMENT
  SET Status = 'Paid', Mode = p_mode, Payment_Date = p_date
  WHERE Bill_ID = p_bill_id;

  COMMIT;

EXCEPTION
  WHEN NO_DATA_FOUND THEN
    ROLLBACK;
    RAISE_APPLICATION_ERROR(-20009, 'Bill not found');
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE_APPLICATION_ERROR(-20010,
      'Error processing payment: ' || SQLERRM);
END ProcessPayment;
/

-- ─────────────────────────────────────────────
-- PROCEDURE 5: Cancel Appointment
-- ─────────────────────────────────────────────
CREATE OR REPLACE PROCEDURE CancelAppointment(
  p_app_id IN NUMBER
) AS
  v_status VARCHAR2(20);
BEGIN
  SELECT Status INTO v_status FROM APPOINTMENT
  WHERE App_ID = p_app_id;

  IF v_status != 'Scheduled' THEN
    RAISE_APPLICATION_ERROR(-20011,
      'Only Scheduled appointments can be cancelled');
  END IF;

  UPDATE APPOINTMENT SET Status = 'Cancelled'
  WHERE App_ID = p_app_id;

  COMMIT;

EXCEPTION
  WHEN NO_DATA_FOUND THEN
    ROLLBACK;
    RAISE_APPLICATION_ERROR(-20012, 'Appointment not found');
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE_APPLICATION_ERROR(-20013, SQLERRM);
END CancelAppointment;
/

-- ─────────────────────────────────────────────
-- PROCEDURE 6: Add Doctor
-- ─────────────────────────────────────────────
CREATE OR REPLACE PROCEDURE AddDoctor(
  p_name    IN VARCHAR2,
  p_spec    IN VARCHAR2,
  p_contact IN VARCHAR2,
  p_id      OUT NUMBER
) AS
BEGIN
  SELECT DOCTOR_SEQ.NEXTVAL INTO p_id FROM DUAL;

  INSERT INTO DOCTOR(Doctor_ID, Name, Specialization, Contact)
  VALUES (p_id, p_name, p_spec, p_contact);

  COMMIT;

EXCEPTION
  WHEN DUP_VAL_ON_INDEX THEN
    ROLLBACK;
    RAISE_APPLICATION_ERROR(-20014,
      'Contact number already registered for another doctor');
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE_APPLICATION_ERROR(-20015,
      'Error adding doctor: ' || SQLERRM);
END AddDoctor;
/
