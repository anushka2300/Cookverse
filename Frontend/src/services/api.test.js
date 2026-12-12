import { afterEach, describe, expect, it, vi } from 'vitest';
import { dishService, nutritionService, reviewService } from './api';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('dishService', () => {
  it('loads the existing dish endpoint with session credentials', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ data: [{ _id: 'dish-1', strMeal: 'Soup' }] }),
      { status: 200, headers: { 'content-type': 'application/json' } },
    ));
    vi.stubGlobal('fetch', fetchMock);

    await expect(dishService.getDishes()).resolves.toEqual([
      { _id: 'dish-1', strMeal: 'Soup' },
    ]);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/dish\/getDish$/),
      expect.objectContaining({ credentials: 'include' }),
    );
  });

  describe('reviewService', () => {
    it('submits review data with session credentials', async () => {
      const formData = new FormData();
      formData.append('rating', '5');
      const fetchMock = vi.fn().mockResolvedValue(new Response(
        JSON.stringify({ _id: 'review-1', rating: 5 }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ));
      vi.stubGlobal('fetch', fetchMock);

      await expect(reviewService.submitReview('dish-1', formData)).resolves.toEqual({
        _id: 'review-1',
        rating: 5,
      });
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringMatching(/\/reviews\/dish-1$/),
        expect.objectContaining({ method: 'POST', credentials: 'include', body: formData }),
      );
    });
  });

  describe('nutritionService', () => {
    it('sends recipe ingredients and selected serving count to the backend', async () => {
      const recipe = {
        _id: 'dish-1',
        servings: '2 people',
        ingredients: [{ name: 'Rice', quantity: '200 g' }],
      };
      const fetchMock = vi.fn().mockResolvedValue(new Response(
        JSON.stringify({ complete: true, perServing: { calories: 100 } }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ));
      vi.stubGlobal('fetch', fetchMock);

      await expect(nutritionService.calculate(recipe, 4, { 0: 120 })).resolves.toEqual({
        complete: true,
        perServing: { calories: 100 },
      });

      const [, options] = fetchMock.mock.calls[0];
      expect(JSON.parse(options.body)).toEqual({
        recipeId: 'dish-1',
        recipe: {
          ingredients: recipe.ingredients,
          servings: '2 people',
        },
        selectedServings: 4,
        ingredientWeightOverrides: { 0: 120 },
        ingredientSearchOverrides: {},
      });
    });
  });

  it('surfaces backend errors instead of returning empty data', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ message: 'Database unavailable' }),
      { status: 503, headers: { 'content-type': 'application/json' } },
    )));

    await expect(dishService.getDishes()).rejects.toThrow('Database unavailable');
  });
});
