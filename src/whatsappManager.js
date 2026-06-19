const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const axios = require('axios');
const QRCode = require('qrcode');

const clients = {};
const states = {};
const qrs = {};
const qrCache = {};

const WEBHOOK_URL = process.env.WEBHOOK_URL || null;


function normalizePhone(phone) {
  return phone.replace(/\D/g, '');
}


function createClient(phone) {

  phone = normalizePhone(phone);

  if (clients[phone]) {
    return clients[phone];
  }

  states[phone] = 'initializing';


  const client = new Client({
    authStrategy: new LocalAuth({
      clientId: phone,
      dataPath: './sessions'
    }),
    puppeteer: {
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu',
            '--no-first-run',
            '--no-zygote',
            '--single-process'
        ]
    }
  });


  client.on('qr', async (qr) => {

    states[phone] = 'qr';

    qrs[phone] = qr;

    console.log(`${phone}: QR GENERATED`);

    qrcode.generate(qr, {small:true});

    qrCache[phone] = await QRCode.toDataURL(qr);
  });



  client.on('authenticated', () => {

    states[phone] = 'authenticated';

    console.log(`${phone}: AUTHENTICATED`);

  });

  client.on('loading_screen', (percent, message) => {
      console.log(`${phone}: LOADING ${percent}% ${message}`);
  });

  client.on('change_state', (state) => {

    console.log(`${phone}: STATE ${state}`);

    if(state === 'CONNECTED') {
      states[phone] = 'ready';
    }

  });



  client.on('ready', () => {

    states[phone] = 'ready';

    delete qrs[phone];
    delete qrCache[phone];

    console.log(`${phone}: READY`);

  });



  client.on('auth_failure', (error)=>{

    states[phone] = 'auth_failure';

    console.log(`${phone}: AUTH FAILURE`, error);

  });



  client.on('disconnected', (reason)=>{

    states[phone] = 'disconnected';

    delete clients[phone];
    delete qrs[phone];
    delete qrCache[phone];

    console.log(`${phone}: DISCONNECTED`, reason);

  });



  client.on('message', async (msg)=>{

    if(!WEBHOOK_URL) return;

    try {

      await axios.post(WEBHOOK_URL,{
        phone,
        from: msg.from,
        body: msg.body,
        type: msg.type,
        timestamp: msg.timestamp
      });

    } catch(err){

      console.log("Webhook error:", err.message);

    }

  });



  clients[phone] = client;

  client.initialize()
  .catch(err => {
      console.log(`${phone}: INIT ERROR`, err);
  });


  return client;
}



function getClient(phone){

  phone = normalizePhone(phone);

  return clients[phone];

}



function getState(phone){

  phone = normalizePhone(phone);

  return states[phone] || 'none';

}



function getQR(phone){

  phone = normalizePhone(phone);

  // only return QR when actually waiting for scan
  if(states[phone] !== 'qr'){
    return null;
  }

  return qrCache[phone] || null;

}



function isReady(phone){

  phone = normalizePhone(phone);

  return states[phone] === 'ready';

}



module.exports = {
  createClient,
  getClient,
  getState,
  getQR,
  isReady
};