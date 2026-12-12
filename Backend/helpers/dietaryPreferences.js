
const VALID_PREFERENCES = new Set([
  "both",
  "vegetarian",
  "non-vegetarian",
]);

const ANIMAL_INGREDIENT_PATTERNS = [
  /\b(?:beef|pork|chicken|turkey|duck|lamb|mutton|goat|veal|venison|bison|meat|poultry)\b/i,
  /\b(?:bacon|ham|sausage|salami|pepperoni|prosciutto|lard|tallow|suet)\b/i,
  /\b(?:fish|salmon|tuna|anchov(?:y|ies)|sardines?|cod|haddock|halibut|pollock|tilapia|trout|mackerel|snapper|catfish|carp|bass)\b/i,
  /\b(?:shrimp|prawns?|crabs?|lobsters?|oysters?|mussels?|clams?|squids?|octopus|shellfish|seafood)\b/i,
  /\b(?:fish sauce|oyster sauce|shrimp paste|worcestershire|caesar dressing|gelatin|gelatine|bone broth|bone marrow|meat extract|animal rennet)\b/i,
];

const STOCK_PATTERN =
  /\b(?:stock|broth|bouillon|dashi)\b/i;

const VEGETARIAN_STOCK_PATTERN =
  /\b(?:vegetable|mushroom|kombu|seaweed|plant[- ]based|vegan)\b/i;

const EGG_PATTERN = /\b(?:egg|eggs|albumen)\b/i;

function normalizeDietaryPreference(value) {
  const preference =
    typeof value === "string"
      ? value.trim().toLowerCase()
      : "";

  if (!preference) return "both";

  return VALID_PREFERENCES.has(preference)
    ? preference
    : null;
}

function getIngredientLabel(ingredient) {
  if (typeof ingredient === "string") {
    const separator = ingredient.indexOf(" - ");

    return (
      separator < 0
        ? ingredient
        : ingredient.slice(0, separator)
    ).trim();
  }

  return typeof ingredient?.name === "string"
    ? ingredient.name.trim()
    : "";
}

function findNonVegetarianIngredients(ingredients) {
  if (!Array.isArray(ingredients)) return [];

  return ingredients
    .map(getIngredientLabel)
    .filter((name) => {
      if (!name) return false;

      // Avoid classifying plant-based meat as animal meat
      if (/\bplant[- ]based meat\b/i.test(name)) {
        return false;
      }

      // Eggs count as non-vegetarian, as most Indian vegetarians expect.
      if (EGG_PATTERN.test(name)) return true;

      if (
        ANIMAL_INGREDIENT_PATTERNS.some((pattern) =>
          pattern.test(name)
        )
      ) {
        return true;
      }

      return (
        STOCK_PATTERN.test(name) &&
        !VEGETARIAN_STOCK_PATTERN.test(name)
      );
    });
}

function classifyRecipe(ingredients) {
  if (!Array.isArray(ingredients) || ingredients.length === 0) {
    return {
      type: "unknown",
      nonVegetarianIngredients: [],
    };
  }

  const nonVegetarianIngredients =
    findNonVegetarianIngredients(ingredients);

  return {
    type: nonVegetarianIngredients.length
      ? "non-vegetarian"
      : "vegetarian",
    nonVegetarianIngredients,
  };
}

function matchesDietaryPreference(ingredients, preference) {
  const normalizedPreference =
    normalizeDietaryPreference(preference);

  if (!normalizedPreference) return false;

  if (normalizedPreference === "both") return true;

  const classification = classifyRecipe(ingredients);

  if (classification.type === "unknown") return false;

  return classification.type === normalizedPreference;
}

module.exports = {
  EGG_PATTERN,
  classifyRecipe,
  findNonVegetarianIngredients,
  matchesDietaryPreference,
  normalizeDietaryPreference,
};
