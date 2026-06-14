/**
 * fix_fk_cascade.js — One-time migration
 * Adds ON DELETE CASCADE to TREATMENT, BILL, and PAYMENT foreign keys
 * so that deleting a Patient properly cascades through all child tables.
 *
 * Run: node fix_fk_cascade.js
 */
require('dotenv').config();
const mysql = require('mysql2/promise');

const DB_HOST     = process.env.DB_HOST     || 'localhost';
const DB_PORT     = parseInt(process.env.DB_PORT) || 3306;
const DB_USER     = process.env.DB_USER     || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME     = process.env.DB_NAME     || 'medcare_hdms';

console.log('\n🔧 MedCare HMS — FK Cascade Migration');
console.log('══════════════════════════════════════');
console.log(`📡 Connecting to: ${DB_USER}@${DB_HOST}:${DB_PORT}/${DB_NAME}`);

async function migrate() {
  let conn;
  try {
    conn = await mysql.createConnection({
      host: DB_HOST,
      port: DB_PORT,
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
    });
    console.log('✅ MySQL connected!\n');
  } catch (err) {
    console.error('❌ Connection failed:', err.message);
    console.error('   Code:', err.code);
    process.exit(1);
  }

  // Fix TREATMENT → APPOINTMENT
  try {
    await conn.query(`ALTER TABLE TREATMENT DROP FOREIGN KEY fk_treat_appt`);
    console.log('  ✅ Dropped old fk_treat_appt');
  } catch (e) {
    console.warn('  ⚠️  Could not drop fk_treat_appt (may not exist):', e.message);
  }
  try {
    await conn.query(
      `ALTER TABLE TREATMENT ADD CONSTRAINT fk_treat_appt FOREIGN KEY (App_ID) REFERENCES APPOINTMENT(App_ID) ON DELETE CASCADE`
    );
    console.log('  ✅ TREATMENT.fk_treat_appt — ON DELETE CASCADE added');
  } catch (e) {
    console.error('  ❌ Failed to add fk_treat_appt:', e.message);
  }

  // Fix BILL → TREATMENT
  try {
    await conn.query(`ALTER TABLE BILL DROP FOREIGN KEY fk_bill_treat`);
    console.log('  ✅ Dropped old fk_bill_treat');
  } catch (e) {
    console.warn('  ⚠️  Could not drop fk_bill_treat (may not exist):', e.message);
  }
  try {
    await conn.query(
      `ALTER TABLE BILL ADD CONSTRAINT fk_bill_treat FOREIGN KEY (Treat_ID) REFERENCES TREATMENT(Treat_ID) ON DELETE CASCADE`
    );
    console.log('  ✅ BILL.fk_bill_treat — ON DELETE CASCADE added');
  } catch (e) {
    console.error('  ❌ Failed to add fk_bill_treat:', e.message);
  }

  // Fix PAYMENT → BILL
  try {
    await conn.query(`ALTER TABLE PAYMENT DROP FOREIGN KEY fk_pay_bill`);
    console.log('  ✅ Dropped old fk_pay_bill');
  } catch (e) {
    console.warn('  ⚠️  Could not drop fk_pay_bill (may not exist):', e.message);
  }
  try {
    await conn.query(
      `ALTER TABLE PAYMENT ADD CONSTRAINT fk_pay_bill FOREIGN KEY (Bill_ID) REFERENCES BILL(Bill_ID) ON DELETE CASCADE`
    );
    console.log('  ✅ PAYMENT.fk_pay_bill — ON DELETE CASCADE added');
  } catch (e) {
    console.error('  ❌ Failed to add fk_pay_bill:', e.message);
  }

  await conn.end();
  console.log('\n🎉 Migration complete! Deleting patients will now cascade correctly.\n');
}

migrate().catch(err => {
  console.error('\n❌ Unexpected error:', err.message, '\nCode:', err.code);
  process.exit(1);
});
