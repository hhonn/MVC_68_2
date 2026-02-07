// Routes: ประชาชน
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/citizenController');

router.get('/', ctrl.index);
router.post('/', ctrl.create);

module.exports = router;
