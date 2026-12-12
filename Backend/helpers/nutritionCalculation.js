const ingredientConversions = require("./ingredientConversions");

const NUTRIENTS = [
  { key: "calories", label: "Calories", unit: "kcal", fdcId: 1008 },
  { key: "protein", label: "Protein", unit: "g", fdcId: 1003 },
  { key: "carbohydrates", label: "Carbohydrates", unit: "g", fdcId: 1005 },
  { key: "fat", label: "Total fat", unit: "g", fdcId: 1004 },
  { key: "fiber", label: "Dietary fiber", unit: "g", fdcId: 1079 },
  { key: "sugar", label: "Sugar", unit: "g", fdcId: 2000 },
  { key: "sodium", label: "Sodium", unit: "mg", fdcId: 1093, optional: true },
];

const CORE_NUTRIENTS = NUTRIENTS.filter((nutrient) => !nutrient.optional);
const MASS_FACTORS = {
  g: 1,
  gram: 1,
  kg: 1000,
  kilogram: 1000,
  mg: 0.001,
  milligram: 0.001,
  oz: 28.349523125,
  ounce: 28.349523125,
  lb: 453.59237,
  pound: 453.59237,
};

const UNIT_ALIASES = {
  gm: "g",
  grams: "g",
  kilograms: "kg",
  milligrams: "mg",
  ounces: "oz",
  lbs: "lb",
  pounds: "lb",
  cups: "cup",
  c: "cup",
  tbsp: "tablespoon",
  tbs: "tablespoon",
  tablespoons: "tablespoon",
  tsp: "teaspoon",
  teaspoons: "teaspoon",
  ml: "milliliter",
  milliliters: "milliliter",
  millilitres: "milliliter",
  l: "liter",
  liters: "liter",
  litres: "liter",
  "fl oz": "fluid ounce",
  "fluid oz": "fluid ounce",
  floz: "fluid ounce",
  pieces: "piece",
  items: "piece",
  eggs: "egg",
  cloves: "clove",
  slices: "slice",
  sheets: "sheet",
  leaves: "leaf",
  cans: "can",
  packages: "package",
  packets: "packet",
  bunches: "bunch",
  pinches: "pinch",
  dashes: "dash",
  "fluid ounce": "fluid ounce",
  "fluid ounces": "fluid ounce",
  "large eggs": "large egg",
};

const KNOWN_UNITS = new Set([
  ...Object.keys(MASS_FACTORS),
  ...Object.keys(UNIT_ALIASES),
  ...Object.values(UNIT_ALIASES),
  "cup", "tablespoon", "teaspoon", "milliliter", "liter", "piece",
  "clove", "slice", "sheet", "leaf", "can", "package", "packet",
  "bag", "box", "jar", "bunch", "pinch", "dash", "fluid ounce",
  ...ingredientConversions.flatMap((conversion) => Object.keys(conversion.gramsPerUnit)),
]);

const PREPARATION_WORDS = new Set([
  "chopped", "minced", "grated", "dried", "canned", "crushed", "ground",
  "fresh", "raw", "cooked", "drained", "peeled", "shredded", "sliced",
  "diced", "powdered",
]);
// Words that mark a prepared or processed product. If the USDA record has one of
// these and the ingredient name does not, it is a different food ("Bread, potato" for "potato").
const PROCESSED_FOOD_WORDS = new Set([
  "bread", "bun", "roll", "cake", "pie", "pastry", "muffin", "cookie", "cracker", "chip", "crisp",
  "fries", "soup", "salad", "sandwich", "pizza", "sauce", "gravy", "juice", "drink", "beverage",
  "candy", "snack", "cereal", "pancake", "waffle", "pudding", "casserole", "stew", "dish", "babyfood",
  "flour", "starch", "puff", "dehydrated", "frozen", "fried", "mashed", "baked",
]);

const CONVERSION_DESCRIPTOR_WORDS = new Set([
  ...PREPARATION_WORDS,
  "clove", "piece", "item",
]);

