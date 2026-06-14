// Global error handler middleware
module.exports = (err, req, res, next) => {
  console.error('❌ Unhandled error:', err.message);
  console.error(err.stack);

  // Oracle-specific errors
  if (err.errorNum) {
    if (err.errorNum === 1) {
      return res.status(409).json({
        success: false,
        message: 'Duplicate value: record already exists.'
      });
    }
    if (err.errorNum === 2291) {
      return res.status(400).json({
        success: false,
        message: 'Referenced record does not exist (foreign key violation).'
      });
    }
    // ORA-20xxx custom errors from PL/SQL
    if (err.errorNum >= 20001 && err.errorNum <= 20099) {
      const match = err.message.match(/ORA-20\d+: (.+?)(\n|$)/);
      const msg = match ? match[1].trim() : err.message;
      return res.status(400).json({ success: false, message: msg });
    }
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
};
