require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const bodyParser = require('body-parser');
const { initPool } = require('./db/connection');

const app = express();

// ─── CORS ────────────────────────────────────────────────────
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3001', 'http://localhost:3000', 'http://127.0.0.1:5173'],
  credentials: true
}));

// ─── Body parsing ────────────────────────────────────────────
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// ─── Routes ──────────────────────────────────────────────────
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/patients',     require('./routes/patients'));
app.use('/api/doctors',      require('./routes/doctors'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/treatments',   require('./routes/treatments'));
app.use('/api/bills',        require('./routes/bills'));
app.use('/api/payments',     require('./routes/payments'));
app.use('/api/stats',        require('./routes/stats'));

// ─── Health check ────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'MedCare HMS API',
    db: `MySQL (${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME})`,
    time: new Date().toISOString()
  });
});

// ─── 404 handler ─────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found` });
});

// ─── Global error handler ────────────────────────────────────
app.use(require('./middleware/errorHandler'));

// ─── Start server ────────────────────────────────────────────
const PORT = process.env.PORT || 3000;

initPool()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`\n🚀 MedCare HMS backend running on http://localhost:${PORT}`);
      console.log(`📦 Database : MySQL  ${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`);
      console.log(`🔐 Auth     : JWT (expires in ${process.env.JWT_EXPIRES_IN})`);
      console.log(`✅ Health   : http://localhost:${PORT}/health\n`);
      console.log(`   If first run, seed data: node setup.js\n`);
    });
  })
  .catch(err => {
    console.error('❌ Failed to start server:', err.message);
    if (err.code === 'ER_ACCESS_DENIED_ERROR')
      console.error('   → Wrong MySQL credentials. Update DB_PASSWORD in .env');
    if (err.code === 'ER_BAD_DB_ERROR')
      console.error('   → Database not found. Run: node setup.js');
    if (err.message.includes('ECONNREFUSED'))
      console.error('   → MySQL not running. Start MySQL service first.');
    process.exit(1);
  });
