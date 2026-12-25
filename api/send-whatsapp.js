// Vercel Serverless Function: Direct WhatsApp via GREEN-API (Free Dev Plan) or CallMeBot
module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  try {
    const {
      phone,
      message,
      apiKey,
      greenApiUrl,
      greenIdInstance,
      greenApiToken
    } = req.body || {};

    const digits = String(phone || "918851185643").replace(/\D/g, "");
    const normalizedPhone = digits.length === 10 ? `91${digits}` : digits;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ ok: false, error: "Bill message is required." });
    }

    // 1. GREEN-API (Recommended: Free Developer Plan, 1-time QR scan, works 24/7)
    const idInst = (greenIdInstance || process.env.GREEN_API_ID || "").trim();
    const token = (greenApiToken || process.env.GREEN_API_TOKEN || "").trim();
    if (idInst && token) {
      const baseUrl = (greenApiUrl || process.env.GREEN_API_URL || "https://api.green-api.com")
        .trim()
        .replace(/\/+$/, "");
      const endpoint = `${baseUrl}/waInstance${encodeURIComponent(idInst)}/sendMessage/${encodeURIComponent(token)}`;

      const upstream = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatId: `${normalizedPhone}@c.us`,
          message
        })
      });

      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok || !data.idMessage) {
        return res.status(502).json({
          ok: false,
          error: data.message || data.error || `GREEN-API error (${upstream.status})`
        });
      }

      return res.status(200).json({
        ok: true,
        provider: "green-api",
        sentTo: normalizedPhone,
        idMessage: data.idMessage
      });
    }

    // 2. CallMeBot Fallback
    const key = (apiKey || process.env.CALLMEBOT_APIKEY || "").trim();
    if (!key) {
      return res.status(400).json({
        ok: false,
        needsApiKey: true,
        error: "WhatsApp Cloud API credentials are missing. Add GREEN-API in Menu / Setup."
      });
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
