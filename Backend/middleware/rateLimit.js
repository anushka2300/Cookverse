const MAX_TRACKED_CLIENTS = 5000;

/**
 * Small in-memory fixed-window limiter. It is per-process, which is enough for
 * the single Render instance this app runs on; use a shared store if scaled out.
 */
function createRateLimiter({ limit, windowMs, message }) {
  const buckets = new Map();

  return function rateLimit(req, res, next) {
    const now = Date.now();
    const key = req.user?._id?.toString() || req.ip || req.socket?.remoteAddress || "unknown";
    let bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
    }
    if (bucket.count >= limit) {
      res.set("Retry-After", String(Math.ceil((bucket.resetAt - now) / 1000)));
      return res.status(429).json({ message });
    }

    bucket.count += 1;
    buckets.set(key, bucket);
    if (buckets.size > MAX_TRACKED_CLIENTS) {
      for (const [bucketKey, value] of buckets) {
        if (value.resetAt <= now) buckets.delete(bucketKey);
      }
    }
    return next();
  };
}

module.exports = { createRateLimiter };
