import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import RecipeDetails from './RecipeDetails';

afterEach(cleanup);

const doubleServings = () => {
  const increase = screen.getByRole('button', { name: 'Increase servings' });
  fireEvent.click(increase);
  fireEvent.click(increase);
  expect(screen.getByLabelText('Servings').textContent).toBe('4');
};

describe('RecipeDetails', () => {
  it('scales numeric ingredient quantities when servings change', () => {
    render(
      <RecipeDetails
        recipe={{
          name: 'Lentil soup',
          servings: '2 people',
          ingredients: [
            { name: 'Lentils', quantity: '1 cup' },
            { name: 'Water', quantity: '1/2 cup' },
          ],
          steps: ['Simmer until soft.'],
        }}
      />,
    );

    doubleServings();

    expect(screen.getByText('2 cup')).toBeTruthy();
    expect(screen.getByText('1 cup')).toBeTruthy();
  });

  it('keeps non-numeric ingredient quantities unchanged', () => {
    render(
      <RecipeDetails
        recipe={{
          name: 'Seasoned rice',
          servings: '2 people',
          ingredients: [{ name: 'Salt', quantity: 'to taste' }],
          steps: ['Cook the rice.'],
        }}
      />,
    );

    doubleServings();

    expect(screen.getByText('to taste')).toBeTruthy();
  });

  it('displays structured ingredient units and scales their quantities', () => {
    render(
      <RecipeDetails
        recipe={{
          name: 'Baked eggs',
          servings: '2 people',
          ingredients: [
            { name: 'Eggs', quantity: '2', unit: 'pieces' },
            { name: 'Water', quantity: '½', unit: 'cup' },
          ],
          steps: ['Bake the eggs.'],
        }}
      />,
    );

    doubleServings();

    expect(screen.getByText('4 pieces')).toBeTruthy();
    expect(screen.getByText('1 cup')).toBeTruthy();
  });

  it('lets the user tick off ingredients and shows step counts', () => {
    render(<RecipeDetails recipe={{ name: 'Toast', ingredients: [{ name: 'Bread', quantity: '2', unit: 'slice' }], steps: ['Toast it.'] }} />);
    const checkbox = screen.getByRole('checkbox', { name: /Bread/ });
    fireEvent.click(checkbox);
    expect(checkbox.checked).toBe(true);
    expect(screen.getByText('1 steps')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Decrease servings' }).disabled).toBe(true);
  });
});
