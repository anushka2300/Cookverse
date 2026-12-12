const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  NUTRIENTS,
  calculateNutrition,
  fetchFoodDetails,
  getFoodScore,
  getIngredientWeightGrams,
  getNutrientValue,
  parseIngredient,
  parseQuantity,
} = require("../helpers/nutritionCalculation");

function createFood(description, nutrientValues, foodPortions = [], dataType = "Foundation") {
  return {
    description,
    dataType,
    foodPortions,
    foodNutrients: Object.entries(nutrientValues).map(([nutrientId, value]) => ({
      nutrientId: Number(nutrientId),
      unitName: Number(nutrientId) === 1008 ? "KCAL" : Number(nutrientId) === 1093 ? "MG" : "G",
      value,
    })),
  };
}

function fullNutrients(multiplier = 1) {
  return {
    1008: 200 * multiplier,
    1003: 10 * multiplier,
    1005: 20 * multiplier,
    1004: 5 * multiplier,
    1079: 3 * multiplier,
    2000: 4 * multiplier,
    1093: 100 * multiplier,
  };
}

const rice = createFood("Rice, white, cooked", {
  1008: 130,
  1003: 2.7,
  1005: 28.2,
  1004: 0.3,
  1079: 0.4,
  2000: 0.1,
  1093: 1,
});

const milk = createFood("Milk, whole", {
  1008: 60,
  1003: 3.2,
  1005: 4.8,
  1004: 3.3,
  1079: 0,
  2000: 5.1,
  1093: 43,
}, [{
  amount: 1,
  gramWeight: 240,
  measureUnit: { name: "cup" },
}]);

test("parses structured and legacy ingredient quantities and common units", () => {
  assert.deepEqual(parseIngredient("Rice - 1 1/2 cups"), {
    name: "Rice",
    quantity: "1 1/2 cups",
    unit: "",
    weightGrams: null,
    packageWeightGrams: null,
  });
  assert.deepEqual(parseQuantity({ name: "Rice", quantity: "1 1/2 cups" }), {
    amount: 1.5,
    unit: "cup",
  });
  assert.deepEqual(parseQuantity({ name: "Milk", quantity: "½", unit: "cup" }), {
    amount: 0.5,
    unit: "cup",
  });

  for (const [quantity, unit] of [
    ["250 g", "g"],
    ["1 kg", "kg"],
    ["500 mg", "mg"],
    ["250 ml", "milliliter"],
    ["1 L", "liter"],
    ["1 fl oz", "fluid ounce"],
    ["1 cup", "cup"],
    ["1 tbsp", "tablespoon"],
    ["1 tsp", "teaspoon"],
    ["2 pieces", "piece"],
    ["2 cloves", "clove"],
    ["3 slices", "slice"],
  ]) {
    assert.equal(parseQuantity({ name: "test ingredient", quantity }).unit, unit, quantity);
  }
});

test("prefers user weights, supports USDA portions and configured ingredient conversions", () => {
  assert.equal(getIngredientWeightGrams(milk, { name: "Milk", quantity: "1/2 cup" }), 120);
  assert.equal(getIngredientWeightGrams(rice, { name: "Eggs", quantity: "2 pieces" }), 100);
  assert.equal(getIngredientWeightGrams(rice, { name: "Garlic", quantity: "2 cloves" }), 6);
  assert.equal(getIngredientWeightGrams(rice, { name: "chopped onion", quantity: "1 piece" }), 110);
  assert.equal(getIngredientWeightGrams(rice, {
    name: "Onion",
    quantity: "1 piece",
    weightGrams: 135,
  }), 135);
  assert.equal(getIngredientWeightGrams(rice, {
    name: "Crushed tomatoes",
    quantity: "1 can",
    packageWeightGrams: 400,
  }), 400);
  assert.equal(getIngredientWeightGrams(rice, { name: "Unlisted liquid", quantity: "1 cup" }), null);
  assert.equal(getIngredientWeightGrams(rice, { name: "Oat milk", quantity: "1 cup" }), null);
});

