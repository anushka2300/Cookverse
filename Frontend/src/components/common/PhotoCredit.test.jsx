import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import DishCard from './DishCard';
import { buildFavoriteFormData } from '../../utils/favoriteFormData';

afterEach(cleanup);

const photo = {
  url: 'https://images.unsplash.com/photo-1?w=800',
  photographerName: 'Asha Rao',
  photographerUrl: 'https://unsplash.com/@asha?utm_source=cookverse&utm_medium=referral',
  sourceUrl: 'https://unsplash.com/?utm_source=cookverse&utm_medium=referral',
};

describe('Unsplash photos', () => {
  it('shows an AI recipe photo with the photographer credit', () => {
    render(<DishCard dish={{ _id: 'ai-0', strMeal: 'Paneer curry', photo }} onSelect={() => {}} />);
    expect(screen.getByRole('img', { name: 'Paneer curry' }).getAttribute('src')).toBe(photo.url);
    expect(screen.getByRole('link', { name: 'Asha Rao' }).getAttribute('href')).toBe(photo.photographerUrl);
    expect(screen.getByRole('link', { name: 'Unsplash' })).toBeTruthy();
  });

  it('shows the stored credit for a saved recipe', () => {
    render(<DishCard dish={{ _id: 'd1', strMeal: 'Soup', strMealThumb: photo.url, photoCredit: photo }} onSelect={() => {}} />);
    expect(screen.getByRole('link', { name: 'Asha Rao' })).toBeTruthy();
  });

  it('sends the photo details when saving a recipe without an upload', () => {
    expect(JSON.parse(buildFavoriteFormData({ name: 'Soup', photo }).get('photo'))).toEqual(photo);
    expect(buildFavoriteFormData({ name: 'Soup', photo }, new File(['x'], 'a.jpg')).get('photo')).toBeNull();
  });
});
