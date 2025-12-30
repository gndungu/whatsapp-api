const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const axios = require('axios');
const QRCode = require('qrcode');

const clients = {};
const states = {};
const qrs = {}; // 🔥 STORE QR HERE
let qrCache = {}; // phone => base64 QR

const WEBHOOK_URL = process.env.WEBHOOK_URL || null;

function createClient(phone) {
  if (clients[phone]) return clients[phone];

  states[phone] = 'initializing';

  const client = new Client({
    authStrategy: new LocalAuth({
      clientId: phone,
      dataPath: './sessions'
    }),
    puppeteer: {
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
  });

  client.on('qr', async (qr) => {
    states[phone] = 'qr';
    qrs[phone] = qr; // 🔥 SAVE QR

    console.log(`\nScan QR for ${phone}:`);
    qrcode.generate(qr, { small: true });
    const base64 = await QRCode.toDataURL(qr);
    qrCache[phone] = base64;
  });

  client.on('ready', () => {
    states[phone] = 'ready';
    delete qrs[phone]; // 🔥 QR NO LONGER NEEDED
    console.log(`WhatsApp ${phone} is ready`);
  });

  client.on('disconnected', () => {
    states[phone] = 'disconnected';
    delete clients[phone];
    delete qrs[phone];
    console.log(`WhatsApp ${phone} disconnected`);
  });

  client.on('message', async (msg) => {
    if (!WEBHOOK_URL) return;

    try {
      await axios.post(WEBHOOK_URL, {
        phone,
        from: msg.from,
        body: msg.body,
        type: msg.type,
        timestamp: msg.timestamp
      });
    } catch (err) {
      console.error('Webhook failed:', err.message);
    }
  });

  client.initialize();
  clients[phone] = client;

  return client;
}

function getClient(phone) {
  return clients[phone];
}

function getState(phone) {
  return states[phone] || 'none';
}

function getQRRE(phone) {
  return qrs[phone] || null;
}

function getQR(phone) {
  return qrCache[phone] || null;
}

function isReady(phone) {
  return states[phone] === 'ready';
}

module.exports = {
  createClient,
  getClient,
  getState,
  getQR,
  isReady
};
