// Vercel Serverless Function — envoi contact via Resend (secret serveur).
const { Resend } = require("resend");

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }

  const { name, email, message, website } = req.body || {};
  if (String(website || "").trim() !== "") {
    return res.status(200).json({ ok: true });
  }

  const n = String(name || "").trim();
  const e = String(email || "").trim();
  const m = String(message || "").trim();
  if (n.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) || m.length < 10) {
    return res.status(400).json({ error: "invalid" });
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("[contact] RESEND_API_KEY missing");
    return res.status(503).json({ error: "mail_unavailable" });
  }

  const resend = new Resend(key);
  const from = process.env.RESEND_FROM || "Seqoia <contact@seqoiaergo.com>";
  const to = process.env.CONTACT_TO || "contact@seqoiaergo.com";
  const ccRaw = process.env.CONTACT_CC;
  const cc = ccRaw
    ? String(ccRaw)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : undefined;

  try {
    await resend.emails.send({
      from,
      to,
      ...(cc && cc.length ? { cc } : {}),
      replyTo: e,
      subject: `Seqoia — message de ${n}`,
      html: [
        `<p><strong>Nom :</strong> ${escapeHtml(n)}</p>`,
        `<p><strong>Email :</strong> ${escapeHtml(e)}</p>`,
        `<p><strong>Message :</strong></p>`,
        `<p>${escapeHtml(m).replace(/\n/g, "<br/>")}</p>`,
      ].join("\n"),
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("[contact]", err);
    return res.status(502).json({ error: "send_failed" });
  }
};
