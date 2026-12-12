import { describe, expect, it } from 'vitest';
import { getRecipeDietaryType, matchesDietaryPreference } from './dietaryPreferences';

describe('dietaryPreferences', () => {
  it('classifies by recipe ingredients, including animal-based stocks and sauces', () => {
    const vegetarianRecipe = { ingredients: [{ name: 'Paneer' }, { name: 'Vegetable broth' }] };
    const hiddenMeatRecipe = { ingredients: [{ name: 'Tomato sauce' }, { name: 'Chicken bouillon' }] };

    expect(getRecipeDietaryType(vegetarianRecipe)).toBe('vegetarian');
    expect(matchesDietaryPreference(vegetarianRecipe, 'vegetarian')).toBe(true);
    expect(matchesDietaryPreference(hiddenMeatRecipe, 'vegetarian')).toBe(false);
    expect(matchesDietaryPreference(hiddenMeatRecipe, 'non-vegetarian')).toBe(true);
    expect(matchesDietaryPreference(vegetarianRecipe, 'non-vegetarian')).toBe(false);
    expect(matchesDietaryPreference({}, 'vegetarian')).toBe(false);
  });

  it('treats eggs as non-vegetarian but not eggplant, eggless items or plant-based meat', () => {
    expect(getRecipeDietaryType({ ingredients: [{ name: 'Eggs' }, { name: 'Onion' }] })).toBe('non-vegetarian');
    expect(getRecipeDietaryType({
      ingredients: [{ name: 'Eggplant' }, { name: 'Eggless mayonnaise' }, { name: 'Plant-based meat' }],
    })).toBe('vegetarian');
  });
});
