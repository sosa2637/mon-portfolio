// Vercel Serverless Function — contact form via Resend
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, message: "Méthode non autorisée." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL || "contact@leslieewane.ca";

  if (!apiKey || !from) {
    return res.status(503).json({
      ok: false,
      message: "Le formulaire n'est pas encore configuré. Merci d'utiliser le lien e-mail."
    });
  }

  const body = req.body || {};
  // Honeypot anti-robots : répondre comme si le message avait été accepté.
  if (typeof body.website === "string" && body.website.trim()) {
    return res.status(200).json({ ok: true });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const subject = typeof body.subject === "string" ? body.subject.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name || name.length > 100 || !EMAIL_RE.test(email) || email.length > 150 ||
      !subject || subject.length > 120 || !message || message.length > 3000) {
    return res.status(400).json({ ok: false, message: "Vérifiez les champs du formulaire." });
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: "[Portfolio] " + subject,
        text: [
          "Nouveau message depuis le portfolio",
          "",
          "Nom : " + name,
          "E-mail : " + email,
          "Sujet : " + subject,
          "",
          message
        ].join("\n")
      })
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error("Resend error:", response.status, detail);
      return res.status(502).json({
        ok: false,
        message: "L'envoi a échoué. Réessayez plus tard ou contactez-moi par e-mail."
      });
    }

    return res.status(200).json({ ok: true, message: "Votre message a bien été envoyé. Merci !" });
  } catch (error) {
    console.error("Contact API error:", error);
    return res.status(500).json({
      ok: false,
      message: "Une erreur est survenue. Réessayez plus tard."
    });
  }
};
