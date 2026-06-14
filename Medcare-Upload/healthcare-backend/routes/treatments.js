const router = require('express').Router();
const ctrl   = require('../controllers/treatmentController');
const auth   = require('../middleware/auth');

router.get('/',                        auth, ctrl.getAll);
router.get('/patient/:patientId',      auth, ctrl.getByPatient);
router.get('/appointment/:appId',      auth, ctrl.getByAppId);
router.post('/',                       auth, ctrl.create);

module.exports = router;
