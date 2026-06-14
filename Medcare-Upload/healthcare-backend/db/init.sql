-- ============================================================
-- MedCare HDMS - Oracle DDL (init.sql)
-- Run: sqlplus system/password@localhost/XEPDB1 @db/init.sql
-- ============================================================

-- Drop existing tables (reverse FK order)
BEGIN
  FOR t IN (SELECT table_name FROM user_tables WHERE table_name IN
    ('PAYMENT','BILL','TREATMENT','APPOINTMENT','DOCTOR',
     'PATIENT','ADMIN_USERS','AUDIT_LOG')) LOOP
    EXECUTE IMMEDIATE 'DROP TABLE ' || t.table_name || ' CASCADE CONSTRAINTS';
  END LOOP;
END;
/

-- Drop sequences
BEGIN
  FOR s IN (SELECT sequence_name FROM user_sequences WHERE sequence_name IN
    ('PATIENT_SEQ','DOCTOR_SEQ','APPOINTMENT_SEQ','TREATMENT_SEQ',
     'BILL_SEQ','PAYMENT_SEQ','AUDIT_SEQ','ADMIN_SEQ')) LOOP
    EXECUTE IMMEDIATE 'DROP SEQUENCE ' || s.sequence_name;
  END LOOP;
END;
/

-- Sequences (Oracle equivalent of AUTO_INCREMENT)
CREATE SEQUENCE ADMIN_SEQ       START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE PATIENT_SEQ     START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE DOCTOR_SEQ      START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE APPOINTMENT_SEQ START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE TREATMENT_SEQ   START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE BILL_SEQ        START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE PAYMENT_SEQ     START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE AUDIT_SEQ       START WITH 1 INCREMENT BY 1 NOCACHE;

-- ADMIN_USERS table
CREATE TABLE ADMIN_USERS (
  Admin_ID      NUMBER PRIMARY KEY,
  Username      VARCHAR2(50)  NOT NULL UNIQUE,
  Password_Hash VARCHAR2(255) NOT NULL,
  Full_Name     VARCHAR2(100),
  Email         VARCHAR2(100) UNIQUE,
  Role          VARCHAR2(20)  DEFAULT 'admin',
  Last_Login    TIMESTAMP,
  Is_Active     NUMBER(1)     DEFAULT 1,
  Created_At    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

-- AUDIT_LOG table (for tracking all actions)
CREATE TABLE AUDIT_LOG (
  Audit_ID   NUMBER PRIMARY KEY,
  Admin_ID   NUMBER,
  Action     VARCHAR2(100) NOT NULL,
  Table_Name VARCHAR2(50),
  Record_ID  NUMBER,
  Old_Value  CLOB,
  New_Value  CLOB,
  IP_Address VARCHAR2(50),
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (Admin_ID) REFERENCES ADMIN_USERS(Admin_ID)
);

-- PATIENT table
CREATE TABLE PATIENT (
  Patient_ID NUMBER PRIMARY KEY,
  Name       VARCHAR2(100) NOT NULL,
  Age        NUMBER CHECK (Age > 0 AND Age < 150),
  Gender     VARCHAR2(10)  CHECK (Gender IN ('Male','Female','Other')),
  Contact    VARCHAR2(15)  UNIQUE NOT NULL,
  Address    VARCHAR2(500),
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- DOCTOR table
CREATE TABLE DOCTOR (
  Doctor_ID      NUMBER PRIMARY KEY,
  Name           VARCHAR2(100) NOT NULL,
  Specialization VARCHAR2(100),
  Contact        VARCHAR2(15) UNIQUE NOT NULL,
  Created_At     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- APPOINTMENT table
CREATE TABLE APPOINTMENT (
  App_ID     NUMBER PRIMARY KEY,
  Patient_ID NUMBER NOT NULL,
  Doctor_ID  NUMBER NOT NULL,
  Appt_Date  DATE   NOT NULL,
  Time_Slot  VARCHAR2(20),
  Status     VARCHAR2(20) DEFAULT 'Scheduled'
             CHECK (Status IN ('Scheduled','Completed','Cancelled')),
  Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_appt_patient FOREIGN KEY (Patient_ID)
    REFERENCES PATIENT(Patient_ID) ON DELETE CASCADE,
  CONSTRAINT fk_appt_doctor  FOREIGN KEY (Doctor_ID)
    REFERENCES DOCTOR(Doctor_ID)  ON DELETE CASCADE
);

-- TREATMENT table
CREATE TABLE TREATMENT (
  Treat_ID         NUMBER PRIMARY KEY,
  App_ID           NUMBER UNIQUE NOT NULL,
  Diagnosis        CLOB  NOT NULL,
  Prescription     CLOB,
  Disease_Type     VARCHAR2(20) CHECK (Disease_Type IN
                   ('Viral','Bacterial','Chronic','Injury','Mental','Other')),
  Consultation_Fee NUMBER(10,2),
  Created_At       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_treat_appt FOREIGN KEY (App_ID)
    REFERENCES APPOINTMENT(App_ID)
);

-- BILL table
CREATE TABLE BILL (
  Bill_ID      NUMBER PRIMARY KEY,
  Treat_ID     NUMBER UNIQUE NOT NULL,
  Total_Amount NUMBER(10,2)  NOT NULL,
  Created_At   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_bill_treat FOREIGN KEY (Treat_ID)
    REFERENCES TREATMENT(Treat_ID)
);

-- PAYMENT table
CREATE TABLE PAYMENT (
  Payment_ID   NUMBER PRIMARY KEY,
  Bill_ID      NUMBER UNIQUE NOT NULL,
  Payment_Date DATE,
  Mode         VARCHAR2(20) CHECK (Mode IN ('Cash','Card','UPI','Insurance')),
  Status       VARCHAR2(10) DEFAULT 'Pending'
               CHECK (Status IN ('Paid','Pending','Failed')),
  Created_At   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pay_bill FOREIGN KEY (Bill_ID)
    REFERENCES BILL(Bill_ID)
);
