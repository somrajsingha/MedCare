-- ============================================================
-- MedCare HDMS - Seed Data (seed.sql)
-- Run AFTER init.sql, procedures.sql, triggers.sql
-- ============================================================

-- NOTE: Generate a real bcrypt hash first:
-- node -e "const b=require('bcryptjs'); b.hash('Admin@123',10).then(console.log)"
-- Then replace the hash below.

INSERT INTO ADMIN_USERS(Admin_ID, Username, Password_Hash,
                        Full_Name, Email, Role)
VALUES (ADMIN_SEQ.NEXTVAL, 'admin',
  '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWq',
  'System Administrator', 'admin@medcare.com', 'admin');

-- Patients
INSERT INTO PATIENT(Name,Age,Gender,Contact,Address) VALUES
  ('Rahul Sharma',28,'Male','9876543210','Delhi');
INSERT INTO PATIENT(Name,Age,Gender,Contact,Address) VALUES
  ('Priya Singh',34,'Female','9876543211','Mumbai');
INSERT INTO PATIENT(Name,Age,Gender,Contact,Address) VALUES
  ('Amit Kumar',45,'Male','9876543212','Bangalore');
INSERT INTO PATIENT(Name,Age,Gender,Contact,Address) VALUES
  ('Sunita Devi',52,'Female','9876543213','Chennai');
INSERT INTO PATIENT(Name,Age,Gender,Contact,Address) VALUES
  ('Raj Patel',31,'Male','9876543214','Ahmedabad');
INSERT INTO PATIENT(Name,Age,Gender,Contact,Address) VALUES
  ('Ananya Gupta',27,'Female','9876543215','Pune');
INSERT INTO PATIENT(Name,Age,Gender,Contact,Address) VALUES
  ('Vikram Singh',39,'Male','9876543216','Jaipur');

-- Doctors
INSERT INTO DOCTOR(Name,Specialization,Contact) VALUES
  ('Dr. Anil Kapoor','Cardiology','9111111111');
INSERT INTO DOCTOR(Name,Specialization,Contact) VALUES
  ('Dr. Meena Iyer','Neurology','9111111112');
INSERT INTO DOCTOR(Name,Specialization,Contact) VALUES
  ('Dr. Ravi Sharma','Orthopedics','9111111113');
INSERT INTO DOCTOR(Name,Specialization,Contact) VALUES
  ('Dr. Kavita Joshi','Pediatrics','9111111114');
INSERT INTO DOCTOR(Name,Specialization,Contact) VALUES
  ('Dr. Sunil Mehta','General','9111111115');

COMMIT;
