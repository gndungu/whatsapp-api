const { createClient, getClient, isReady, getState, getQR } = require('../whatsappManager');
const { MessageMedia } = require('whatsapp-web.js');

// Initialize client
exports.init = async (req, res) => {
  const { phone } = req.body;

  createClient(phone);

  res.json({
    success: true,
    phone,
    status: getState(phone)
  });
};

// Check status
exports.status = (req, res) => {
  const { phone } = req.body;
  res.json({
    phone,
    status: getState(phone),
    qr: getQR(phone) // 🔥 RETURN QR STRING
  });
};

// Send text message
exports.sendText = async (req, res) => {
  const { phone, to, message } = req.body;

  if (!isReady(phone)) {
    return res.status(409).json({
      error: 'Client not ready',
      status: getState(phone),
      qr: getQR(phone)
    });
  }

  const client = getClient(phone);
  await client.sendMessage(`${to}@c.us`, message);

  res.json({ success: true });
};

// Send media (image/audio/video/doc/document)
exports.sendMedia = async (req, res) => {
  const { phone, to, base64, mimetype, filename, caption } = req.body;

  if (!isReady(phone)) {
    return res.status(409).json({
      error: 'Client not ready',
      status: getState(phone)
    });
  }

  const client = getClient(phone);
  const media = new MessageMedia(mimetype, base64, filename);

  await client.sendMessage(`${to}@c.us`, media, { caption });

  res.json({ success: true });
};

// Send location
exports.sendLocation = async (req, res) => {
  const { phone, to, latitude, longitude, description } = req.body;

  if (!isReady(phone)) {
    return res.status(409).json({
      error: 'Client not ready',
      status: getState(phone)
    });
  }

  const client = getClient(phone);

  await client.sendMessage(`${to}@c.us`, {
    latitude,
    longitude,
    description
  });

  res.json({ success: true });
};

// Send contact card
exports.sendContact = async (req, res) => {
  const { phone, to, contact } = req.body; // contact: { name, phone }

  if (!isReady(phone)) {
    return res.status(409).json({
      error: 'Client not ready',
      status: getState(phone)
    });
  }

  const client = getClient(phone);

  await client.sendContactVCard(`${to}@c.us`, contact);

  res.json({ success: true });
};

// React to a message
exports.react = async (req, res) => {
  const { phone, msgId, emoji } = req.body;

  if (!isReady(phone)) {
    return res.status(409).json({
      error: 'Client not ready',
      status: getState(phone)
    });
  }

  const client = getClient(phone);

  const msg = await client.getMessageById(msgId);
  await msg.react(emoji);

  res.json({ success: true });
};
