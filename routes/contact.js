/* =========================================================
   routes/contact.js
   Handles the "Contact us" form. Replaces the old client-side
   webhook call so the Discord URL is never exposed in the browser.
   ========================================================= */

const express = require('express');
const router = express.Router();
const { sendDiscordEmbed } = require('../services/discord');
const { LOCATION_LABELS } = require('../services/catalog');

router.post('/contact', async (req, res) => {
  const { name, discord, location, message } = req.body || {};

  if (!name || !discord) {
    return res.status(400).json({ error: 'Name and Discord tag are required' });
  }

  await sendDiscordEmbed({
    title: '⚡ New Room Reservation Request',
    description: 'A new request just came in through the **HAXHOST** website.',
    color: 0x7C3AED,
    fields: [
      { name: '👤 Name', value: String(name).slice(0, 200), inline: true },
      { name: '💬 Discord', value: String(discord).slice(0, 200), inline: true },
      { name: '\u200b', value: '\u200b', inline: true },
      { name: '📍 Preferred Location', value: LOCATION_LABELS[location] || location || 'n/a', inline: true },
      { name: '📝 Message', value: message ? String(message).slice(0, 800) : '_No additional message_', inline: false }
    ],
    footer: { text: 'HAXHOST · Sent from the website contact form' },
    timestamp: new Date().toISOString()
  });

  res.json({ ok: true });
});

module.exports = router;