const FOOD_SEARCH_ALIASES = [
  { match: ["crushed tomato", "diced tomato"], terms: ["tomato", "canned tomato"] },
  { match: ["tomato paste", "tomato puree"], terms: ["tomato paste canned", "tomato"] },
  { match: ["parmesan", "parmigiano reggiano"], terms: ["cheese parmesan", "parmesan cheese"] },
  { match: ["lasagna noodle", "lasagne noodle"], terms: ["pasta cooked", "pasta dry"] },
  { match: ["black pepper"], terms: ["pepper black"] },
  { match: ["oregano"], terms: ["oregano dried"] },
  { match: ["basil"], terms: ["basil dried", "basil fresh"] },
];

const foodCache = new Map();
const foodSearchCache = new Map();
const foodDetailsCache = new Map();
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const FDC_REQUEST_LIMIT = 900;
const FDC_REQUEST_WINDOW_MS = 60 * 60 * 1000;
let fdcRequestCount = 0;
let fdcWindowStartedAt = Date.now();

const UNICODE_FRACTIONS = {
  "¼": 0.25,
  "½": 0.5,
  "¾": 0.75,
  "⅓": 1 / 3,
  "⅔": 2 / 3,
  "⅛": 0.125,
  "⅜": 0.375,
  "⅝": 0.625,
  "⅞": 0.875,
};

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function singularize(word) {
  if (word.endsWith("ies") && word.length > 4) return `${word.slice(0, -3)}y`;
  if (word.endsWith("oes") && word.length > 4) return word.slice(0, -2);
  if (word.endsWith("s") && !word.endsWith("ss") && word.length > 3) return word.slice(0, -1);
  return word;
}

function normalizeUnit(value) {
  const unit = normalizeText(value);
  return UNIT_ALIASES[unit] || unit;
}

function parseAmount(value) {
  const text = String(value).trim();
  const unicodeFraction = text.match(/^(\d+)?\s*([¼½¾⅓⅔⅛⅜⅝⅞])$/);
  if (unicodeFraction) {
    return Number(unicodeFraction[1] || 0) + UNICODE_FRACTIONS[unicodeFraction[2]];
  }

  const mixed = text.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixed) {
    const denominator = Number(mixed[3]);
    return denominator ? Number(mixed[1]) + Number(mixed[2]) / denominator : null;
  }

  const fraction = text.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (fraction) {
    const denominator = Number(fraction[2]);
    return denominator ? Number(fraction[1]) / denominator : null;
  }

  const amount = Number(text);
  return Number.isFinite(amount) ? amount : null;
}

function parseIngredient(input) {
  if (typeof input === "string") {
    const separator = input.indexOf(" - ");
    if (separator < 0) {
      return { name: input.trim(), quantity: "", unit: "", weightGrams: null, packageWeightGrams: null };
    }
    return {
      name: input.slice(0, separator).trim(),
      quantity: input.slice(separator + 3).trim(),
      unit: "",
      weightGrams: null,
      packageWeightGrams: null,
    };
  }

  if (!input || typeof input !== "object") {
    return { name: "", quantity: "", unit: "", weightGrams: null, packageWeightGrams: null };
  }

  return {
    name: typeof input.name === "string" ? input.name.trim() : "",
    quantity: input.quantity == null ? "" : input.quantity.toString().trim(),
    unit: typeof input.unit === "string" ? input.unit.trim() : "",
    weightGrams: input.weightGrams ?? input.userWeightGrams ?? null,
    packageWeightGrams: input.packageWeightGrams ?? null,
  };
}

function findIngredientConversion(name) {
  const normalizeConversionName = (value) => normalizeText(value)
    .split(" ")
    .filter((token) => token && !CONVERSION_DESCRIPTOR_WORDS.has(token))
    .map(singularize)
    .join(" ");
  const normalizedName = normalizeConversionName(name);
  return ingredientConversions
    .flatMap((conversion) => conversion.ingredients.map((alias) => ({
      conversion,
      alias: normalizeConversionName(alias),
    })))
    .filter(({ alias }) => normalizedName === alias)
    .sort((first, second) => second.alias.length - first.alias.length)[0]?.conversion || null;
}