test("scores preparation-specific USDA records above records with a different preparation", () => {
  const query = "dried basil";
  const dried = createFood("Basil, dried", fullNutrients());
  const fresh = createFood("Basil, fresh", fullNutrients());

  assert.ok(getFoodScore(dried, query).preparationCoverage > getFoodScore(fresh, query).preparationCoverage);
});

test("calculates complete recipe nutrition and scales it to selected servings", async () => {
  const result = await calculateNutrition({
    apiKey: "test-key",
    ingredients: [
      { name: "Rice", quantity: "200 g" },
      { name: "Milk", quantity: "1 cup" },
    ],
    servings: 2,
    selectedServings: 4,
    lookupFood: async (name) => (name === "Rice" ? rice : milk),
  });

  assert.equal(result.complete, true);
  assert.equal(result.partial, false);
  assert.equal(result.coveragePercentage, 100);
  assert.equal(result.perServing.calories, 202);
  assert.equal(result.perServing.protein, 6.5);
  assert.equal(result.selectedRecipeTotal.calories, 808);
  assert.equal(result.selectedRecipeTotal.sodium, 210.4);
  assert.equal(result.matchedIngredients.length, 2);
});

test("returns explicitly partial sums and tracks missing ingredient/nutrient coverage", async () => {
  const partialFood = createFood("Rice, white, cooked", {
    1008: 130,
    1003: 2.7,
    1005: 28.2,
    1004: 0.3,
  });
  const result = await calculateNutrition({
    apiKey: "test-key",
    ingredients: [
      { name: "Rice", quantity: "200 g" },
      { name: "Salt", quantity: "to taste" },
    ],
    servings: 2,
    selectedServings: 2,
    lookupFood: async () => partialFood,
  });

  assert.equal(result.complete, false);
  assert.equal(result.partial, true);
  assert.equal(result.perServing.calories, 130);
  assert.equal(result.perServing.sugar, null);
  assert.equal(result.nutrientCoverage.calories.percentage, 50);
  assert.equal(result.matchedIngredients.length, 0);
  assert.equal(result.partiallyMatchedIngredients.length, 1);
  assert.equal(result.unmatchedIngredients[0].name, "Salt");
  assert.equal(result.unmatchedIngredients[0].requiresWeightCorrection, true);
  assert.ok(result.missingNutrients.some((entry) => entry.nutrient === "sugar"));
  assert.ok(result.nutrientCoverage.sugar.missingIngredients.includes("Salt"));
});

test("accepts a user-provided weight for a quantity that needs correction", async () => {
  const result = await calculateNutrition({
    apiKey: "test-key",
    ingredients: [{ name: "Rice", weightGrams: 100 }],
    servings: 1,
    selectedServings: 1,
    lookupFood: async () => rice,
  });

  assert.equal(result.complete, true);
  assert.equal(result.matchedIngredients[0].grams, 100);
  assert.equal(result.auditTrail.userWeightOverrides.length, 1);
});

test("retries an ingredient with a user-corrected USDA search term and records the correction", async () => {
  const result = await calculateNutrition({
    apiKey: "test-key",
    ingredients: [{ name: "Masoor dal", quantity: "100", unit: "g" }],
    servings: 1,
    selectedServings: 1,
    ingredientSearchOverrides: { 0: "red lentils cooked" },
    lookupFood: async (searchTerm) => {
      assert.equal(searchTerm, "red lentils cooked");
      return {
        food: createFood("Lentils, red, cooked", fullNutrients()),
        searchTerm,
        fallbackUsed: false,
        matchScore: 100,
      };
    },
  });

  assert.equal(result.complete, true);
  assert.equal(result.estimated, true);
  assert.equal(result.matchedIngredients[0].match.userOverride, true);
  assert.deepEqual(result.auditTrail.manualIngredientMatches, [{
    index: 0,
    ingredient: "Masoor dal",
    searchTerm: "red lentils cooked",
    foodDescription: "Lentils, red, cooked",
    matchScore: 100,
    resolved: true,
  }]);

  await assert.rejects(
    calculateNutrition({
      apiKey: "test-key",
      ingredients: [{ name: "Rice", quantity: "100 g" }],
      servings: 1,
      selectedServings: 1,
      ingredientSearchOverrides: { 1: "cooked rice" },
    }),
    { status: 400 },
  );
});

