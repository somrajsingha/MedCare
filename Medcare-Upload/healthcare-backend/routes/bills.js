const router = require('express').Router();
const ctrl   = require('../controllers/billController');
const auth   = require('../middleware/auth');

router.get('/',                    auth, ctrl.getAll);
router.get('/pending',             auth, ctrl.getPending);
router.get('/paid',                auth, ctrl.getPaid);
router.get('/patient/:patientId',  auth, ctrl.getByPatient);

module.exports = router;