function parseQuantity(ingredient) {
  const parsed = parseIngredient(ingredient);
  const raw = [parsed.quantity, parsed.unit].filter(Boolean).join(" ").trim();
  const match = raw.match(/^(\d+\s+\d+\s*\/\s*\d+|\d+\s*\/\s*\d+|\d+(?:\.\d+)?|\d+\s*[¼½¾⅓⅔⅛⅜⅝⅞]|[¼½¾⅓⅔⅛⅝⅞])\s*([a-zA-Z]+(?:\s+[a-zA-Z]+)?)?(?:\s.*)?$/);

  if (!match) {
    if (!raw && findIngredientConversion(parsed.name)?.gramsPerUnit.piece) {
      return { amount: 1, unit: "piece", inferredUnit: true };
    }
    return null;
  }

  const amount = parseAmount(match[1]);
  const unitText = match[2] || parsed.unit;
  let unit = normalizeUnit(unitText);
  if (!KNOWN_UNITS.has(unit) && unit.includes(" ")) {
    unit = normalizeUnit(unit.split(" ")[0]);
  }
  if (!Number.isFinite(amount) || amount <= 0) return null;

  if (!unit) {
    if (findIngredientConversion(parsed.name)?.gramsPerUnit.piece) {
      return { amount, unit: "piece", inferredUnit: true };
    }
    return null;
  }

  return { amount, unit };
}

function getPortionWeightGrams(food, amount, unit) {
  const portions = Array.isArray(food.foodPortions) ? food.foodPortions : [];
  const normalizedUnit = normalizeText(unit);
  const portion = portions.find((candidate) => {
    const labels = [
      candidate.measureUnit?.name,
      candidate.measureUnit?.abbreviation,
      candidate.modifier,
      candidate.portionDescription,
    ].filter(Boolean).map((label) => normalizeUnit(normalizeText(label)));
    return labels.some((label) => (
      label === normalizedUnit
      || label.split(" ").includes(normalizedUnit)
      || label.includes(normalizedUnit)
    ));
  });

  if (!portion) return null;
  const portionAmount = Number(portion.amount);
  const gramWeight = Number(portion.gramWeight);
  if (!Number.isFinite(portionAmount) || portionAmount <= 0
    || !Number.isFinite(gramWeight) || gramWeight <= 0) {
    return null;
  }
  return amount / portionAmount * gramWeight;
}

function positiveNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}

function resolveIngredientWeight(food, ingredient) {
  const parsed = parseIngredient(ingredient);
  const explicitWeight = positiveNumber(parsed.weightGrams);
  if (explicitWeight) {
    return {
      grams: explicitWeight,
      source: "user-provided weight",
      estimated: false,
      audit: { type: "user-weight-override", grams: explicitWeight },
    };
  }

  const quantity = parseQuantity(parsed);
  if (!quantity) return null;

  const packageWeight = positiveNumber(parsed.packageWeightGrams);
  if (packageWeight) {
    const packageUnits = new Set(["can", "package", "packet", "bag", "box", "jar"]);
    if (packageUnits.has(quantity.unit)) {
      const grams = quantity.amount * packageWeight;
      return {
        grams,
        source: "user-provided package weight",
        estimated: false,
        audit: { type: "package-weight-override", packageWeightGrams: packageWeight },
      };
    }
  }

  if (MASS_FACTORS[quantity.unit]) {
    return {
      grams: quantity.amount * MASS_FACTORS[quantity.unit],
      source: "measured mass",
      estimated: false,
      audit: null,
    };
  }

  const volumeAmount = quantity.unit === "liter" ? quantity.amount * 1000 : quantity.amount;
  const volumeUnit = quantity.unit === "liter" ? "milliliter" : quantity.unit;
  const portionGrams = getPortionWeightGrams(food, volumeAmount, volumeUnit);
  if (portionGrams) {
    return {
      grams: portionGrams,
      source: "USDA food portion",
      estimated: false,
      audit: null,
    };
  }

  const conversion = findIngredientConversion(parsed.name);
  const gramsPerUnit = conversion?.gramsPerUnit[quantity.unit];
  if (Number.isFinite(gramsPerUnit) && gramsPerUnit > 0) {
    const grams = quantity.amount * gramsPerUnit;
    return {
      grams,
      source: "ingredient-specific conversion estimate",
      estimated: true,
      audit: {
        type: "ingredient-specific-conversion",
        unit: quantity.unit,
        gramsPerUnit,
        amount: quantity.amount,
      },
    };
  }

  return null;
}

