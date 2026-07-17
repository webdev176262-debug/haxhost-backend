/* =========================================================
   services/discord.js
   Single place that talks to Discord. The webhook URL never
   leaves the server, unlike the old client-side implementation.
   ========================================================= */

/**
 * Sends a single embed to the configured Discord webhook.
 * Silently logs (rather than throws) on failure so a Discord outage
 * never breaks a checkout or contact-form flow for the customer.
 * @param {object} embed - a Discord embed object
 * @param {string} [username] - override the webhook's display name
 */
async function sendDiscordEmbed(embed, username = 'HAXHOST') {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;

  if (!webhookUrl) {
    console.warn('[discord] DISCORD_WEBHOOK_URL not set — skipping notification');
    return;
  }

  const payload = {
    username,
    avatar_url: process.env.WEBHOOK_AVATAR_URL || undefined,
    embeds: [embed]
  };

  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      console.error(`[discord] webhook responded ${res.status}: ${body}`);
    }
  } catch (err) {
    console.error('[discord] failed to send webhook:', err.message);
  }
}

module.exports = { sendDiscordEmbed };