test("rejects requests exceeding recipe ingredient limits and missing API keys", async () => {
  await assert.rejects(
    calculateNutrition({
      apiKey: "test-key",
      ingredients: Array.from({ length: 21 }, (_, index) => ({ name: `Food ${index}`, quantity: "1 g" })),
      servings: 1,
      selectedServings: 1,
    }),
    { status: 400 },
  );
  await assert.rejects(
    calculateNutrition({
      apiKey: "",
      ingredients: [{ name: "Rice", quantity: "100 g" }],
      servings: 1,
      selectedServings: 1,
    }),
    { status: 503, message: "Nutrition service is not configured" },
  );
});

test("selects the closest nutrient-complete USDA candidate and records fallback searches", async () => {
  const originalFetch = global.fetch;
  const calls = [];
  const query = `nutrition test ingredient ${Date.now()}`;
  const selectedFood = createFood(`${query}, cooked`, fullNutrients(), [], "SR Legacy");
  global.fetch = async (url, options = {}) => {
    const requestUrl = new URL(url);
    calls.push({ requestUrl, options });
    if (requestUrl.pathname.endsWith("/foods/search")) {
      return {
        ok: true,
        json: async () => ({
          foods: [
            { fdcId: 1, description: `${query} flavored snack`, dataType: "Foundation" },
            { fdcId: 2, description: `${query}, cooked`, dataType: "SR Legacy" },
          ],
        }),
      };
    }
    return {
      ok: true,
      json: async () => (requestUrl.pathname.endsWith("/1") ? rice : selectedFood),
    };
  };

  try {
    const result = await fetchFoodDetails(query, "server-only-test-key");
    const requestCount = calls.length;
    const cachedResult = await fetchFoodDetails(query, "server-only-test-key");
    assert.equal(result.food.description, `${query}, cooked`);
    assert.equal(cachedResult.food.fdcId, result.food.fdcId);
    assert.equal(calls.length, requestCount);
    assert.equal(result.fallbackUsed, false);
    assert.equal(calls[0].requestUrl.searchParams.get("api_key"), "server-only-test-key");
    assert.deepEqual(JSON.parse(calls[0].options.body).dataType, [
      "Foundation",
      "SR Legacy",
      "Survey (FNDDS)",
    ]);
  } finally {
    global.fetch = originalFetch;
  }
});

test("tries normalized fallback USDA terms when a preparation-specific search has no result", async () => {
  const originalFetch = global.fetch;
  const queries = [];
  global.fetch = async (url, options = {}) => {
    const requestUrl = new URL(url);
    if (requestUrl.pathname.endsWith("/foods/search")) {
      const { query } = JSON.parse(options.body);
      queries.push(query);
      return {
        ok: true,
        json: async () => ({
          foods: query === "tomatoes"
            ? [{ fdcId: 776655, description: "Tomatoes, canned, crushed", dataType: "SR Legacy" }]
            : [],
        }),
      };
    }
    return {
      ok: true,
      json: async () => createFood("Tomatoes, canned, crushed", fullNutrients(), [], "SR Legacy"),
    };
  };

  try {
    const result = await fetchFoodDetails("crushed tomatoes", "server-only-test-key");
    assert.equal(result.fallbackUsed, true);
    assert.equal(result.searchTerm, "tomatoes");
    assert.ok(queries.length > 1);
  } finally {
    global.fetch = originalFetch;
  }
});