function getIngredientWeightGrams(food, ingredient) {
  return resolveIngredientWeight(food, ingredient)?.grams ?? null;
}

function getNutrientValue(food, nutrientDefinition) {
  const nutrients = Array.isArray(food.foodNutrients) ? food.foodNutrients : [];
  const entry = nutrients.find((item) => Number(item.nutrient?.id ?? item.nutrientId) === nutrientDefinition.fdcId);
  if (!entry) return null;

  const amount = Number(entry.amount ?? entry.value);
  if (!Number.isFinite(amount)) return null;

  const unitName = (entry.nutrient?.unitName || entry.unitName || "").toLowerCase();
  if (nutrientDefinition.key === "calories" && unitName === "kj") return amount / 4.184;
  if (nutrientDefinition.key === "sodium" && unitName === "g") return amount * 1000;
  return amount;
}

function normalizedFoodTokens(value) {
  return normalizeText(value)
    .split(" ")
    .filter((token) => token && !PREPARATION_WORDS.has(token))
    .map(singularize);
}

function getFoodScore(food, query) {
  const targetTokens = [...new Set(normalizedFoodTokens(query))];
  const descriptionTokens = [...new Set(normalizedFoodTokens(food.description || ""))];
  const matchedTokens = targetTokens.filter((token) => descriptionTokens.includes(token)).length;
  const tokenCoverage = targetTokens.length ? matchedTokens / targetTokens.length : 0;
  const queryPreparation = normalizeText(query).split(" ")
    .filter((token) => PREPARATION_WORDS.has(token));
  const foodPreparation = normalizeText(food.description || "").split(" ")
    .filter((token) => PREPARATION_WORDS.has(token));
  const matchingPreparation = queryPreparation.filter((token) => foodPreparation.includes(token)).length;
  const preparationCoverage = queryPreparation.length ? matchingPreparation / queryPreparation.length : 0;
  const exactPhrase = normalizeText(food.description) === normalizeText(query) ? 1 : 0;
  // USDA descriptions read "Main food, qualifiers"; the query should name the main food.
  const primaryTokens = normalizedFoodTokens(String(food.description || "").split(",")[0]);
  const primaryCoverage = targetTokens.length
    ? targetTokens.filter((token) => primaryTokens.includes(token)).length / targetTokens.length
    : 0;
  const queryWords = new Set(normalizeText(query).split(" ").map(singularize));
  const processedMismatch = normalizeText(food.description || "").split(" ").map(singularize)
    .some((token) => PROCESSED_FOOD_WORDS.has(token) && !queryWords.has(token)) ? 1 : 0;
  const extraTokenPenalty = Math.max(0, descriptionTokens.length - targetTokens.length);
  const dataTypePriority = food.dataType === "Foundation" ? 3
    : food.dataType === "SR Legacy" ? 2
      : food.dataType === "Survey (FNDDS)" ? 1 : 0;
  const availableNutrients = CORE_NUTRIENTS.filter((nutrient) => getNutrientValue(food, nutrient) !== null).length;

  return {
    tokenCoverage,
    preparationCoverage,
    exactPhrase,
    primaryCoverage,
    processedMismatch,
    extraTokenPenalty,
    dataTypePriority,
    availableNutrients,
  };
}

function compareFoodScores(first, second, query) {
  const firstScore = getFoodScore(first, query);
  const secondScore = getFoodScore(second, query);
  const comparisons = [
    secondScore.tokenCoverage - firstScore.tokenCoverage,
    firstScore.processedMismatch - secondScore.processedMismatch,
    secondScore.primaryCoverage - firstScore.primaryCoverage,
    secondScore.preparationCoverage - firstScore.preparationCoverage,
    secondScore.exactPhrase - firstScore.exactPhrase,
    firstScore.extraTokenPenalty - secondScore.extraTokenPenalty,
    secondScore.dataTypePriority - firstScore.dataTypePriority,
    secondScore.availableNutrients - firstScore.availableNutrients,
  ];
  return comparisons.find((comparison) => comparison !== 0) || 0;
}

