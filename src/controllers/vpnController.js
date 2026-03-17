const vpnService = require('../services/vpnService');

const getServers = async (req, res) => {
  try {
    const servers = await vpnService.getServers();
    res.json({ success: true, servers });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const connect = async (req, res) => {
  try {
    const { serverId } = req.body || {};
    const result = await vpnService.generateConfig(serverId);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const status = (req, res) => {
  res.json({
    success: true,
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
};

module.exports = {
  getServers,
  connect,
  status,
};
