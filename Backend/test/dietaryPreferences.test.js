const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  classifyRecipe,
  findNonVegetarianIngredients,
  matchesDietaryPreference,
  normalizeDietaryPreference,
} = require("../helpers/dietaryPreferences");

test("classifies vegetarian, non-vegetarian, and both preferences by ingredient", () => {
  const vegetarianIngredients = [{ name: "Paneer" }, { name: "Tomatoes" }];
  const nonVegetarianIngredients = [{ name: "Chicken stock" }, { name: "Tomatoes" }];

  assert.equal(classifyRecipe(vegetarianIngredients).type, "vegetarian");
  assert.equal(matchesDietaryPreference(vegetarianIngredients, "vegetarian"), true);
  assert.equal(matchesDietaryPreference(nonVegetarianIngredients, "vegetarian"), false);
  assert.equal(matchesDietaryPreference(vegetarianIngredients, "non-vegetarian"), false);
  assert.equal(matchesDietaryPreference(nonVegetarianIngredients, "non-vegetarian"), true);
  assert.equal(matchesDietaryPreference([], "vegetarian"), false);
  assert.equal(matchesDietaryPreference([], "both"), true);
});

test("detects non-vegetarian hidden stocks, sauces and broth ingredients", () => {
  const ingredients = [
    { name: "Vegetable stock" },
    { name: "Worcestershire sauce" },
    { name: "Fish sauce" },
    { name: "Mushroom broth" },
    { name: "Gelatin" },
  ];

  assert.deepEqual(findNonVegetarianIngredients(ingredients), [
    "Worcestershire sauce",
    "Fish sauce",
    "Gelatin",
  ]);
});

test("normalizes the three supported preferences and rejects unknown values", () => {
  assert.equal(normalizeDietaryPreference("Vegetarian"), "vegetarian");
  assert.equal(normalizeDietaryPreference("non-vegetarian"), "non-vegetarian");
  assert.equal(normalizeDietaryPreference(""), "both");
  assert.equal(normalizeDietaryPreference("pescatarian"), null);
});
