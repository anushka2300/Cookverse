import { describe, expect, it } from 'vitest';
import { getImageFileError, MAX_IMAGE_SIZE_BYTES } from './imageFile';

const fileOf = (type, size) => ({ type, size });

describe('getImageFileError', () => {
  it('accepts supported images within the size limit', () => {
    expect(getImageFileError(fileOf('image/png', 1024))).toBe('');
  });

  it('rejects missing, unsupported, empty, and oversized files', () => {
    expect(getImageFileError(null)).toMatch(/Choose an image/);
    expect(getImageFileError(fileOf('image/gif', 1024))).toMatch(/JPEG, PNG, or WebP/);
    expect(getImageFileError(fileOf('image/jpeg', 0))).toMatch(/5 MB/);
    expect(getImageFileError(fileOf('image/jpeg', MAX_IMAGE_SIZE_BYTES + 1))).toMatch(/5 MB/);
  });
});
