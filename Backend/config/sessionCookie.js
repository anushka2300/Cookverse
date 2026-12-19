const isProduction = process.env.NODE_ENV === "production" || process.env.RENDER === "true";

/**
 * Session cookie settings. Production needs SameSite=None and Secure because the frontend
 * and backend are on different sites. Clearing the cookie must reuse the same settings,
 * or browsers ignore the clear.
 */
const SESSION_COOKIE_NAME = "connect.sid";
const sessionCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
};

module.exports = { SESSION_COOKIE_NAME, sessionCookieOptions };
