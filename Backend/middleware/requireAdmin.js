/**
 * Allows only signed-in users whose email is listed in ADMIN_EMAILS (comma-separated).
 * With ADMIN_EMAILS unset, every request is refused.
 */
function getAdminEmails(value = process.env.ADMIN_EMAILS) {
  return new Set(String(value || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean));
}

function isAdmin(user, adminEmails = getAdminEmails()) {
  const email = typeof user?.email === "string" ? user.email.trim().toLowerCase() : "";
  return Boolean(email) && adminEmails.has(email);
}

function requireAdmin(req, res, next) {
  if (!req.isAuthenticated?.()) {
    return res.status(401).json({ message: "Sign in to continue" });
  }
  if (!isAdmin(req.user)) {
    return res.status(403).json({ message: "Only admins can do this" });
  }
  return next();
}

module.exports = { requireAdmin, isAdmin, getAdminEmails };
