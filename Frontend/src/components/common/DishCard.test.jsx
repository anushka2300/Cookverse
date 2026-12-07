import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import DishCard from './DishCard';

afterEach(cleanup);

describe('DishCard', () => {
  it('renders an accessible photo placeholder when a dish has no image', () => {
    render(<DishCard dish={{ _id: 'dish-1', strMeal: 'Chana masala' }} onSelect={() => {}} />);

    expect(screen.getByRole('img', { name: 'Chana masala photo unavailable' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'View recipe: Chana masala' })).toBeTruthy();
  });
});
