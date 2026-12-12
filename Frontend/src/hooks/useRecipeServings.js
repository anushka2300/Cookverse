import { useState } from 'react';
import { getServingsCount } from '../utils/recipeScaling';

/** Selected servings for a recipe, plus the factor used to scale quantities. Remount (key) to reset. */
export default function useRecipeServings(recipe) {
  const originalServings = getServingsCount(recipe);
  const [servings, setServings] = useState(originalServings);
  return { servings, setServings, servingFactor: servings / originalServings };
}
