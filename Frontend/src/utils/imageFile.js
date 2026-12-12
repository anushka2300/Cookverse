export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = 'image/jpeg,image/png,image/webp';
const ALLOWED_IMAGE_TYPES = new Set(ACCEPTED_IMAGE_TYPES.split(','));

/** Returns a user-facing error for an unusable image file, or an empty string. */
export function getImageFileError(file) {
  if (!file) return 'Choose an image to continue.';
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) return 'Choose a JPEG, PNG, or WebP image.';
  if (file.size <= 0 || file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Choose an image larger than 0 bytes and no larger than 5 MB.';
  }
  return '';
}
