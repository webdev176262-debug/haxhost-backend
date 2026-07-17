/* =========================================================
   routes/payments.js
   PayPal order verification endpoint. Prices/plans are enforced
   here (services/catalog.js), never trusted from the browser.
   ========================================================= */

const express = require('express');
const router = express.Router();

const { sendDiscordEmbed } = require('../services/discord');
const { verifyOrder } = require('../services/paypal');
const { PLANS, LOCATION_LABELS } = require('../services/catalog');

/* ---------------------------------------------------------
   POST /api/notify-paypal
   Called by the browser right after a PayPal order is captured.
   The order is re-verified directly against PayPal's API before
   anything is trusted or posted to Discord.
--------------------------------------------------------- */
router.post('/notify-paypal', async (req, res) => {
  try {
    const { orderId, plan, location } = req.body || {};
    const planData = PLANS[plan];

    if (!orderId || !planData) {
      return res.status(400).json({ error: 'Invalid request' });
    }

    const order = await verifyOrder(orderId);

    if (order.status !== 'COMPLETED') {
      return res.status(400).json({ error: 'Order is not completed' });
    }

    const payer = order.payer || {};
    const payerName = `${payer.name?.given_name || ''} ${payer.name?.surname || ''}`.trim() || 'Unknown';

    await sendDiscordEmbed({
      title: '💰 New Payment Received',
      description: 'A room rental was just paid for via PayPal.',
      color: 0x34D399,
      fields: [
        { name: '📦 Plan', value: `${plan} (${planData.duration})`, inline: true },
        { name: '💶 Amount', value: `€${planData.price}`, inline: true },
        { name: '📍 Location', value: LOCATION_LABELS[location] || location || 'n/a', inline: true },
        { name: '🧾 Payer', value: payerName, inline: true },
        { name: '✉️ Email', value: payer.email_address || 'n/a', inline: true },
        { name: '🆔 Order ID', value: order.id, inline: true }
      ],
      footer: { text: 'HAXHOST · PayPal payment verified server-side' },
      timestamp: new Date().toISOString()
    });

    res.json({ ok: true });
  } catch (err) {
    console.error('[paypal] notify-paypal error:', err.message);
    res.status(500).json({ error: 'Could not verify payment' });
  }
});

module.exports = router;
