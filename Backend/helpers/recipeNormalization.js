const { parseQuantity } = require("./nutritionCalculation");
const {
  classifyRecipe,
  findNonVegetarianIngredients,
  matchesDietaryPreference,
} = require("./dietaryPreferences");

const DIFFICULTIES = ["Easy", "Medium", "Hard"];
const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack"];
const CONFIDENCE_LEVELS = ["high", "medium", "low"];

function parseIngredients(ingredientList) {
  if (!Array.isArray(ingredientList)) return [];

  return ingredientList.map((item) => {
    if (typeof item === "string") {
      const separator = item.indexOf(" - ");
      return {
        name: (separator < 0 ? item : item.slice(0, separator)).trim(),
        quantity: separator < 0 ? "" : item.slice(separator + 3).trim(),
      };
    }

    return {
      name: typeof item?.name === "string" ? item.name.trim() : "",
      quantity: item?.quantity == null ? "" : String(item.quantity).trim(),
      ...(typeof item?.unit === "string" && item.unit.trim() ? { unit: item.unit.trim() } : {}),
      ...(Number.isFinite(Number(item?.packageWeightGrams)) && Number(item.packageWeightGrams) > 0
        ? { packageWeightGrams: Number(item.packageWeightGrams) }
        : {}),
      ...(Number.isFinite(Number(item?.weightGrams)) && Number(item.weightGrams) > 0
        ? { weightGrams: Number(item.weightGrams) }
        : {}),
    };
  });
}

function hasMeasurableIngredients(ingredients) {
  return ingredients.length > 0 && ingredients.every((ingredient) => {
    const quantity = parseQuantity(ingredient);
    return ingredient.name && quantity && !quantity.inferredUnit;
  });
}

function getOptionalPositiveNumber(value, maximum = 1440) {
  if (value == null || value === "") return undefined;
  const number = Number(value);
  return Number.isFinite(number) && number > 0 && number <= maximum ? number : undefined;
}

function cleanText(value, maxLength = 500) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function cleanStringList(value, maxItems, maxLength = 300) {
  return Array.isArray(value)
    ? value.map((item) => cleanText(item, maxLength)).filter(Boolean).slice(0, maxItems)
    : [];
}

function pickOption(value, options) {
  const text = cleanText(value).toLowerCase();
  return options.find((option) => option.toLowerCase() === text) || "";
}

function cleanSubstitutions(value, dietaryPreference = "both") {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => ({
      ingredient: cleanText(item?.ingredient, 80),
      alternative: cleanText(item?.alternative, 80),
      quantityNote: cleanText(item?.quantityNote, 200),
      impact: cleanText(item?.impact, 200),
    }))
    .filter((item) => item.ingredient && item.alternative)
    .filter((item) => dietaryPreference !== "vegetarian"
      || findNonVegetarianIngredients([item.alternative]).length === 0)
    .slice(0, 4);
}

/**
 * Validates and cleans an AI-generated recipe. Returns { recipe } when usable,
 * or { status, message, ingredientsToReview? } describing why it was rejected.
 */
function normalizeAIRecipe(raw, dietaryPreference) {
  const name = cleanText(raw?.name, 120);
  const steps = Array.isArray(raw?.steps) ? raw.steps : null;
  if (!name || !Array.isArray(raw?.ingredients) || !steps || steps.length === 0
    || steps.some((step) => typeof step !== "string" || !step.trim())) {
    return { status: 502, message: "The AI returned an incomplete recipe. Please try again." };
  }

  const ingredients = parseIngredients(raw.ingredients);
  if (!hasMeasurableIngredients(ingredients)) {
    return {
      status: 422,
      message: "The generated recipe is missing measurable ingredient quantities or units. Please generate it again.",
    };
  }

  const classification = classifyRecipe(ingredients);
  if (!matchesDietaryPreference(ingredients, dietaryPreference)) {
    return {
      status: 422,
      message: `The generated ingredients do not meet the ${dietaryPreference} preference. Please try again.`,
      ingredientsToReview: classification.nonVegetarianIngredients,
    };
  }

  return {
    recipe: {
      name,
      description: cleanText(raw.description),
      cuisine: cleanText(raw.cuisine, 60),
      mealType: pickOption(raw.mealType, MEAL_TYPES),
      difficulty: pickOption(raw.difficulty, DIFFICULTIES) || cleanText(raw.difficulty, 30),
      prepTimeMinutes: getOptionalPositiveNumber(raw.prepTimeMinutes),
      cookTimeMinutes: getOptionalPositiveNumber(raw.cookTimeMinutes),
      servings: cleanText(raw.servings, 60),
      servingsCount: getOptionalPositiveNumber(raw.servingsCount, 50),
      ingredients,
      steps: steps.map((step) => step.trim()),
      tips: cleanStringList(raw.tips, 4),
      substitutions: cleanSubstitutions(raw.substitutions, dietaryPreference),
      dietaryTags: [classification.type],
      dietaryPreference,
      isAIGenerated: true,
    },
  };
}

function normalizeConfidence(value) {
  return CONFIDENCE_LEVELS.includes(value) ? value : "medium";
}

module.exports = {
  DIFFICULTIES,
  MEAL_TYPES,
  cleanStringList,
  cleanSubstitutions,
  cleanText,
  getOptionalPositiveNumber,
  hasMeasurableIngredients,
  normalizeAIRecipe,
  normalizeConfidence,
  parseIngredients,
};
