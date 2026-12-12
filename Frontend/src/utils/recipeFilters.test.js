import { describe, expect, it } from 'vitest';
import { filterRecipes, getRecipeFilterOptions } from './recipeFilters';

const recipes = [
  {
    strMeal: 'Chickpea bowl',
    category: 'Dinner',
    cuisine: 'Indian',
    dietaryTags: ['vegetarian', 'vegan'],
    prepTimeMinutes: 10,
    cookTimeMinutes: 15,
    nutritionPerServing: { protein: 22, calories: 410 },
    ingredients: [{ name: 'Chickpeas', quantity: '1 cup' }],
  },
  {
    strMeal: 'Grilled fish',
    category: 'Dinner',
    cuisine: 'Mediterranean',
    dietaryTags: ['non-vegetarian'],
    prepTimeMinutes: 10,
    cookTimeMinutes: 25,
    nutritionPerServing: { protein: 24, calories: 520 },
    ingredients: [{ name: 'Fish', quantity: '200 g' }],
  },
];

describe('recipeFilters', () => {
  it('searches recipe names and structured ingredients', () => {
    expect(filterRecipes(recipes, {
      query: 'chickpeas',
      category: '',
      cuisine: '',
      dietaryTag: '',
      maxMinutes: '',
    })).toEqual([recipes[0]]);
  });

  it('combines cuisine, dietary, and cooking-time filters', () => {
    expect(filterRecipes(recipes, {
      query: '',
      category: 'Dinner',
      cuisine: 'Indian',
      dietaryTag: 'vegan',
      maxMinutes: '30',
      minProtein: '20',
      maxCalories: '450',
    })).toEqual([recipes[0]]);
  });

  it('applies the selected dietary preference using ingredients instead of recipe titles', () => {
    const hiddenFishStock = {
      strMeal: 'Garden soup',
      ingredients: [{ name: 'Vegetables' }, { name: 'Fish stock' }],
    };
    const noIngredientDetails = { strMeal: 'Mystery dish', dietaryTags: ['vegetarian'] };
    const candidates = [...recipes, hiddenFishStock, noIngredientDetails];

    expect(filterRecipes(candidates, {
      query: '',
      dietaryPreference: 'vegetarian',
    })).toEqual([recipes[0]]);
    expect(filterRecipes(candidates, {
      query: '',
      dietaryPreference: 'non-vegetarian',
    })).toEqual([recipes[1], hiddenFishStock]);
    expect(filterRecipes(candidates, {
      query: '',
      dietaryPreference: 'both',
    })).toEqual(candidates);
  });

  it('only exposes filter choices available in recipe metadata', () => {
    expect(getRecipeFilterOptions(recipes)).toEqual({
      categories: ['Dinner'],
      cuisines: ['Indian', 'Mediterranean'],
      dietaryTags: ['non-vegetarian', 'vegan', 'vegetarian'],
      hasCookingTime: true,
      hasNutrition: true,
    });
  });
});
