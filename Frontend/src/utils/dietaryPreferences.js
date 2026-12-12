const NON_VEGETARIAN_PATTERNS = [
  /\b(?:beef|pork|chicken|poultry|turkey|duck|lamb|mutton|goat|veal|venison|bison|meat)\b/i,
  /\b(?:bacon|ham|sausage|salami|pepperoni|prosciutto|lard|tallow|suet)\b/i,
  /\b(?:fish|salmon|tuna|anchov(?:y|ies)|sardines?|cod|haddock|halibut|pollock|tilapia|trout|mackerel|snapper|catfish|carp|bass|shrimp|prawns?|crabs?|lobsters?|oysters?|mussels?|clams?|squids?|octopus|shellfish|seafood)\b/i,
  /\b(?:fish sauce|oyster sauce|shrimp paste|worcestershire|caesar dressing|gelatin|gelatine|bone broth|bone marrow|meat extract|animal rennet)\b/i,
];

// Eggs count as non-vegetarian, matching the backend.
const EGG_PATTERN = /\b(?:egg|eggs|albumen)\b/i;
const PLANT_BASED_MEAT_PATTERN = /\bplant[- ]based meat\b/i;
const STOCK_PATTERN = /\b(?:stock|broth|bouillon|dashi)\b/i;
const VEGETARIAN_STOCK_PATTERN = /\b(?:vegetable|mushroom|kombu|seaweed|plant[- ]based|vegan)\b/i;

export function getRecipeIngredients(recipe) {
  if (!Array.isArray(recipe?.ingredients)) return [];
  return recipe.ingredients.map((ingredient) => {
    if (typeof ingredient === 'string') {
      const separator = ingredient.indexOf(' - ');
      return (separator < 0 ? ingredient : ingredient.slice(0, separator)).trim();
    }
    return typeof ingredient?.name === 'string' ? ingredient.name.trim() : '';
  }).filter(Boolean);
}

export function getNonVegetarianIngredients(recipe) {
  return getRecipeIngredients(recipe).filter((name) => (
    !PLANT_BASED_MEAT_PATTERN.test(name) && (
      EGG_PATTERN.test(name)
      || NON_VEGETARIAN_PATTERNS.some((pattern) => pattern.test(name))
      || (STOCK_PATTERN.test(name) && !VEGETARIAN_STOCK_PATTERN.test(name))
    )
  ));
}

export function getRecipeDietaryType(recipe) {
  const ingredients = getRecipeIngredients(recipe);
  if (!ingredients.length) {
    return 'unclassified';
  }
  return getNonVegetarianIngredients(recipe).length ? 'non-vegetarian' : 'vegetarian';
}

export function matchesDietaryPreference(recipe, preference = 'both') {
  if (preference === 'both') return true;
  const ingredients = getRecipeIngredients(recipe);
  if (!ingredients.length) return false;
  return getRecipeDietaryType(recipe) === preference;
}
