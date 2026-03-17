const { execSync } = require('child_process');
const keyGenerator = require('../utils/keyGenerator');
const wgConfig = require('../config/wireguard');

const addPeerToServer = (clientPublicKey, clientAddress) => {
  if (process.platform === 'win32') return; // WireGuard CLI is Linux-only
  const allowedIPs = clientAddress.replace(/\/\d+$/, '/32');
  try {
    execSync(`wg set wg0 peer ${clientPublicKey} allowed-ips ${allowedIPs}`, {
      stdio: 'pipe',
    });
  } catch {
    // wg not installed or wg0 not running (expected when developing locally)
  }
};

const generateClientConfig = async (server) => {
  let allowedIPs = server.allowedIPs || wgConfig.allowedIPs;
  if (typeof allowedIPs === 'string' && !allowedIPs.includes('::/0')) {
    allowedIPs = `${allowedIPs}, ::/0`;
  }
  const { privateKey, publicKey } = await keyGenerator.generateKeyPair();

  const endpoint = server.endpoint || wgConfig.endpoint;
  const serverPublicKey = server.publicKey || wgConfig.serverPublicKey;
  const dns = server.dns || wgConfig.dns;
  const clientAddress = server.clientAddress || wgConfig.clientAddress;

  addPeerToServer(publicKey, clientAddress);

  const config = `[Interface]
PrivateKey = ${privateKey}
Address = ${clientAddress}
DNS = ${dns}

[Peer]
PublicKey = ${serverPublicKey}
Endpoint = ${endpoint}
AllowedIPs = ${allowedIPs}
`;

  const [serverAddress, serverPort] = endpoint.includes(':')
    ? endpoint.split(':')
    : [endpoint, '51820'];

  const interfaceAddress = clientAddress.replace(/\/\d+$/, '/32');
  const configObject = {
    privateKey: privateKey.trim(),
    publicKey: serverPublicKey.trim(),
    serverAddress,
    serverPort: parseInt(serverPort, 10),
    address: interfaceAddress,
    allowedIPs: allowedIPs.split(',').map((s) => s.trim()),
    dns: (typeof dns === 'string' ? dns.split(',') : [dns]).map((s) => s.trim()),
  };

  return { config: config.trim(), configObject };
};

module.exports = {
  generateClientConfig,
};
