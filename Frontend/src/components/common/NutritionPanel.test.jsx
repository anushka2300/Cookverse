import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import NutritionPanel from './NutritionPanel';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function response(data) {
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });
}

const partialNutrition = {
  complete: false,
  partial: true,
  estimated: false,
  coveragePercentage: 50,
  ingredientCoveragePercentage: 50,
  coverage: { matchedIngredientCount: 0, partiallyMatchedIngredientCount: 1, unmatchedIngredientCount: 1 },
  nutrientCoverage: {
    calories: { percentage: 50 },
    protein: { percentage: 50 },
    carbohydrates: { percentage: 50 },
    fat: { percentage: 50 },
    fiber: { percentage: 0 },
    sugar: { percentage: 0 },
    sodium: { percentage: 50 },
  },
  perServing: { calories: 100, protein: 5, carbohydrates: 20, fat: 2, fiber: null, sugar: null, sodium: 50 },
  selectedRecipeTotal: { calories: 200, protein: 10, carbohydrates: 40, fat: 4, fiber: null, sugar: null, sodium: 100 },
  matchedIngredients: [],
  partiallyMatchedIngredients: [{
    index: 1,
    name: 'Rice',
    foodDescription: 'Rice, cooked',
    grams: 100,
    weightSource: 'measured mass',
    missingNutrients: ['fiber', 'sugar'],
  }],
  unmatchedIngredients: [{
    index: 0,
    name: 'Onion',
    reason: 'Could not reliably convert pieces to grams; enter the ingredient weight',
    requiresWeightCorrection: true,
  }],
};

describe('NutritionPanel', () => {
  it('labels partial sums and submits user-provided gram corrections', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(response(partialNutrition))
      .mockResolvedValueOnce(response({
        ...partialNutrition,
        complete: true,
        partial: false,
        coveragePercentage: 100,
        ingredientCoveragePercentage: 100,
        unmatchedIngredients: [],
      }));
    vi.stubGlobal('fetch', fetchMock);
    const recipe = {
      servings: '2 people',
      ingredients: [
        { name: 'Onion', quantity: 'to taste' },
        { name: 'Rice', quantity: '100 g' },
      ],
    };

    render(<NutritionPanel recipe={recipe} servings={2} />);

    expect(await screen.findByText(/Rough estimate · based on/)).toBeTruthy();
    expect(screen.getByText(/actual values are likely higher/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Per serving' }).getAttribute('aria-pressed')).toBe('true');

    fireEvent.change(screen.getByLabelText('Onion weight (grams)'), { target: { value: '120' } });
    fireEvent.click(screen.getByRole('button', { name: 'Recalculate nutrition' }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const [, options] = fetchMock.mock.calls[1];
    expect(JSON.parse(options.body).ingredientWeightOverrides).toEqual({ 0: 120 });
    expect(await screen.findByText('Estimate based on USDA data for all ingredients.')).toBeTruthy();
  });

  it('allows a user to suggest a replacement USDA search term for an unmatched ingredient', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(response({
        ...partialNutrition,
        unmatchedIngredients: [{
          index: 0,
          name: 'Unknown onion variety',
          reason: 'No USDA food match with usable nutrition data was found',
          requiresWeightCorrection: false,
        }],
      }))
      .mockResolvedValueOnce(response({
        ...partialNutrition,
        complete: true,
        partial: false,
        unmatchedIngredients: [],
      }));
    vi.stubGlobal('fetch', fetchMock);
    const recipe = {
      servings: '2 people',
      ingredients: [
        { name: 'Unknown onion variety', quantity: '100 g' },
        { name: 'Rice', quantity: '100 g' },
      ],
    };

    render(<NutritionPanel recipe={recipe} servings={2} />);

    const correctionField = await screen.findByLabelText(
      'Search FoodData Central for a better match for Unknown onion variety',
    );
    fireEvent.change(correctionField, { target: { value: 'red onion' } });
    fireEvent.click(screen.getByRole('button', { name: 'Recalculate nutrition' }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const [, options] = fetchMock.mock.calls[1];
    expect(JSON.parse(options.body).ingredientSearchOverrides).toEqual({ 0: 'red onion' });
  });

  it('switches between per-serving and whole-recipe values', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({
      ...partialNutrition,
      complete: true,
      partial: false,
      unmatchedIngredients: [],
      selectedServings: 2,
      perServing: { calories: 300, protein: 10, carbohydrates: 40, fat: 10 },
      selectedRecipeTotal: { calories: 600, protein: 20, carbohydrates: 80, fat: 20 },
    })));
    render(<NutritionPanel recipe={{ servings: '2', ingredients: [{ name: 'Rice', quantity: '100 g' }] }} servings={2} />);

    expect(await screen.findByText('300')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Whole recipe (2)' }));
    expect(screen.getByText('600')).toBeTruthy();
  });

  it('asks the user to check a doubtful USDA match and resubmits with their search term', async () => {
    const doubtful = {
      ...partialNutrition,
      complete: true,
      partial: false,
      unmatchedIngredients: [],
      selectedServings: 1,
      perServing: { calories: 300, protein: 10, carbohydrates: 40, fat: 5 },
      selectedRecipeTotal: { calories: 300, protein: 10, carbohydrates: 40, fat: 5 },
      matchedIngredients: [{
        index: 0, name: 'potato', foodDescription: 'Bread, potato', grams: 200, match: { lowConfidence: true },
      }],
    };
    const fetchMock = vi.fn().mockResolvedValue(response(doubtful));
    vi.stubGlobal('fetch', fetchMock);
    render(<NutritionPanel recipe={{ servings: '1', ingredients: [{ name: 'potato', quantity: '200 g' }] }} servings={1} />);

    const field = await screen.findByLabelText(/potato was matched to “Bread, potato”/);
    fireEvent.change(field, { target: { value: 'potato raw' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update nutrition' }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(JSON.parse(fetchMock.mock.calls[1][1].body).ingredientSearchOverrides).toEqual({ 0: 'potato raw' });
  });
});
