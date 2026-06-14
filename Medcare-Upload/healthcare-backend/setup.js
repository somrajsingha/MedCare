/**
 * setup.js — MySQL version
 * Run once: node setup.js
 * 
 * This script:
 *  1. Creates the medcare_hdms database
 *  2. Creates all tables
 *  3. Creates stored procedures, views, triggers
 *  4. Seeds admin user (bcrypt hashed)
 *  5. Seeds sample patients & doctors
 */
require('dotenv').config();
const mysql  = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const DB_HOST     = process.env.DB_HOST     || 'localhost';
const DB_PORT     = parseInt(process.env.DB_PORT) || 3306;
const DB_USER     = process.env.DB_USER     || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME     = process.env.DB_NAME     || 'medcare_hdms';

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123';

async function run(conn, sql, label) {
  try {
    await conn.query(sql);
    if (label) console.log(`  ✅ ${label}`);
  } catch (e) {
    console.error(`  ❌ ${label || 'query'}: ${e.message}`);
    throw e;
  }
}

async function setup() {
  console.log('\n🔧 MedCare HMS — MySQL Setup');
  console.log('══════════════════════════════');
  console.log(`📡 Connecting to MySQL: ${DB_USER}@${DB_HOST}:${DB_PORT}`);

  // Connect WITHOUT database first (to create it)
  let conn = await mysql.createConnection({
    host: DB_HOST, port: DB_PORT,
    user: DB_USER, password: DB_PASSWORD,
    multipleStatements: true,
  });
  console.log('✅ MySQL connected!\n');

  // 1) Create & select database
  await run(conn, `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`, `Database '${DB_NAME}' ready`);
  await conn.query(`USE \`${DB_NAME}\``);

  // 2) Drop tables
  console.log('\n📦 Creating tables...');
  await conn.query('SET FOREIGN_KEY_CHECKS = 0');
  for (const t of ['PAYMENT','BILL','TREATMENT','APPOINTMENT','DOCTOR','PATIENT','AUDIT_LOG','ADMIN_USERS']) {
    await conn.query(`DROP TABLE IF EXISTS ${t}`);
  }
  await conn.query('SET FOREIGN_KEY_CHECKS = 1');

  // 3) Create tables
  await run(conn, `
    CREATE TABLE ADMIN_USERS (
      Admin_ID      INT AUTO_INCREMENT PRIMARY KEY,
      Username      VARCHAR(50)  NOT NULL UNIQUE,
      Password_Hash VARCHAR(255) NOT NULL,
      Full_Name     VARCHAR(100),
      Email         VARCHAR(100) UNIQUE,
      Role          VARCHAR(20)  DEFAULT 'admin',
      Last_Login    DATETIME,
      Is_Active     TINYINT(1)   DEFAULT 1,
      Created_At    DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, 'ADMIN_USERS');

  await run(conn, `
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
    )`, 'AUDIT_LOG');

  await run(conn, `
    CREATE TABLE PATIENT (
      Patient_ID INT AUTO_INCREMENT PRIMARY KEY,
      Name       VARCHAR(100) NOT NULL,
      Age        INT,
      Gender     ENUM('Male','Female','Other'),
      Contact    VARCHAR(15)  NOT NULL UNIQUE,
      Address    VARCHAR(500),
      Created_At DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, 'PATIENT');

  await run(conn, `
    CREATE TABLE DOCTOR (
      Doctor_ID      INT AUTO_INCREMENT PRIMARY KEY,
      Name           VARCHAR(100) NOT NULL,
      Specialization VARCHAR(100),
      Contact        VARCHAR(15)  NOT NULL UNIQUE,
      Created_At     DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, 'DOCTOR');

  await run(conn, `
    CREATE TABLE APPOINTMENT (
      App_ID     INT AUTO_INCREMENT PRIMARY KEY,
      Patient_ID INT NOT NULL,
      Doctor_ID  INT NOT NULL,
      Appt_Date  DATE NOT NULL,
      Time_Slot  VARCHAR(20),
      Status     ENUM('Scheduled','Completed','Cancelled') DEFAULT 'Scheduled',
      Created_At DATETIME DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_appt_patient FOREIGN KEY (Patient_ID) REFERENCES PATIENT(Patient_ID) ON DELETE CASCADE,
      CONSTRAINT fk_appt_doctor  FOREIGN KEY (Doctor_ID)  REFERENCES DOCTOR(Doctor_ID)  ON DELETE CASCADE
    )`, 'APPOINTMENT');

  await run(conn, `
    CREATE TABLE TREATMENT (
      Treat_ID         INT AUTO_INCREMENT PRIMARY KEY,
      App_ID           INT NOT NULL UNIQUE,
      Diagnosis        TEXT NOT NULL,
      Prescription     TEXT,
      Disease_Type     ENUM('Viral','Bacterial','Chronic','Injury','Mental','Other'),
      Consultation_Fee DECIMAL(10,2),
      Created_At       DATETIME DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_treat_appt FOREIGN KEY (App_ID) REFERENCES APPOINTMENT(App_ID) ON DELETE CASCADE
    )`, 'TREATMENT');

  await run(conn, `
    CREATE TABLE BILL (
      Bill_ID      INT AUTO_INCREMENT PRIMARY KEY,
      Treat_ID     INT NOT NULL UNIQUE,
      Total_Amount DECIMAL(10,2) NOT NULL,
      Created_At   DATETIME DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_bill_treat FOREIGN KEY (Treat_ID) REFERENCES TREATMENT(Treat_ID) ON DELETE CASCADE
    )`, 'BILL');

  await run(conn, `
    CREATE TABLE PAYMENT (
      Payment_ID   INT AUTO_INCREMENT PRIMARY KEY,
      Bill_ID      INT NOT NULL UNIQUE,
      Payment_Date DATE,
      Mode         ENUM('Cash','Card','UPI','Insurance'),
      Status       ENUM('Paid','Pending','Failed') DEFAULT 'Pending',
      Created_At   DATETIME DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_pay_bill FOREIGN KEY (Bill_ID) REFERENCES BILL(Bill_ID) ON DELETE CASCADE
    )`, 'PAYMENT');

  // 4) Views
  console.log('\n👁  Creating views...');
  await run(conn, `
    CREATE OR REPLACE VIEW PatientAppointmentView AS
    SELECT A.App_ID, P.Patient_ID, P.Name AS Patient_Name, P.Contact AS Patient_Contact,
           D.Doctor_ID, D.Name AS Doctor_Name, D.Specialization,
           A.Appt_Date, A.Time_Slot, A.Status, A.Created_At
    FROM APPOINTMENT A
    JOIN PATIENT P ON A.Patient_ID = P.Patient_ID
    JOIN DOCTOR  D ON A.Doctor_ID  = D.Doctor_ID`, 'PatientAppointmentView');

  await run(conn, `
    CREATE OR REPLACE VIEW BillingReportView AS
    SELECT B.Bill_ID, P.Name AS Patient_Name, D.Name AS Doctor_Name,
           T.Disease_Type, T.Diagnosis, B.Total_Amount,
           PAY.Mode, PAY.Status AS Payment_Status, PAY.Payment_Date, B.Created_At
    FROM BILL B
    JOIN TREATMENT   T   ON B.Treat_ID   = T.Treat_ID
    JOIN APPOINTMENT A   ON T.App_ID     = A.App_ID
    JOIN PATIENT     P   ON A.Patient_ID = P.Patient_ID
    JOIN DOCTOR      D   ON A.Doctor_ID  = D.Doctor_ID
    LEFT JOIN PAYMENT PAY ON B.Bill_ID   = PAY.Bill_ID`, 'BillingReportView');

  // 5) Triggers
  console.log('\n⚡ Creating triggers...');
  await conn.query('DROP TRIGGER IF EXISTS trg_after_treatment_insert');
  await run(conn, `
    CREATE TRIGGER trg_after_treatment_insert
    AFTER INSERT ON TREATMENT
    FOR EACH ROW
    BEGIN
      UPDATE APPOINTMENT SET Status = 'Completed' WHERE App_ID = NEW.App_ID;
    END`, 'trg_after_treatment_insert');

  await conn.query('DROP TRIGGER IF EXISTS trg_patient_audit_insert');
  await run(conn, `
    CREATE TRIGGER trg_patient_audit_insert
    AFTER INSERT ON PATIENT FOR EACH ROW
    BEGIN
      INSERT INTO AUDIT_LOG(Action, Table_Name, Record_ID)
      VALUES ('INSERT', 'PATIENT', NEW.Patient_ID);
    END`, 'trg_patient_audit_insert');

  await conn.query('DROP TRIGGER IF EXISTS trg_patient_audit_update');
  await run(conn, `
    CREATE TRIGGER trg_patient_audit_update
    AFTER UPDATE ON PATIENT FOR EACH ROW
    BEGIN
      INSERT INTO AUDIT_LOG(Action, Table_Name, Record_ID)
      VALUES ('UPDATE', 'PATIENT', NEW.Patient_ID);
    END`, 'trg_patient_audit_update');

  await conn.query('DROP TRIGGER IF EXISTS trg_patient_audit_delete');
  await run(conn, `
    CREATE TRIGGER trg_patient_audit_delete
    AFTER DELETE ON PATIENT FOR EACH ROW
    BEGIN
      INSERT INTO AUDIT_LOG(Action, Table_Name, Record_ID)
      VALUES ('DELETE', 'PATIENT', OLD.Patient_ID);
    END`, 'trg_patient_audit_delete');

  // 6) Stored Procedures
  console.log('\n⚙️  Creating stored procedures...');

  await conn.query('DROP PROCEDURE IF EXISTS RegisterPatient');
  await run(conn, `
    CREATE PROCEDURE RegisterPatient(
      IN p_name VARCHAR(100), IN p_age INT, IN p_gender VARCHAR(10),
      IN p_contact VARCHAR(15), IN p_address VARCHAR(500),
      OUT p_id INT
    )
    BEGIN
      DECLARE EXIT HANDLER FOR SQLEXCEPTION
      BEGIN
        ROLLBACK;
        RESIGNAL;
      END;
      START TRANSACTION;
      INSERT INTO PATIENT(Name, Age, Gender, Contact, Address)
      VALUES (p_name, p_age, p_gender, p_contact, p_address);
      SET p_id = LAST_INSERT_ID();
      COMMIT;
    END`, 'RegisterPatient');

  await conn.query('DROP PROCEDURE IF EXISTS AddDoctor');
  await run(conn, `
    CREATE PROCEDURE AddDoctor(
      IN p_name VARCHAR(100), IN p_spec VARCHAR(100),
      IN p_contact VARCHAR(15), OUT p_id INT
    )
    BEGIN
      DECLARE EXIT HANDLER FOR SQLEXCEPTION
      BEGIN
        ROLLBACK;
        RESIGNAL;
      END;
      START TRANSACTION;
      INSERT INTO DOCTOR(Name, Specialization, Contact)
      VALUES (p_name, p_spec, p_contact);
      SET p_id = LAST_INSERT_ID();
      COMMIT;
    END`, 'AddDoctor');

  await conn.query('DROP PROCEDURE IF EXISTS BookAppointment');
  await run(conn, `
    CREATE PROCEDURE BookAppointment(
      IN p_patient_id INT, IN p_doctor_id INT,
      IN p_date DATE, IN p_time VARCHAR(20),
      OUT p_app_id INT
    )
    BEGIN
      DECLARE v_count INT;
      DECLARE EXIT HANDLER FOR SQLEXCEPTION
      BEGIN ROLLBACK; RESIGNAL; END;

      SELECT COUNT(*) INTO v_count FROM APPOINTMENT
      WHERE Doctor_ID = p_doctor_id AND Appt_Date = p_date
        AND Time_Slot = p_time AND Status = 'Scheduled';

      IF v_count > 0 THEN
        SIGNAL SQLSTATE '45000'
          SET MESSAGE_TEXT = 'Doctor already has an appointment at this time slot';
      END IF;

      START TRANSACTION;
      INSERT INTO APPOINTMENT(Patient_ID, Doctor_ID, Appt_Date, Time_Slot)
      VALUES (p_patient_id, p_doctor_id, p_date, p_time);
      SET p_app_id = LAST_INSERT_ID();
      COMMIT;
    END`, 'BookAppointment');

  await conn.query('DROP PROCEDURE IF EXISTS RecordTreatment');
  await run(conn, `
    CREATE PROCEDURE RecordTreatment(
      IN p_app_id INT, IN p_diagnosis TEXT, IN p_presc TEXT,
      IN p_disease VARCHAR(20), IN p_fee DECIMAL(10,2),
      OUT p_treat_id INT, OUT p_bill_id INT
    )
    BEGIN
      DECLARE v_status VARCHAR(20);
      DECLARE EXIT HANDLER FOR SQLEXCEPTION
      BEGIN ROLLBACK; RESIGNAL; END;

      SELECT Status INTO v_status FROM APPOINTMENT WHERE App_ID = p_app_id;

      IF v_status IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Appointment not found';
      END IF;

      IF v_status != 'Scheduled' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Appointment is not in Scheduled status';
      END IF;

      START TRANSACTION;
      INSERT INTO TREATMENT(App_ID, Diagnosis, Prescription, Disease_Type, Consultation_Fee)
      VALUES (p_app_id, p_diagnosis, p_presc, p_disease, p_fee);
      SET p_treat_id = LAST_INSERT_ID();

      INSERT INTO BILL(Treat_ID, Total_Amount) VALUES (p_treat_id, p_fee);
      SET p_bill_id = LAST_INSERT_ID();

      INSERT INTO PAYMENT(Bill_ID, Status) VALUES (p_bill_id, 'Pending');
      COMMIT;
    END`, 'RecordTreatment');

  await conn.query('DROP PROCEDURE IF EXISTS ProcessPayment');
  await run(conn, `
    CREATE PROCEDURE ProcessPayment(
      IN p_bill_id INT, IN p_mode VARCHAR(20), IN p_date DATE
    )
    BEGIN
      DECLARE v_status VARCHAR(10);
      DECLARE EXIT HANDLER FOR SQLEXCEPTION
      BEGIN ROLLBACK; RESIGNAL; END;

      SELECT Status INTO v_status FROM PAYMENT WHERE Bill_ID = p_bill_id;

      IF v_status IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Bill not found';
      END IF;

      IF v_status = 'Paid' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Bill already paid';
      END IF;

      START TRANSACTION;
      UPDATE PAYMENT SET Status='Paid', Mode=p_mode, Payment_Date=p_date
      WHERE Bill_ID = p_bill_id;
      COMMIT;
    END`, 'ProcessPayment');

  await conn.query('DROP PROCEDURE IF EXISTS CancelAppointment');
  await run(conn, `
    CREATE PROCEDURE CancelAppointment(IN p_app_id INT)
    BEGIN
      DECLARE v_status VARCHAR(20);
      DECLARE EXIT HANDLER FOR SQLEXCEPTION
      BEGIN ROLLBACK; RESIGNAL; END;

      SELECT Status INTO v_status FROM APPOINTMENT WHERE App_ID = p_app_id;

      IF v_status IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Appointment not found';
      END IF;

      IF v_status != 'Scheduled' THEN
        SIGNAL SQLSTATE '45000'
          SET MESSAGE_TEXT = 'Only Scheduled appointments can be cancelled';
      END IF;

      START TRANSACTION;
      UPDATE APPOINTMENT SET Status = 'Cancelled' WHERE App_ID = p_app_id;
      COMMIT;
    END`, 'CancelAppointment');

  // 7) Seed Admin
  console.log('\n👤 Seeding admin user...');
  const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const [existing] = await conn.query(
    'SELECT Admin_ID FROM ADMIN_USERS WHERE Username = ?', [ADMIN_USERNAME]
  );
  if (existing.length > 0) {
    await conn.query(
      'UPDATE ADMIN_USERS SET Password_Hash=?, Is_Active=1 WHERE Username=?',
      [hash, ADMIN_USERNAME]
    );
    console.log(`  ✅ Admin "${ADMIN_USERNAME}" password updated`);
  } else {
    await conn.query(
      `INSERT INTO ADMIN_USERS(Username, Password_Hash, Full_Name, Email, Role)
       VALUES (?, ?, 'System Administrator', 'admin@medcare.com', 'admin')`,
      [ADMIN_USERNAME, hash]
    );
    console.log(`  ✅ Admin "${ADMIN_USERNAME}" created`);
  }

  // 8) Seed Patients
  const [[{ cnt: patCnt }]] = await conn.query('SELECT COUNT(*) AS cnt FROM PATIENT');
  if (patCnt == 0) {
    console.log('\n🌱 Seeding patients...');
    const pts = [
      ['Rahul Sharma',  28,'Male',   '9876543210','Delhi'],
      ['Priya Singh',   34,'Female', '9876543211','Mumbai'],
      ['Amit Kumar',    45,'Male',   '9876543212','Bangalore'],
      ['Sunita Devi',   52,'Female', '9876543213','Chennai'],
      ['Raj Patel',     31,'Male',   '9876543214','Ahmedabad'],
      ['Ananya Gupta',  27,'Female', '9876543215','Pune'],
      ['Vikram Nair',   39,'Male',   '9876543216','Kochi'],
      ['Deepika Roy',   23,'Female', '9876543217','Hyderabad'],
    ];
    for (const [n,a,g,c,addr] of pts) {
      await conn.query(
        'INSERT INTO PATIENT(Name,Age,Gender,Contact,Address) VALUES(?,?,?,?,?)',
        [n,a,g,c,addr]
      );
    }
    console.log(`  ✅ ${pts.length} patients seeded`);
  } else {
    console.log(`  ℹ️  Patients already exist (${patCnt}) — skipping`);
  }

  // 9) Seed Doctors
  const [[{ cnt: docCnt }]] = await conn.query('SELECT COUNT(*) AS cnt FROM DOCTOR');
  if (docCnt == 0) {
    console.log('\n🌱 Seeding doctors...');
    const docs = [
      ['Dr. Anil Kapoor',  'Cardiology',   '9111111111'],
      ['Dr. Meena Iyer',   'Neurology',    '9111111112'],
      ['Dr. Ravi Sharma',  'Orthopedics',  '9111111113'],
      ['Dr. Kavita Joshi', 'Pediatrics',   '9111111114'],
      ['Dr. Sunil Mehta',  'General',      '9111111115'],
      ['Dr. Priya Nair',   'Dermatology',  '9111111116'],
      ['Dr. Rohan Das',    'Oncology',     '9111111117'],
    ];
    for (const [n,s,c] of docs) {
      await conn.query(
        'INSERT INTO DOCTOR(Name,Specialization,Contact) VALUES(?,?,?)',
        [n,s,c]
      );
    }
    console.log(`  ✅ ${docs.length} doctors seeded`);
  } else {
    console.log(`  ℹ️  Doctors already exist (${docCnt}) — skipping`);
  }

  await conn.end();

  console.log('\n══════════════════════════════');
  console.log('🎉 Setup complete!\n');
  console.log(`   Login: ${ADMIN_USERNAME} / ${ADMIN_PASSWORD}`);
  console.log(`   Backend  : http://localhost:3000`);
  console.log(`   Frontend : http://localhost:5173\n`);
}

setup().catch(err => {
  console.error('\n❌ Setup failed:', err.message);
  if (err.message.includes('ECONNREFUSED') || err.code === 'ECONNREFUSED') {
    console.error('\n   ➜ MySQL is not running or wrong password in .env');
    console.error('     Check DB_HOST, DB_PORT, DB_USER, DB_PASSWORD in .env');
  }
  if (err.code === 'ER_ACCESS_DENIED_ERROR') {
    console.error('\n   ➜ Wrong MySQL username/password in .env');
    console.error('     Update DB_USER and DB_PASSWORD');
  }
  process.exit(1);
});
