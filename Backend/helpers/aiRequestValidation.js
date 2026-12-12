const { normalizeDietaryPreference } = require("./dietaryPreferences");
const { DIFFICULTIES, MEAL_TYPES } = require("./recipeNormalization");

const MAX_INGREDIENTS = 30;
const MAX_NAME_LENGTH = 60;
const EQUIPMENT_OPTIONS = ["stovetop", "oven", "microwave", "air fryer", "pressure cooker", "blender"];
// Names reach the AI prompt, so only plain food-name characters are allowed.
const SAFE_NAME_PATTERN = /^[\p{L}\p{N}][\p{L}\p{N} '\-(),&.]*$/u;

function cleanName(value) {
  if (typeof value !== "string" || /\p{Cc}/u.test(value)) return null;
  const name = value.replace(/ +/g, " ").trim();
  if (!name || name.length > MAX_NAME_LENGTH || !SAFE_NAME_PATTERN.test(name)) return null;
  return name;
}

function optionalInteger(value, min, max) {
  if (value == null || value === "") return { value: undefined };
  const number = Number(value);
  return Number.isInteger(number) && number >= min && number <= max
    ? { value: number }
    : { error: true };
}

/** Validates POST /ai/recipes/suggest. Returns { value } or { error }. */
function validateSuggestRequest(body = {}) {
  const dietaryPreference = normalizeDietaryPreference(body.dietaryPreference);
  if (!dietaryPreference) return { error: "Choose vegetarian, non-vegetarian, or both" };

  if (!Array.isArray(body.ingredients) || body.ingredients.length === 0) {
    return { error: "Add at least one ingredient" };
  }
  if (body.ingredients.length > MAX_INGREDIENTS) {
    return { error: `Use up to ${MAX_INGREDIENTS} ingredients` };
  }
  const ingredients = [];
  for (const item of body.ingredients) {
    const name = cleanName(item);
    if (!name) return { error: "Ingredient names must be short, plain text" };
    if (!ingredients.some((existing) => existing.toLowerCase() === name.toLowerCase())) {
      ingredients.push(name);
    }
  }

  const filters = body.filters || {};
  const mealType = filters.mealType ? String(filters.mealType).toLowerCase() : "";
  if (mealType && !MEAL_TYPES.includes(mealType)) return { error: "Choose a valid meal type" };

  const difficulty = filters.difficulty || "";
  if (difficulty && !DIFFICULTIES.includes(difficulty)) return { error: "Choose a valid difficulty" };

  const maxMinutes = optionalInteger(filters.maxMinutes, 5, 240);
  if (maxMinutes.error) return { error: "Total time must be between 5 and 240 minutes" };

  const servings = optionalInteger(filters.servings, 1, 12);
  if (servings.error) return { error: "Servings must be between 1 and 12" };

  let cuisine = "";
  if (filters.cuisine) {
    cuisine = cleanName(filters.cuisine);
    if (!cuisine) return { error: "Choose a valid cuisine" };
  }

  const equipment = Array.isArray(filters.equipment) ? filters.equipment : [];
  if (equipment.some((item) => !EQUIPMENT_OPTIONS.includes(item))) {
    return { error: "Choose valid cooking equipment" };
  }

  return {
    value: {
      dietaryPreference,
      ingredients,
      filters: {
        mealType,
        difficulty,
        cuisine,
        maxMinutes: maxMinutes.value,
        servings: servings.value,
        equipment: [...new Set(equipment)],
      },
    },
  };
}

/** Validates POST /ai/recipes/from-name. Returns { value } or { error }. */
function validateDishNameRequest(body = {}) {
  const dietaryPreference = normalizeDietaryPreference(body.dietaryPreference);
  if (!dietaryPreference) return { error: "Choose vegetarian, non-vegetarian, or both" };
  const dishName = cleanName(body.dishName);
  if (!dishName) return { error: "Enter a dish name using letters and numbers (up to 60 characters)" };
  return { value: { dishName, dietaryPreference } };
}

module.exports = {
  EQUIPMENT_OPTIONS,
  MAX_INGREDIENTS,
  cleanName,
  validateDishNameRequest,
  validateSuggestRequest,
};
