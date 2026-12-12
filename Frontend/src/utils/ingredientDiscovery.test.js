import { describe, expect, it } from 'vitest';
import {
  findRecipesByIngredients,
  getIngredientMatch,
  getIngredientSubstitutions,
  matchesPantryFilters,
  normalizeIngredientName,
} from './ingredientDiscovery';

const recipes = [
  {
    strMeal: 'Chickpea curry',
    cuisine: 'Indian',
    ingredients: [{ name: 'Chickpeas' }, { name: 'Tomato' }, { name: 'Onion' }],
  },
  {
    strMeal: 'Tomato pasta',
    cuisine: 'Italian',
    ingredients: [{ name: 'Pasta' }, { name: 'Tomato' }],
  },
];

describe('ingredientDiscovery', () => {
  it('normalizes ingredient aliases and reports a count-based match percentage', () => {
    expect(normalizeIngredientName('Garbanzo beans')).toBe('chickpea');
    expect(getIngredientMatch(recipes[0], [{ name: 'Chickpea' }, { name: 'Onion', quantity: '2', unit: 'piece' }]))
      .toMatchObject({
        matchedIngredients: ['Chickpeas', 'Onion'],
        missingIngredients: ['Tomato'],
        matchCount: 2,
        totalCount: 3,
        percentage: 67,
      });
  });

  it('supports all-or-some availability and cuisine filtering', () => {
    const available = [{ name: 'Tomato' }, { name: 'Pasta' }];
    expect(findRecipesByIngredients(recipes, available, 'some').map(({ recipe }) => recipe.strMeal))
      .toEqual(['Tomato pasta', 'Chickpea curry']);
    expect(findRecipesByIngredients(recipes, available, 'all').map(({ recipe }) => recipe.strMeal))
      .toEqual(['Tomato pasta']);
    expect(findRecipesByIngredients(recipes, available, 'some', 'Indian').map(({ recipe }) => recipe.strMeal))
      .toEqual(['Chickpea curry']);
    expect(findRecipesByIngredients(recipes, [{ name: 'Tomato' }], 'all').map(({ recipe }) => recipe.strMeal))
      .toEqual(['Tomato pasta', 'Chickpea curry']);
  });

  it('provides known ingredient-specific substitution suggestions', () => {
    expect(getIngredientSubstitutions('Onions')).toEqual(['shallot', 'leek']);
    expect(getIngredientSubstitutions('unknown ingredient')).toEqual([]);
  });
});

describe('matchesPantryFilters', () => {
  const quickEasy = { prepTimeMinutes: 10, cookTimeMinutes: 15, difficulty: 'Easy' };

  it('keeps recipes within the time and difficulty limits', () => {
    expect(matchesPantryFilters(quickEasy, { maxMinutes: '30', difficulty: 'easy' })).toBe(true);
    expect(matchesPantryFilters(quickEasy, {})).toBe(true);
  });

  it('excludes recipes that exceed limits or lack the filtered data', () => {
    expect(matchesPantryFilters(quickEasy, { maxMinutes: '15' })).toBe(false);
    expect(matchesPantryFilters(quickEasy, { difficulty: 'Hard' })).toBe(false);
    expect(matchesPantryFilters({}, { maxMinutes: '60' })).toBe(false);
  });
});

describe('normalizeIngredientName plurals', () => {
  it('singularizes -oes plurals such as tomatoes and potatoes', () => {
    expect(normalizeIngredientName('Tomatoes')).toBe('tomato');
    expect(normalizeIngredientName('baby potatoes')).toBe('baby potato');
  });
});

describe('parseIngredientEntry', () => {
  it('splits numbered lists, commas, and new lines', async () => {
    const { parseIngredientEntry } = await import('./ingredientDiscovery');
    expect(parseIngredientEntry('1. Sweet Corn 2. Capsicum 3. Baby Corn 4. Broccoli 5. Mushroom 6. Paneer 7. Spring Onion'))
      .toEqual(['Sweet Corn', 'Capsicum', 'Baby Corn', 'Broccoli', 'Mushroom', 'Paneer', 'Spring Onion']);
    expect(parseIngredientEntry('rice, dal;\nonion')).toEqual(['rice', 'dal', 'onion']);
  });

  it('matches split capsicum against a recipe that lists capsicum', async () => {
    const { parseIngredientEntry } = await import('./ingredientDiscovery');
    const available = parseIngredientEntry('1. Sweet Corn 2. Capsicum').map((name) => ({ name }));
    const match = getIngredientMatch({ ingredients: [{ name: 'Capsicum' }, { name: 'Sweet corn' }] }, available);
    expect(match.missingIngredients).toEqual([]);
  });
});

describe('getIngredientNameError', () => {
  it('accepts real names and rejects obvious junk', async () => {
    const { getIngredientNameError } = await import('./ingredientDiscovery');
    ['Paneer', 'Spring onion', 'Jalapeño', 'Dry', 'Lychee'].forEach((name) => expect(getIngredientNameError(name)).toBe(''));
    ['dsds', 'dsdds', 'x', '123', 'ewewew', 'aaaa'].forEach((name) => expect(getIngredientNameError(name)).not.toBe(''));
  });
});
