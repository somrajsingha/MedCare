-- ============================================================
-- MedCare HDMS - MySQL DDL (init_mysql.sql)
-- Run: mysql -u root -p medcare_hdms < db/init_mysql.sql
-- Or executed automatically by setup.js
-- ============================================================

-- Drop tables in reverse FK order
DROP TABLE IF EXISTS PAYMENT;
DROP TABLE IF EXISTS BILL;
DROP TABLE IF EXISTS TREATMENT;
DROP TABLE IF EXISTS APPOINTMENT;
DROP TABLE IF EXISTS DOCTOR;
DROP TABLE IF EXISTS PATIENT;
DROP TABLE IF EXISTS AUDIT_LOG;
DROP TABLE IF EXISTS ADMIN_USERS;

-- ADMIN_USERS
CREATE TABLE ADMIN_USERS (
  Admin_ID      INT AUTO_INCREMENT PRIMARY KEY,
  Username      VARCHAR(50)  NOT NULL UNIQUE,
  Password_Hash VARCHAR(255) NOT NULL,
  Full_Name     VARCHAR(100),
  Email         VARCHAR(100) UNIQUE,
  Role          VARCHAR(20)  DEFAULT 'admin',
  Last_Login    DATETIME,
  Is_Active     TINYINT(1)   DEFAULT 1,
  Created_At    DATETIME     DEFAULT CURRENT_TIMESTAMP
);

-- AUDIT_LOG
CREATE TABLE AUDIT_LOG (
  Audit_ID   INT AUTO_INCREMENT PRIMARY KEY,
  Admin_ID   INT,
  Action     VARCHAR(100) NOT NULL,
  Table_Name VARCHAR(50),
  Record_ID  INT,
  Old_Value  TEXT,
  New_Value  TEXT,
  IP_Address VARCHAR(50),
  Created_At DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (Admin_ID) REFERENCES ADMIN_USERS(Admin_ID)
);

-- PATIENT
CREATE TABLE PATIENT (
  Patient_ID INT AUTO_INCREMENT PRIMARY KEY,
  Name       VARCHAR(100) NOT NULL,
  Age        INT          CHECK (Age > 0 AND Age < 150),
  Gender     ENUM('Male','Female','Other'),
  Contact    VARCHAR(15)  NOT NULL UNIQUE,
  Address    VARCHAR(500),
  Created_At DATETIME     DEFAULT CURRENT_TIMESTAMP
);

-- DOCTOR
CREATE TABLE DOCTOR (
  Doctor_ID      INT AUTO_INCREMENT PRIMARY KEY,
  Name           VARCHAR(100) NOT NULL,
  Specialization VARCHAR(100),
  Contact        VARCHAR(15)  NOT NULL UNIQUE,
  Created_At     DATETIME     DEFAULT CURRENT_TIMESTAMP
);

-- APPOINTMENT
CREATE TABLE APPOINTMENT (
  App_ID     INT AUTO_INCREMENT PRIMARY KEY,
  Patient_ID INT          NOT NULL,
  Doctor_ID  INT          NOT NULL,
  Appt_Date  DATE         NOT NULL,
  Time_Slot  VARCHAR(20),
  Status     ENUM('Scheduled','Completed','Cancelled') DEFAULT 'Scheduled',
  Created_At DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_appt_patient FOREIGN KEY (Patient_ID)
    REFERENCES PATIENT(Patient_ID) ON DELETE CASCADE,
  CONSTRAINT fk_appt_doctor  FOREIGN KEY (Doctor_ID)
    REFERENCES DOCTOR(Doctor_ID)  ON DELETE CASCADE
);

-- TREATMENT
CREATE TABLE TREATMENT (
  Treat_ID         INT AUTO_INCREMENT PRIMARY KEY,
  App_ID           INT  NOT NULL UNIQUE,
  Diagnosis        TEXT NOT NULL,
  Prescription     TEXT,
  Disease_Type     ENUM('Viral','Bacterial','Chronic','Injury','Mental','Other'),
  Consultation_Fee DECIMAL(10,2),
  Created_At       DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_treat_appt FOREIGN KEY (App_ID)
    REFERENCES APPOINTMENT(App_ID)
);

-- BILL
CREATE TABLE BILL (
  Bill_ID      INT AUTO_INCREMENT PRIMARY KEY,
  Treat_ID     INT          NOT NULL UNIQUE,
  Total_Amount DECIMAL(10,2) NOT NULL,
  Created_At   DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_bill_treat FOREIGN KEY (Treat_ID)
    REFERENCES TREATMENT(Treat_ID)
);

-- PAYMENT
CREATE TABLE PAYMENT (
  Payment_ID   INT AUTO_INCREMENT PRIMARY KEY,
  Bill_ID      INT NOT NULL UNIQUE,
  Payment_Date DATE,
  Mode         ENUM('Cash','Card','UPI','Insurance'),
  Status       ENUM('Paid','Pending','Failed') DEFAULT 'Pending',
  Created_At   DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pay_bill FOREIGN KEY (Bill_ID)
    REFERENCES BILL(Bill_ID)
);
