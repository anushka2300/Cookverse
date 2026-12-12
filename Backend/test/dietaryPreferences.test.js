const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  EGG_PATTERN,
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

test("EGG_PATTERN matches egg ingredients without catching eggplant", () => {
  for (const name of ["Egg", "2 eggs, beaten", "Egg yolk", "Albumen powder"]) {
    assert.equal(EGG_PATTERN.test(name), true, name);
  }
  for (const name of ["Eggplant", "Eggless mayonnaise", "Paneer"]) {
    assert.equal(EGG_PATTERN.test(name), false, name);
  }
});

test("eggs make a recipe non-vegetarian, eggplant and eggless items do not", () => {
  assert.equal(classifyRecipe([{ name: "Eggs" }, { name: "Onion" }]).type, "non-vegetarian");
  assert.equal(classifyRecipe([{ name: "Eggplant" }, { name: "Eggless mayonnaise" }]).type, "vegetarian");
});

test("meat, poultry and anchovy are non-vegetarian", () => {
  assert.deepEqual(
    findNonVegetarianIngredients(["Minced meat", "Poultry", "Anchovy fillet", "Plant-based meat", "Paneer"]),
    ["Minced meat", "Poultry", "Anchovy fillet"],
  );
});
