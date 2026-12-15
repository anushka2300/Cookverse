const crypto = require("crypto");

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;
const MIN_PASSWORD_LENGTH = 8;
// bcrypt ignores everything after 72 bytes, so longer passwords would be silently truncated.
const MAX_PASSWORD_BYTES = 72;

/** Only the hash is stored, so a database leak does not expose usable reset links. */
function hashResetToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function createResetToken(now = Date.now()) {
  const token = crypto.randomBytes(32).toString("hex");
  return {
    token,
    tokenHash: hashResetToken(token),
    expiresAt: new Date(now + RESET_TOKEN_TTL_MS),
  };
}

function getPasswordError(password) {
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
  }
  if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) return "Password is too long";
  return null;
}

/** The token sits in the URL fragment so it never reaches server logs or Referer headers. */
function buildResetUrl(clientUrl, token) {
  return `${clientUrl.replace(/\/+$/, "")}/reset-password#token=${token}`;
}

module.exports = { buildResetUrl, createResetToken, getPasswordError, hashResetToken };