function getSearchTerms(name) {
  const normalized = normalizeText(name);
  const withoutPreparation = normalized.split(" ")
    .filter((token) => !PREPARATION_WORDS.has(token))
    .join(" ");
  const singular = withoutPreparation.split(" ").map(singularize).join(" ");
  const terms = [name.trim(), withoutPreparation, singular];

  for (const alias of FOOD_SEARCH_ALIASES) {
    if (alias.match.some((candidate) => normalized.includes(normalizeText(candidate)))) {
      terms.push(...alias.terms);
    }
  }

  return [...new Set(terms.map((term) => term.trim()).filter(Boolean))].slice(0, 5);
}

async function searchUSDAFoods(searchTerm, apiKey) {
  const cacheKey = normalizeText(searchTerm);
  const cached = foodSearchCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.foods;

  const searchUrl = new URL("https://api.nal.usda.gov/fdc/v1/foods/search");
  searchUrl.searchParams.set("api_key", apiKey);
  const response = await fetchWithTimeout(searchUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: searchTerm,
      dataType: ["Foundation", "SR Legacy", "Survey (FNDDS)"],
      pageSize: 10,
    }),
  });
  const searchResults = await response.json();
  const foods = Array.isArray(searchResults.foods) ? searchResults.foods : [];
  foodSearchCache.set(cacheKey, { foods, expiresAt: Date.now() + CACHE_TTL_MS });
  return foods;
}

async function getUSDAFoodDetails(fdcId, apiKey) {
  const cacheKey = String(fdcId);
  const cached = foodDetailsCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.food;

  const detailUrl = new URL(`https://api.nal.usda.gov/fdc/v1/food/${fdcId}`);
  detailUrl.searchParams.set("api_key", apiKey);
  const response = await fetchWithTimeout(detailUrl);
  const food = await response.json();
  foodDetailsCache.set(cacheKey, { food, expiresAt: Date.now() + CACHE_TTL_MS });
  return food;
}

function hasUsefulNutrients(food) {
  return CORE_NUTRIENTS.some((nutrient) => getNutrientValue(food, nutrient) !== null);
}

function scoreAgainstSearchTerm(food, ingredientName, searchTerm) {
  const score = getFoodScore(food, ingredientName);
  const searchTermScore = getFoodScore(food, searchTerm);
  return {
    ...score,
    tokenCoverage: Math.max(score.tokenCoverage, searchTermScore.tokenCoverage * 0.9),
  };
}

async function fetchFoodDetails(name, apiKey) {
  const cacheKey = normalizeText(name);
  const cached = foodCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.result;

  const candidates = [];
  for (const searchTerm of getSearchTerms(name)) {
    const foods = await searchUSDAFoods(searchTerm, apiKey);
    const relevantFoods = foods
      .filter((food) => getFoodScore(food, searchTerm).tokenCoverage >= 0.4)
      .sort((first, second) => compareFoodScores(first, second, searchTerm))
      .slice(0, 3);

    for (const searchFood of relevantFoods) {
      const food = await getUSDAFoodDetails(searchFood.fdcId, apiKey);
      if (!hasUsefulNutrients(food)) continue;

      const score = scoreAgainstSearchTerm(food, name, searchTerm);
      candidates.push({
        food,
        searchTerm,
        score,
        scoreValue: score.tokenCoverage * 100
          + score.primaryCoverage * 40
          - score.processedMismatch * 60
          + score.preparationCoverage * 8
          + score.exactPhrase * 5
          + score.dataTypePriority * 1
          + score.availableNutrients * 0.3
          - score.extraTokenPenalty * 1.5,
      });
    }

    const strongExactMatch = candidates.find((candidate) => (
      normalizeText(candidate.searchTerm) === normalizeText(name)
      && candidate.score.tokenCoverage === 1
      && candidate.score.availableNutrients === CORE_NUTRIENTS.length
    ));
    if (strongExactMatch) break;
  }

  candidates.sort((first, second) => second.scoreValue - first.scoreValue);
  const best = candidates[0];
  const result = best ? {
    food: best.food,
    searchTerm: best.searchTerm,
    fallbackUsed: normalizeText(best.searchTerm) !== normalizeText(name),
    matchScore: Math.round(best.score.tokenCoverage * 100),
    // Flag matches where USDA's main food differs from the ingredient so users can check them.
    lowConfidence: best.score.primaryCoverage < 1 || best.score.processedMismatch === 1,
  } : null;

  foodCache.set(cacheKey, { result, expiresAt: Date.now() + CACHE_TTL_MS });
  return result;
}

