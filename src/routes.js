const express = require('express');
const router = express.Router();

const ctrl = require('./controllers/whatsapp.controller');

router.post('/init', ctrl.init);        // Start session
router.post('/send-text', ctrl.sendText);
router.post('/status', ctrl.status);
router.post('/send-media', ctrl.sendMedia);
router.post('/send-location', ctrl.sendLocation);
router.post('/send-contact', ctrl.sendContact);
router.post('/react', ctrl.react);

module.exports = router;
