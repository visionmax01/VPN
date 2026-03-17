const { execSync } = require('child_process');

const generateKeyPair = async () => {
  if (process.platform === 'win32') {
    return generateKeyPairJS();
  }
  try {
    const privateKey = execSync('wg genkey', { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();
    const publicKey = execSync('wg pubkey', {
      encoding: 'utf-8',
      input: privateKey,
    }).trim();
    return { privateKey, publicKey };
  } catch {
    return generateKeyPairJS();
  }
};

function generateKeyPairJS() {
  const { generateWireguardKeyPair } = require('wireguard-keygen');
  const keyPair = generateWireguardKeyPair();
  return {
    privateKey: keyPair.privateKey.trim(),
    publicKey: keyPair.publicKey.trim(),
  };
}

module.exports = {
  generateKeyPair,
};
