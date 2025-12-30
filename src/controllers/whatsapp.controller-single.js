const { client } = require('../whatsapp');
const { MessageMedia } = require('whatsapp-web.js');

console.log('CLIENT TYPE:', typeof client);
console.log('CLIENT METHODS:', Object.getOwnPropertyNames(Object.getPrototypeOf(client)));

exports.sendText = async (req, res) => {
    const { to, message } = req.body;
    await client.sendMessage(`${to}@c.us`, message);
    res.json({ success: true });
};

exports.sendMedia = async (req, res) => {
    const { to, base64, mimetype, filename, caption } = req.body;
    const media = new MessageMedia(mimetype, base64, filename);
    await client.sendMessage(`${to}@c.us`, media, { caption });
    res.json({ success: true });
};

exports.sendLocation = async (req, res) => {
    const { to, lat, lng, description } = req.body;
    await client.sendMessage(`${to}@c.us`, {
        latitude: lat,
        longitude: lng,
        description
    });
    res.json({ success: true });
};

exports.sendContact = async (req, res) => {
    const { to, contact } = req.body;
    await client.sendMessage(`${to}@c.us`, contact);
    res.json({ success: true });
};

exports.react = async (req, res) => {
    const { msgId, emoji } = req.body;
    const msg = await client.getMessageById(msgId);
    await msg.react(emoji);
    res.json({ success: true });
};
