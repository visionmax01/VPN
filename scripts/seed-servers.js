const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const Server = require('../src/models/Server');

const MUMBAI_SERVER = {
  country: 'India',
  city: 'Mumbai',
  publicKey: process.env.WG_SERVER_PUBLIC_KEY || 'PLACEHOLDER_ADD_YOUR_KEY',
  endpoint: process.env.WG_SERVER_ENDPOINT || 'YOUR_PUBLIC_IP:51820',
  allowedIPs: '0.0.0.0/0',
  dns: '1.1.1.1',
  clientAddress: '10.0.0.2/24',
  load: 0,
  isActive: true,
};

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/vpn');
  const count = await Server.countDocuments();
  if (count === 0) {
    await Server.create(MUMBAI_SERVER);
    console.log('Seeded Mumbai server');
  } else {
    console.log('Servers already exist, skipping seed');
  }
  await mongoose.disconnect();
};

seed().catch(console.error);
