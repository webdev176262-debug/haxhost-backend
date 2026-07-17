/* =========================================================
   services/catalog.js
   Single source of truth for plans & locations on the backend.
   Prices are enforced HERE — the browser only ever sends a plan
   *name*, never a price, so a tampered client request can't buy
   a room for €0.
   ========================================================= */

const PLANS = {
  Starter: { duration: '1 Month', price: 10 },
  Growth: { duration: '3 Months', price: 27 },
  Pro: { duration: '6 Months', price: 48 },
  Elite: { duration: '12 Months', price: 84 }
};

const LOCATION_LABELS = {
  frankfurt: '🇩🇪 Frankfurt, Germany',
  italy: '🇮🇹 Italy',
  poland: '🇵🇱 Poland',
  spain: '🇪🇸 Spain'
};

module.exports = { PLANS, LOCATION_LABELS };
