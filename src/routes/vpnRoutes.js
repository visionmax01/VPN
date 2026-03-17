const express = require('express');
const vpnController = require('../controllers/vpnController');

const router = express.Router();

router.get('/servers', vpnController.getServers);
router.post('/connect', vpnController.connect);
router.get('/status', vpnController.status);

module.exports = router;
