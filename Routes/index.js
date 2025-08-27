const express = require('express');

const calculationRoutes = require('./calculation-routes');

const router = express.Router();

router.use('/funds', calculationRoutes);

module.exports = router;
