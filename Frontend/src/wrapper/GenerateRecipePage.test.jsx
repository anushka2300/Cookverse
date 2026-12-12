import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import DishRecipeGenerator from './GenerateRecipePage';
import { aiService, dishService } from '../services/api';

vi.mock('../hooks/useAuth', () => ({
  default: () => ({ user: null }),
}));

vi.mock('../services/api', () => ({
  aiService: {
    recipeFromName: vi.fn(),
  },
  dishService: {
    generateRecipe: vi.fn(),
    saveFavorite: vi.fn(),
  },
  nutritionService: {
    calculate: vi.fn(() => new Promise(() => {})),
  },
}));

const originalCreateObjectURL = URL.createObjectURL;

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:food-preview');
  dishService.generateRecipe.mockReset();
});

afterEach(() => {
  cleanup();
  if (originalCreateObjectURL) {
    URL.createObjectURL = originalCreateObjectURL;
  } else {
    delete URL.createObjectURL;
  }
});

describe('GenerateRecipePage', () => {
  it('previews the selected image before submitting and sends the chosen dietary preference', async () => {
    dishService.generateRecipe.mockRejectedValue(new Error('Image analysis is unavailable'));
    render(
      <MemoryRouter initialEntries={['/generateRecipe?dietaryPreference=both']}>
        <Routes>
          <Route path="/generateRecipe" element={<DishRecipeGenerator />} />
        </Routes>
      </MemoryRouter>,
    );

    const image = new File([new Uint8Array([0xff, 0xd8, 0xff])], 'meal.jpg', { type: 'image/jpeg' });
    fireEvent.change(screen.getByLabelText('Choose food image'), { target: { files: [image] } });

    expect(await screen.findByRole('img', { name: 'Preview of the selected food image' })).toBeTruthy();
    expect(dishService.generateRecipe).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Vegetarian/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Identify dish and get recipe' }));

    await waitFor(() => expect(dishService.generateRecipe).toHaveBeenCalledTimes(1));
    const [formData] = dishService.generateRecipe.mock.calls[0];
    expect(formData.get('dietaryPreference')).toBe('vegetarian');
    expect(formData.get('image').name).toBe('meal.jpg');
    expect((await screen.findByRole('alert')).textContent).toContain('Image analysis is unavailable');
  });

  it('lets the user correct the identified dish and regenerates the recipe', async () => {
    const identified = {
      name: 'Dal Tadka',
      identifiedDish: 'Dal Tadka',
      identificationConfidence: 'low',
      similarRecipes: ['Dal Makhani'],
      imageUrl: 'https://img/dal.jpg',
      ingredients: [{ name: 'Toor dal', quantity: '200', unit: 'g' }],
      steps: ['Cook dal.'],
    };
    dishService.generateRecipe.mockResolvedValue(identified);
    aiService.recipeFromName.mockResolvedValue({
      name: 'Dal Makhani',
      identifiedDish: 'Dal Makhani',
      isUserCorrected: true,
      ingredients: [{ name: 'Black lentils', quantity: '200', unit: 'g' }],
      steps: ['Simmer lentils.'],
    });
    render(
      <MemoryRouter initialEntries={['/generateRecipe']}>
        <Routes><Route path="/generateRecipe" element={<DishRecipeGenerator />} /></Routes>
      </MemoryRouter>,
    );
    const image = new File([new Uint8Array([0xff, 0xd8, 0xff])], 'dal.jpg', { type: 'image/jpeg' });
    fireEvent.change(screen.getByLabelText('Choose food image'), { target: { files: [image] } });
    fireEvent.click(await screen.findByRole('button', { name: 'Identify dish and get recipe' }));

    fireEvent.click(await screen.findByRole('button', { name: 'Dal Makhani' }));
    await waitFor(() => expect(aiService.recipeFromName).toHaveBeenCalledWith({
      dishName: 'Dal Makhani',
      dietaryPreference: 'both',
    }));
    expect(await screen.findByRole('heading', { name: 'Dal Makhani' })).toBeTruthy();
    expect(screen.getByText(/Black lentils/)).toBeTruthy();
  });
});
