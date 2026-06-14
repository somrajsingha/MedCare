const mysql = require('mysql2/promise');
require('dotenv').config();

let pool;

async function initPool() {
  pool = mysql.createPool({
    host:               process.env.DB_HOST     || 'localhost',
    port:               parseInt(process.env.DB_PORT) || 3306,
    user:               process.env.DB_USER     || 'root',
    password:           process.env.DB_PASSWORD || '',
    database:           process.env.DB_NAME     || 'medcare_hdms',
    waitForConnections: true,
    connectionLimit:    parseInt(process.env.POOL_MAX) || 10,
    queueLimit:         0,
    multipleStatements: false,
    timezone:           '+00:00',
    dateStrings:        true,
  });

  // Test connection
  const conn = await pool.getConnection();
  await conn.ping();
  conn.release();
  console.log('✅ MySQL connection pool created');
}

/**
 * Execute a plain SQL query (SELECT / INSERT / UPDATE / DELETE)
 * Returns { rows: [...], rowsAffected: n }
 */
async function execute(sql, binds = []) {
  const [result] = await pool.execute(sql, binds);
  if (Array.isArray(result)) {
    return { rows: result, rowsAffected: 0 };
  }
  return { rows: [], rowsAffected: result.affectedRows || 0 };
}

/**
 * Call a MySQL stored procedure.
 * binds: object like { name: 'John', age: 30, id: { dir: 'out' } }
 * Returns { outBinds: { key: value } }
 */
async function executeProc(procName, inParams = {}, outParams = []) {
  const conn = await pool.getConnection();
  try {
    // Build CALL statement with IN params as ? placeholders
    const paramPlaceholders = [
      ...Object.keys(inParams).map(() => '?'),
      ...outParams.map(p => `@${p}`)
    ].join(', ');

    const inValues = Object.values(inParams);

    await conn.execute(`CALL ${procName}(${paramPlaceholders})`, inValues);

    // Fetch OUT params
    const outBinds = {};
    if (outParams.length > 0) {
      const selectSql = `SELECT ${outParams.map(p => `@${p} AS \`${p}\``).join(', ')}`;
      const [rows] = await conn.execute(selectSql);
      outParams.forEach(p => { outBinds[p] = rows[0][p]; });
    }
    return { outBinds };
  } finally {
    conn.release();
  }
}

/**
 * Get a raw connection for transactions (caller must release)
 */
async function getConnection() {
  return pool.getConnection();
}

module.exports = { initPool, execute, executeProc, getConnection, pool: () => pool };
