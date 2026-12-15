const BREVO_URL = "https://api.brevo.com/v3/smtp/email";
const EMAIL_TIMEOUT_MS = 10000;

function isEmailConfigured() {
  return Boolean(process.env.BREVO_API_KEY && process.env.EMAIL_FROM && process.env.CLIENT_URL);
}

/** Uses Brevo's HTTP API because hosts such as Render's free tier block outbound SMTP. */
async function sendPasswordResetEmail(recipient, resetUrl) {
  const response = await fetch(BREVO_URL, {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: "Cookverse", email: process.env.EMAIL_FROM },
      to: [{ email: recipient }],
      subject: "Reset your Cookverse password",
      textContent: `Reset your Cookverse password using this link. It expires in 1 hour.\n\n${resetUrl}\n\nIf you did not ask for this, you can ignore this email.`,
      htmlContent: `<p>Reset your Cookverse password using the link below. It expires in 1 hour.</p><p><a href="${resetUrl}">Reset password</a></p><p>If you did not ask for this, you can ignore this email.</p>`,
    }),
    signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Email provider responded with ${response.status}`);
}

module.exports = { isEmailConfigured, sendPasswordResetEmail };
