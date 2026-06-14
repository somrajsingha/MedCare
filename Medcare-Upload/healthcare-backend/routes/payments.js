const router = require('express').Router();
const ctrl   = require('../controllers/paymentController');
const auth   = require('../middleware/auth');

router.get('/',    auth, ctrl.getAll);
router.post('/',   auth, ctrl.process);

module.exports = router;
