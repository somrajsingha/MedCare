-- ============================================================
-- MedCare HDMS - Triggers (triggers.sql)
-- ============================================================

-- ─────────────────────────────────────────────
-- TRIGGER 1: Auto-complete appointment after treatment insert
-- ─────────────────────────────────────────────
CREATE OR REPLACE TRIGGER trg_after_treatment_insert
AFTER INSERT ON TREATMENT
FOR EACH ROW
BEGIN
  UPDATE APPOINTMENT
  SET Status = 'Completed'
  WHERE App_ID = :NEW.App_ID;
END;
/

-- ─────────────────────────────────────────────
-- TRIGGER 2a: Auto-set Patient_ID from sequence on INSERT
-- ─────────────────────────────────────────────
CREATE OR REPLACE TRIGGER trg_patient_bi
BEFORE INSERT ON PATIENT
FOR EACH ROW
WHEN (NEW.Patient_ID IS NULL)
BEGIN
  SELECT PATIENT_SEQ.NEXTVAL INTO :NEW.Patient_ID FROM DUAL;
END;
/

-- ─────────────────────────────────────────────
-- TRIGGER 2b: Auto-set Doctor_ID from sequence on INSERT
-- ─────────────────────────────────────────────
CREATE OR REPLACE TRIGGER trg_doctor_bi
BEFORE INSERT ON DOCTOR
FOR EACH ROW
WHEN (NEW.Doctor_ID IS NULL)
BEGIN
  SELECT DOCTOR_SEQ.NEXTVAL INTO :NEW.Doctor_ID FROM DUAL;
END;
/

-- ─────────────────────────────────────────────
-- TRIGGER 2c: Auto-set App_ID from sequence on INSERT
-- ─────────────────────────────────────────────
CREATE OR REPLACE TRIGGER trg_appointment_bi
BEFORE INSERT ON APPOINTMENT
FOR EACH ROW
WHEN (NEW.App_ID IS NULL)
BEGIN
  SELECT APPOINTMENT_SEQ.NEXTVAL INTO :NEW.App_ID FROM DUAL;
END;
/

-- ─────────────────────────────────────────────
-- TRIGGER 2d: Auto-set Bill_ID from sequence on INSERT
-- ─────────────────────────────────────────────
CREATE OR REPLACE TRIGGER trg_bill_bi
BEFORE INSERT ON BILL
FOR EACH ROW
WHEN (NEW.Bill_ID IS NULL)
BEGIN
  SELECT BILL_SEQ.NEXTVAL INTO :NEW.Bill_ID FROM DUAL;
END;
/

-- ─────────────────────────────────────────────
-- TRIGGER 2e: Auto-set Payment_ID from sequence on INSERT
-- ─────────────────────────────────────────────
CREATE OR REPLACE TRIGGER trg_payment_bi
BEFORE INSERT ON PAYMENT
FOR EACH ROW
WHEN (NEW.Payment_ID IS NULL)
BEGIN
  SELECT PAYMENT_SEQ.NEXTVAL INTO :NEW.Payment_ID FROM DUAL;
END;
/

-- ─────────────────────────────────────────────
-- TRIGGER 3: Audit log on PATIENT changes (INSERT/UPDATE/DELETE)
-- ─────────────────────────────────────────────
CREATE OR REPLACE TRIGGER trg_patient_audit
AFTER INSERT OR UPDATE OR DELETE ON PATIENT
FOR EACH ROW
DECLARE
  v_action VARCHAR2(10);
BEGIN
  IF INSERTING THEN v_action := 'INSERT';
  ELSIF UPDATING THEN v_action := 'UPDATE';
  ELSE v_action := 'DELETE'; END IF;

  INSERT INTO AUDIT_LOG(Audit_ID, Action, Table_Name, Record_ID)
  VALUES (AUDIT_SEQ.NEXTVAL, v_action, 'PATIENT',
    CASE WHEN DELETING THEN :OLD.Patient_ID
         ELSE :NEW.Patient_ID END);
EXCEPTION
  WHEN OTHERS THEN NULL; -- Never let audit failure block main operation
END;
/

-- ─────────────────────────────────────────────
-- TRIGGER 4: Prevent double payment
-- ─────────────────────────────────────────────
CREATE OR REPLACE TRIGGER trg_prevent_double_payment
BEFORE UPDATE ON PAYMENT
FOR EACH ROW
BEGIN
  IF :OLD.Status = 'Paid' AND :NEW.Status = 'Paid' THEN
    RAISE_APPLICATION_ERROR(-20020,
      'Payment already processed for this bill');
  END IF;
END;
/

-- ─────────────────────────────────────────────
-- TRIGGER 5: Validate appointment date (not in the past)
-- ─────────────────────────────────────────────
CREATE OR REPLACE TRIGGER trg_validate_appointment_date
BEFORE INSERT ON APPOINTMENT
FOR EACH ROW
BEGIN
  IF :NEW.Appt_Date < TRUNC(SYSDATE) THEN
    RAISE_APPLICATION_ERROR(-20021,
      'Appointment date cannot be in the past');
  END IF;
END;
/
