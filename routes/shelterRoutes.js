// Routes: ศูนย์พักพิง
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/shelterController');

router.get('/', ctrl.index);
router.post('/assign', ctrl.assign);
router.post('/auto-assign', ctrl.autoAssign);
router.post('/reset', ctrl.reset);
router.post('/unassign/:citizenId', ctrl.unassign);

module.exports = router;
