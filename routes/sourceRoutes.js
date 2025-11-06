const express = require('express');
const router = express.Router();
const { getSources } = require('../controllers/source_controller');

router.get('/', getSources);

module.exports = router;
