const router = require('express').Router();
const ctrl   = require('../controllers/authController');
const auth   = require('../middleware/auth');

router.post('/login',           ctrl.login);
router.post('/patient-login',   ctrl.patientLogin);
router.post('/logout',   auth,  ctrl.logout);
router.get('/me',        auth,  ctrl.me);
router.post('/change-password', auth, ctrl.changePassword);

module.exports = router;
