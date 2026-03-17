module.exports = {
  endpoint: process.env.WG_SERVER_ENDPOINT || '',
  serverPublicKey: process.env.WG_SERVER_PUBLIC_KEY || '',
  serverPrivateKey: process.env.WG_SERVER_PRIVATE_KEY || '',
  clientAddress: process.env.WG_CLIENT_ADDRESS || '10.0.0.2/32',
  dns: process.env.WG_DNS || '1.1.1.1',
  allowedIPs: '0.0.0.0/0',
};
