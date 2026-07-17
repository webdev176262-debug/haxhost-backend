/* =========================================================
   server.js — HAXHOST backend entrypoint
   Serves the static frontend AND the payment / contact API.
   ========================================================= */

require('dotenv').config();

const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const paymentsRouter = require('./routes/payments');
const contactRouter = require('./routes/contact');

const app = express();
const PORT = process.env.PORT || 4242;
const CLIENT_URL = process.env.CLIENT_URL || `http://localhost:${PORT}`;

// Basic security headers. CSP is left off here because it's easy to
// accidentally break the site's inline SVGs/fonts — tighten this once
// you've settled on a final hosting/CDN setup.
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: CLIENT_URL }));

app.use(express.json());

// Light rate limiting on the API to deter abuse/spam.
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests — please slow down.' }
});
app.use('/api/', apiLimiter);

app.use('/api', paymentsRouter);
app.use('/api', contactRouter);

/* -----------------------------------------------------------
   Static frontend (index.html, style.css, script.js, og-image.png)
----------------------------------------------------------- */
app.use(express.static(path.join(__dirname, 'public')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 HAXHOST server running at http://localhost:${PORT}`);
});
