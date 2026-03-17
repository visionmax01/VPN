const Server = require('../models/Server');
const wireguardService = require('./wireguardService');
const wgConfig = require('../config/wireguard');

const getDefaultServerFromEnv = () => ({
  _id: 'default',
  country: 'India',
  city: 'Mumbai',
  publicKey: wgConfig.serverPublicKey,
  endpoint: wgConfig.endpoint,
  dns: wgConfig.dns,
  clientAddress: wgConfig.clientAddress,
  allowedIPs: wgConfig.allowedIPs,
});

const getServers = async () => {
  const servers = await Server.find().lean();
  if (servers.length === 0 && wgConfig.serverPublicKey && wgConfig.endpoint) {
    return [{ id: 'default', country: 'India', city: 'Mumbai', load: 0 }];
  }
  return servers.map(({ _id, country, city, load }) => ({
    id: _id.toString(),
    country,
    city,
    load: load ?? 0,
  }));
};

const selectBestServer = async (serverId) => {
  if (serverId && serverId !== 'default') {
    const server = await Server.findById(serverId);
    if (server) return server;
  }
  const servers = await Server.find();
  if (servers.length === 0) {
    if (wgConfig.serverPublicKey && wgConfig.endpoint) {
      return getDefaultServerFromEnv();
    }
    throw new Error('No servers available. Add servers to DB or set WG_SERVER_PUBLIC_KEY and WG_SERVER_ENDPOINT in .env');
  }
  return servers[Math.floor(Math.random() * servers.length)];
};

const generateConfig = async (serverId) => {
  const server = await selectBestServer(serverId);
  const { config, configObject } = await wireguardService.generateClientConfig(server);
  return {
    success: true,
    server: {
      country: server.country,
      city: server.city,
    },
    config,
    configObject,
  };
};

module.exports = {
  getServers,
  selectBestServer,
  generateConfig,
};
