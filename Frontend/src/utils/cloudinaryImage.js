const CLOUDINARY_UPLOAD = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/;
const HAS_TRANSFORMATION = /^(?:[a-z]{1,3}_[^/]+)(?:,[a-z]{1,3}_[^/]+)*\/v\d+\//;

/**
 * Asks Cloudinary for a resized image in the best format the browser supports.
 * URLs from other hosts, or with a transformation already applied, are returned unchanged.
 */
export function getResizedImageUrl(url, width = 600) {
  const match = typeof url === 'string' ? url.match(CLOUDINARY_UPLOAD) : null;
  if (!match || HAS_TRANSFORMATION.test(match[2])) return url;
  return `${match[1]}f_auto,q_auto,c_limit,w_${width}/${match[2]}`;
}
