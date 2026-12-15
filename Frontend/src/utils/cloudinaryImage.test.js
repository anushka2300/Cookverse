import { describe, expect, it } from 'vitest';
import { getResizedImageUrl } from './cloudinaryImage';

const BASE = 'https://res.cloudinary.com/demo/image/upload';

describe('getResizedImageUrl', () => {
  it('adds the resize transformation, including for folders with underscores', () => {
    expect(getResizedImageUrl(`${BASE}/v1/catalog_dishes/a.png`)).toBe(`${BASE}/f_auto,q_auto,c_limit,w_600/v1/catalog_dishes/a.png`);
    expect(getResizedImageUrl(`${BASE}/fav_dishes/a.png`, 900)).toBe(`${BASE}/f_auto,q_auto,c_limit,w_900/fav_dishes/a.png`);
  });

  it('leaves transformed, external and missing urls alone', () => {
    const transformed = `${BASE}/w_300,c_fill/v1/a.png`;
    expect(getResizedImageUrl(transformed)).toBe(transformed);
    expect(getResizedImageUrl('https://example.com/a.png')).toBe('https://example.com/a.png');
    expect(getResizedImageUrl(undefined)).toBeUndefined();
  });
});
