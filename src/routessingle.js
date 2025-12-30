const express = require('express');
const router = express.Router();
const wc = require('./controllers/whatsapp.controller');

router.post('/send/text', wc.sendText);
router.post('/send/media', wc.sendMedia);
router.post('/send/location', wc.sendLocation);
router.post('/send/contact', wc.sendContact);
router.post('/react', wc.react);

module.exports = router;
