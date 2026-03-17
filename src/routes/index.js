const express = require('express');
const vpnRoutes = require('./vpnRoutes');

const router = express.Router();

router.use('/vpn', vpnRoutes);

module.exports = router;
