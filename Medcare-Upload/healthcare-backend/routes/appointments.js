const router = require('express').Router();
const ctrl   = require('../controllers/appointmentController');
const auth   = require('../middleware/auth');

router.get('/',                       auth, ctrl.getAll);
router.get('/patient/:patientId',     auth, ctrl.getByPatient);
router.get('/:id',                    auth, ctrl.getById);
router.post('/',                      auth, ctrl.create);
router.patch('/:id/cancel',           auth, ctrl.cancel);

module.exports = router;
