// Vercel Serverless Function — envoi du formulaire via Zoho Mail SMTP
const nodemailer = require("nodemailer");
const EMAIL_RE = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, message: "Méthode non autorisée." });
  }

  const host = process.env.ZOHO_SMTP_HOST;
  const port = Number(process.env.ZOHO_SMTP_PORT || 465);
  const user = process.env.ZOHO_SMTP_USER;
  const password = process.env.ZOHO_SMTP_PASSWORD;
  const to = process.env.CONTACT_TO_EMAIL || "contact@leslieewane.ca";

  if (!host || !user || !password || ![465, 587].includes(port)) {
    return res.status(503).json({
      ok: false,
      message: "Le formulaire n'est pas encore configuré. Vous pouvez écrire directement à contact@leslieewane.ca."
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
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass: password },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000
    });

    await transporter.sendMail({
      from: { name: "Portfolio — Leslie Essong Ewane", address: user },
      to,
      replyTo: { name, address: email },
      subject: "[Portfolio] " + subject,
      text: [
        "Nouveau message depuis le portfolio",
        "",
        "Nom : " + name,
        "E-mail : " + email,
        "Sujet : " + subject,
        "",
        message
      ].join("\\n")
    });

    return res.status(200).json({ ok: true, message: "Votre message a bien été envoyé. Merci !" });
  } catch (error) {
    console.error("Zoho SMTP error:", error && error.message ? error.message : error);
    return res.status(502).json({
      ok: false,
      message: "L'envoi a échoué. Réessayez plus tard ou contactez-moi directement par e-mail."
    });
  }
};