test("tests a lasagna recipe using mass, package size, count and ingredient-specific units", async () => {
  const lasagnaIngredients = [
    { name: "Lasagna noodles", quantity: "250", unit: "g" },
    { name: "Onion", quantity: "1", unit: "piece" },
    { name: "Garlic", quantity: "2", unit: "cloves" },
    { name: "Crushed tomatoes", quantity: "1", unit: "can", packageWeightGrams: 400 },
    { name: "Tomato paste", quantity: "2", unit: "tablespoons" },
    { name: "Dried oregano", quantity: "1", unit: "teaspoon" },
    { name: "Dried basil", quantity: "1", unit: "teaspoon" },
    { name: "Salt", quantity: "1", unit: "teaspoon" },
    { name: "Black pepper", quantity: "1/2", unit: "teaspoon" },
    { name: "Parmesan cheese", quantity: "1/2", unit: "cup" },
    { name: "Eggs", quantity: "2", unit: "pieces" },
  ];
  const result = await calculateNutrition({
    apiKey: "test-key",
    ingredients: lasagnaIngredients,
    servings: 6,
    selectedServings: 6,
    lookupFood: async (name) => {
      const food = createFood(name, fullNutrients());
      return name === "Crushed tomatoes"
        ? { food, searchTerm: "tomato", fallbackUsed: true, matchScore: 90 }
        : food;
    },
  });

  assert.equal(result.complete, true);
  assert.equal(result.coveragePercentage, 100);
  assert.equal(result.matchedIngredients.length, 11);
  assert.equal(result.matchedIngredients.find((item) => item.name === "Crushed tomatoes").grams, 400);
  assert.equal(result.matchedIngredients.find((item) => item.name === "Eggs").grams, 100);
  assert.ok(result.auditTrail.estimatedConversions.length >= 8);
  assert.equal(result.auditTrail.fallbackMatches[0].ingredient, "Crushed tomatoes");
  assert.ok(result.perServing.calories > 0);
  assert.equal(getNutrientValue(rice, NUTRIENTS.find((nutrient) => nutrient.key === "sugar")), 0.1);
});

test("prefers the plain food over a processed product that merely mentions it", async () => {
  const originalFetch = global.fetch;
  // Raw potato lacks sugar/sodium fields, bread has all of them: the old scorer picked bread.
  const bread = createFood("Bread, potato", fullNutrients(), [], "SR Legacy");
  const potatoNutrients = { 1008: 77, 1003: 2, 1005: 17, 1004: 0.1, 1079: 2.1 };
  const potato = createFood("Potatoes, flesh and skin, raw", potatoNutrients, [], "SR Legacy");
  const foods = { 880001: bread, 880002: potato };
  global.fetch = async (url) => {
    const requestUrl = new URL(url);
    if (requestUrl.pathname.endsWith("/foods/search")) {
      return {
        ok: true,
        json: async () => ({
          foods: [
            { fdcId: 880001, description: bread.description, dataType: "SR Legacy" },
            { fdcId: 880002, description: potato.description, dataType: "SR Legacy" },
          ],
        }),
      };
    }
    const id = requestUrl.pathname.split("/").pop();
    return { ok: true, json: async () => foods[id] };
  };

  try {
    const potatoResult = await fetchFoodDetails("Potato", "server-only-test-key");
    assert.equal(potatoResult.food.description, "Potatoes, flesh and skin, raw");
    assert.equal(potatoResult.lowConfidence, false);
  } finally {
    global.fetch = originalFetch;
  }
});

test("flags matches whose main USDA food differs from the ingredient", () => {
  const score = getFoodScore(createFood("Bread, potato", fullNutrients()), "potato");
  assert.equal(score.primaryCoverage, 0);
  assert.equal(score.processedMismatch, 1);
  const plain = getFoodScore(createFood("Potatoes, flesh and skin, raw", fullNutrients()), "potato");
  assert.equal(plain.primaryCoverage, 1);
  assert.equal(plain.processedMismatch, 0);
});
