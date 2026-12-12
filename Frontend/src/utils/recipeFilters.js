import { matchesDietaryPreference } from './dietaryPreferences';

function getDietaryTags(dish) {
  if (Array.isArray(dish.dietaryTags)) {
    return dish.dietaryTags
      .filter((tag) => typeof tag === 'string')
      .map((tag) => tag.toLowerCase());
  }
  return [];
}

function hasCalculatedNutrition(nutrition) {
  return nutrition
    && Number.isFinite(Number(nutrition.calories))
    && Number.isFinite(Number(nutrition.protein));
}

export function getRecipeFilterOptions(recipes) {
  const categories = new Set();
  const cuisines = new Set();
  const dietaryTags = new Set();
  let hasCookingTime = false;
  let hasNutrition = false;

  recipes.forEach((dish) => {
    const category = dish.category || dish.strCategory;
    const cuisine = dish.cuisine || dish.strArea;
    if (category) categories.add(category);
    if (cuisine) cuisines.add(cuisine);
    getDietaryTags(dish).forEach((tag) => dietaryTags.add(tag));
    if ((dish.prepTimeMinutes != null && Number.isFinite(Number(dish.prepTimeMinutes)))
      || (dish.cookTimeMinutes != null && Number.isFinite(Number(dish.cookTimeMinutes)))) {
      hasCookingTime = true;
    }
    if (hasCalculatedNutrition(dish.nutritionPerServing)) hasNutrition = true;
  });

  return {
    categories: [...categories].sort(),
    cuisines: [...cuisines].sort(),
    dietaryTags: [...dietaryTags].sort(),
    hasCookingTime,
    hasNutrition,
  };
}

export function filterRecipes(recipes, filters) {
  const query = filters.query.trim().toLowerCase();

  return recipes.filter((dish) => {
    const ingredients = Array.isArray(dish.ingredients)
      ? dish.ingredients.map((ingredient) => (
        typeof ingredient === 'string'
          ? ingredient
          : `${ingredient?.name || ''} ${ingredient?.quantity || ''}`
      ))
      : [];
    const searchableText = [dish.strMeal, ...ingredients].join(' ').toLowerCase();
    const category = dish.category || dish.strCategory;
    const cuisine = dish.cuisine || dish.strArea;
    const cookingTime = Number(dish.prepTimeMinutes || 0) + Number(dish.cookTimeMinutes || 0);
    const nutrition = dish.nutritionPerServing;

    return (!query || searchableText.includes(query))
      && (!filters.category || category === filters.category)
      && (!filters.cuisine || cuisine === filters.cuisine)
      && (!filters.dietaryTag || getDietaryTags(dish).includes(filters.dietaryTag))
      && matchesDietaryPreference(dish, filters.dietaryPreference || 'both')
      && (!filters.maxMinutes || (cookingTime > 0 && cookingTime <= Number(filters.maxMinutes)))
        && (!filters.minProtein || (hasCalculatedNutrition(nutrition) && Number(nutrition.protein) >= Number(filters.minProtein)))
        && (!filters.maxCalories || (hasCalculatedNutrition(nutrition) && Number(nutrition.calories) <= Number(filters.maxCalories)));
  });
}