async function fetchWithTimeout(url, options = {}) {
  const now = Date.now();
  if (now - fdcWindowStartedAt >= FDC_REQUEST_WINDOW_MS) {
    fdcRequestCount = 0;
    fdcWindowStartedAt = now;
  }
  if (fdcRequestCount >= FDC_REQUEST_LIMIT) {
    const error = new Error("USDA request limit reached. Try again later.");
    error.status = 503;
    throw error;
  }
  fdcRequestCount += 1;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    if (!response.ok) {
      const error = new Error(`FoodData Central request failed (${response.status})`);
      error.status = response.status;
      throw error;
    }
    return response;
  } finally {
    clearTimeout(timeout);
  }
}

function round(value, digits = 1) {
  const factor = 10 ** digits;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function toNutrientTotals(totals, availableCounts, servings) {
  return Object.fromEntries(NUTRIENTS.map(({ key }) => [
    key,
    availableCounts[key] > 0 ? round(totals[key] / servings) : null,
  ]));
}

function markAllNutrientsMissing(target, index, ingredient) {
  NUTRIENTS.forEach(({ key }) => target.push({ index, ingredient, nutrient: key }));
}

async function calculateNutrition({
  ingredients,
  servings,
  selectedServings,
  ingredientSearchOverrides = {},
  apiKey = process.env.USDA_FDC_API_KEY,
  lookupFood = fetchFoodDetails,
}) {
  if (!apiKey) {
    const error = new Error("Nutrition service is not configured");
    error.status = 503;
    throw error;
  }
  if (!Array.isArray(ingredients) || ingredients.length === 0 || ingredients.length > 20) {
    const error = new Error("A recipe must have between 1 and 20 ingredients");
    error.status = 400;
    throw error;
  }
  if (!ingredientSearchOverrides || typeof ingredientSearchOverrides !== "object"
    || Array.isArray(ingredientSearchOverrides)) {
    const error = new Error("Ingredient match corrections must be an object");
    error.status = 400;
    throw error;
  }
  for (const [index, searchTerm] of Object.entries(ingredientSearchOverrides)) {
    if (!/^\d+$/.test(index) || Number(index) >= ingredients.length
      || typeof searchTerm !== "string" || !searchTerm.trim() || searchTerm.trim().length > 100) {
      const error = new Error("Ingredient match corrections must be valid search terms up to 100 characters");
      error.status = 400;
      throw error;
    }
  }

  const baseServings = Number.isInteger(Number(servings)) && Number(servings) > 0
    ? Number(servings)
    : 1;
  const requestedServings = Number.isInteger(Number(selectedServings))
    && Number(selectedServings) > 0
    && Number(selectedServings) <= 50
    ? Number(selectedServings)
    : null;
  if (!requestedServings) {
    const error = new Error("Servings must be a whole number between 1 and 50");
    error.status = 400;
    throw error;
  }

  const matchedIngredients = [];
  const partiallyMatchedIngredients = [];
  const unmatchedIngredients = [];
  const totals = Object.fromEntries(NUTRIENTS.map(({ key }) => [key, 0]));
  const availableCounts = Object.fromEntries(NUTRIENTS.map(({ key }) => [key, 0]));
  const missingNutrients = [];
  const auditTrail = {
    estimatedConversions: [],
    fallbackMatches: [],
    userWeightOverrides: [],
    manualIngredientMatches: [],
  };

  for (const [index, rawIngredient] of ingredients.entries()) {
    const ingredient = parseIngredient(rawIngredient);
    const quantity = parseQuantity(ingredient);
    const missingNutrientKeys = NUTRIENTS.map(({ key }) => key);
    if (!ingredient.name || ingredient.name.length > 100) {
      markAllNutrientsMissing(missingNutrients, index, ingredient.name || "Unnamed ingredient");
      unmatchedIngredients.push({
        index,
        name: ingredient.name || "Unnamed ingredient",
        reason: "A valid ingredient name is required",
        requiresWeightCorrection: false,
        missingNutrients: missingNutrientKeys,
      });
      continue;
    }

    if (!quantity && !positiveNumber(ingredient.weightGrams)) {
      markAllNutrientsMissing(missingNutrients, index, ingredient.name);
      unmatchedIngredients.push({
        index,
        name: ingredient.name,
        reason: "Add a measurable quantity and unit, or enter a weight in grams",
        requiresWeightCorrection: true,
        missingNutrients: missingNutrientKeys,
      });
      continue;
    }

    const manualSearchTerm = ingredientSearchOverrides[index]?.trim();
    const lookupResponse = await lookupFood(manualSearchTerm || ingredient.name, apiKey);
    const lookupResult = manualSearchTerm
      ? lookupResponse?.food
        ? { ...lookupResponse, manualSearchTerm }
        : lookupResponse
          ? {
            food: lookupResponse,
            searchTerm: manualSearchTerm,
            fallbackUsed: false,
            matchScore: 100,
            manualSearchTerm,
          }
          : null
      : lookupResponse;
    const food = lookupResult?.food || lookupResult;
    if (!food || !hasUsefulNutrients(food)) {
      markAllNutrientsMissing(missingNutrients, index, ingredient.name);
      if (manualSearchTerm) {
        auditTrail.manualIngredientMatches.push({
          index,
          ingredient: ingredient.name,
          searchTerm: manualSearchTerm,
          resolved: false,
        });
      }
      unmatchedIngredients.push({
        index,
        name: ingredient.name,
        reason: "No USDA food match with usable nutrition data was found",
        ...(manualSearchTerm ? { manualSearchTerm } : {}),
        requiresWeightCorrection: false,
        missingNutrients: missingNutrientKeys,
      });
      continue;
    }
    if (manualSearchTerm) {
      auditTrail.manualIngredientMatches.push({
        index,
        ingredient: ingredient.name,
        searchTerm: manualSearchTerm,
        foodDescription: food.description || ingredient.name,
        matchScore: lookupResult.matchScore ?? null,
        resolved: true,
      });
    }

    const weight = resolveIngredientWeight(food, ingredient);
    if (!weight || !Number.isFinite(weight.grams) || weight.grams <= 0) {
      markAllNutrientsMissing(missingNutrients, index, ingredient.name);
      unmatchedIngredients.push({
        index,
        name: ingredient.name,
        reason: `Could not reliably convert ${quantity?.unit || "the supplied quantity"} to grams; enter the ingredient weight`,
        requiresWeightCorrection: true,
        matchedFood: food.description,
        missingNutrients: missingNutrientKeys,
      });
      continue;
    }

    const ingredientValues = {};
    for (const nutrient of NUTRIENTS) {
      const valuePer100g = getNutrientValue(food, nutrient);
      ingredientValues[nutrient.key] = valuePer100g === null
        ? null
        : valuePer100g * weight.grams / 100;
      if (ingredientValues[nutrient.key] !== null) {
        totals[nutrient.key] += ingredientValues[nutrient.key];
        availableCounts[nutrient.key] += 1;
      } else {
        missingNutrients.push({ index, ingredient: ingredient.name, nutrient: nutrient.key });
      }
    }

    const missingForIngredient = NUTRIENTS
      .filter(({ key }) => ingredientValues[key] === null)
      .map(({ key }) => key);
    const missingCoreForIngredient = CORE_NUTRIENTS
      .filter(({ key }) => ingredientValues[key] === null)
      .map(({ key }) => key);
    const match = lookupResult?.food
      ? {
        searchTerm: lookupResult.searchTerm,
        fallbackUsed: lookupResult.fallbackUsed,
        matchScore: lookupResult.matchScore,
        lowConfidence: Boolean(lookupResult.lowConfidence) && !lookupResult.manualSearchTerm,
        ...(lookupResult.manualSearchTerm ? {
          userOverride: true,
          manualSearchTerm: lookupResult.manualSearchTerm,
        } : {}),
      }
      : { searchTerm: ingredient.name, fallbackUsed: false, matchScore: 100 };
    const matchedRecord = {
      index,
      name: ingredient.name,
      foodDescription: food.description || ingredient.name,
      grams: round(weight.grams, 2),
      weightSource: weight.source,
      estimated: weight.estimated || match.fallbackUsed || Boolean(match.userOverride) || Boolean(match.lowConfidence),
      match,
      missingNutrients: missingForIngredient,
    };

    if (weight.audit) {
      const audit = { index, ingredient: ingredient.name, grams: round(weight.grams, 2), ...weight.audit };
      if (weight.audit.type === "user-weight-override" || weight.audit.type === "package-weight-override") {
        auditTrail.userWeightOverrides.push(audit);
      } else {
        auditTrail.estimatedConversions.push(audit);
      }
    }
    if (match.fallbackUsed) {
      auditTrail.fallbackMatches.push({
        index,
        ingredient: ingredient.name,
        searchTerm: match.searchTerm,
        foodDescription: matchedRecord.foodDescription,
        matchScore: match.matchScore,
      });
    }
    const availableCoreForIngredient = CORE_NUTRIENTS.length - missingCoreForIngredient.length;
    if (availableCoreForIngredient === CORE_NUTRIENTS.length) {
      matchedIngredients.push(matchedRecord);
    } else if (availableCoreForIngredient > 0) {
      partiallyMatchedIngredients.push(matchedRecord);
    } else {
      unmatchedIngredients.push({
        index,
        name: ingredient.name,
        reason: "The USDA food record does not contain usable nutrient values",
        requiresWeightCorrection: false,
        matchedFood: matchedRecord.foodDescription,
        missingNutrients: missingForIngredient,
      });
    }
  }

  const totalIngredients = ingredients.length;
  const totalNutrientValues = totalIngredients * CORE_NUTRIENTS.length;
  const availableNutrientValues = CORE_NUTRIENTS
    .reduce((sum, { key }) => sum + availableCounts[key], 0);
  const coveragePercentage = totalNutrientValues
    ? round(availableNutrientValues / totalNutrientValues * 100, 1)
    : 0;
  const ingredientCoveragePercentage = totalIngredients
    ? round((matchedIngredients.length + partiallyMatchedIngredients.length) / totalIngredients * 100, 1)
    : 0;
  const nutrientCoverage = Object.fromEntries(NUTRIENTS.map(({ key }) => [
    key,
    {
      availableIngredientCount: availableCounts[key],
      totalIngredientCount: totalIngredients,
      percentage: totalIngredients ? round(availableCounts[key] / totalIngredients * 100, 1) : 0,
      missingIngredients: missingNutrients
        .filter((entry) => entry.nutrient === key)
        .map(({ ingredient }) => ingredient),
    },
  ]));
  const perServing = toNutrientTotals(totals, availableCounts, baseServings);
  const selectedRecipeTotal = Object.fromEntries(NUTRIENTS.map(({ key }) => [
    key,
    perServing[key] === null ? null : round(perServing[key] * requestedServings),
  ]));
  const complete = coveragePercentage === 100
    && unmatchedIngredients.length === 0
    && partiallyMatchedIngredients.length === 0;

  return {
    complete,
    partial: !complete && availableNutrientValues > 0,
    estimated: auditTrail.estimatedConversions.length > 0
      || auditTrail.fallbackMatches.length > 0
      || auditTrail.manualIngredientMatches.length > 0,
    source: "USDA FoodData Central",
    baseServings,
    selectedServings: requestedServings,
    coveragePercentage,
    ingredientCoveragePercentage,
    coverage: {
      availableNutrientValues,
      totalNutrientValues,
      matchedIngredientCount: matchedIngredients.length,
      partiallyMatchedIngredientCount: partiallyMatchedIngredients.length,
      unmatchedIngredientCount: unmatchedIngredients.length,
    },
    nutrientCoverage,
    perServing,
    selectedRecipeTotal,
    matchedIngredients,
    partiallyMatchedIngredients,
    unmatchedIngredients,
    missingNutrients,
    auditTrail,
  };
}

module.exports = {
  NUTRIENTS,
  calculateNutrition,
  fetchFoodDetails,
  getFoodScore,
  getIngredientWeightGrams,
  getNutrientValue,
  normalizeText,
  parseIngredient,
  parseQuantity,
};
