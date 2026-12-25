// Vercel Serverless Function: Direct WhatsApp via CallMeBot (100% Free, No Laptop Needed)
module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  try {
    const { phone, message, apiKey } = req.body || {};
    const key = (apiKey || process.env.CALLMEBOT_APIKEY || "").trim();
    const digits = String(phone || "918851185643").replace(/\D/g, "");
    const normalizedPhone = digits.length === 10 ? `91${digits}` : digits;

    if (!key) {
      return res.status(400).json({
        ok: false,
        needsApiKey: true,
        error: "CallMeBot API Key is missing. Add it in Menu / Setup."
      });
    }

    if (!message || typeof message !== "string") {
      return res.status(400).json({ ok: false, error: "Bill message is required." });
    }

    const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(
      normalizedPhone
    )}&text=${encodeURIComponent(message)}&apikey=${encodeURIComponent(key)}`;

    const upstream = await fetch(url);
    const bodyText = await upstream.text();

    if (!upstream.ok || /error|invalid|not activated/i.test(bodyText)) {
      return res.status(502).json({
        ok: false,
        error: bodyText.replace(/<[^>]+>/g, " ").trim() || "CallMeBot rejected the request."
      });
    }

    return res.status(200).json({
      ok: true,
      provider: "callmebot",
      sentTo: normalizedPhone
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || "Failed to send bill." });
  }
};
