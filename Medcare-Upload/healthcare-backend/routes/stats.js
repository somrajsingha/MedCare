const router = require('express').Router();
const ctrl   = require('../controllers/statsController');
const auth   = require('../middleware/auth');

router.get('/dashboard', auth, ctrl.dashboard);
router.get('/diseases',  auth, ctrl.diseases);
router.get('/doctors',   auth, ctrl.doctors);
router.get('/revenue',   auth, ctrl.revenue);

module.exports = router;
