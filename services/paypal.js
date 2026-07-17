/* =========================================================
   services/paypal.js
   Verifies PayPal orders server-side using PayPal's REST API.
   This is what stops a malicious client from just calling
   /api/notify-paypal with a fake order ID and claiming a free room.
   ========================================================= */

const PAYPAL_API = process.env.PAYPAL_ENV === 'live'
  ? 'https://api-m.paypal.com'
  : 'https://api-m.sandbox.paypal.com';

/** Fetches a short-lived OAuth token using the app's client credentials. */
async function getAccessToken() {
  const { PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET } = process.env;
  if (!PAYPAL_CLIENT_ID || !PAYPAL_CLIENT_SECRET) {
    throw new Error('PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET not configured');
  }

  const auth = Buffer.from(`${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`).toString('base64');

  const res = await fetch(`${PAYPAL_API}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials'
  });

  if (!res.ok) throw new Error(`PayPal auth failed: ${res.status}`);
  const data = await res.json();
  return data.access_token;
}

/**
 * Retrieves the authoritative order record from PayPal's servers.
 * @param {string} orderId
 * @returns {Promise<object>} the PayPal order object, including .status
 */
async function verifyOrder(orderId) {
  const token = await getAccessToken();

  const res = await fetch(`${PAYPAL_API}/v2/checkout/orders/${orderId}`, {
    headers: { Authorization: `Bearer ${token}` }
  });

  if (!res.ok) throw new Error(`PayPal order lookup failed: ${res.status}`);
  return res.json();
}

module.exports = { verifyOrder };
