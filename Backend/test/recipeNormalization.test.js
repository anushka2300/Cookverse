const assert = require("node:assert/strict");
const { test } = require("node:test");
const { normalizeAIRecipe } = require("../helpers/recipeNormalization");

const baseRecipe = {
  name: "Tomato Rice",
  description: "Simple tangy rice.",
  cuisine: "Indian",
  mealType: "Lunch",
  difficulty: "easy",
  prepTimeMinutes: 10,
  cookTimeMinutes: 20,
  servings: "2 people",
  servingsCount: 2,
  ingredients: [
    { name: "Rice", quantity: "150", unit: "g" },
    { name: "Tomato", quantity: "2", unit: "piece" },
  ],
  steps: ["Cook the rice.", "Stir in tomatoes."],
  tips: ["Use day-old rice.", 42],
  substitutions: [
    { ingredient: "Tomato", alternative: "Tomato puree", quantityNote: "Use 4 tablespoons.", impact: "Smoother." },
    { ingredient: "Ghee", alternative: "Chicken fat", quantityNote: "", impact: "" },
  ],
};

test("a valid AI recipe is cleaned and tagged", () => {
  const { recipe } = normalizeAIRecipe(baseRecipe, "vegetarian");
  assert.equal(recipe.difficulty, "Easy");
  assert.equal(recipe.mealType, "lunch");
  assert.deepEqual(recipe.tips, ["Use day-old rice."]);
  assert.deepEqual(recipe.dietaryTags, ["vegetarian"]);
  assert.equal(recipe.isAIGenerated, true);
});

test("vegetarian recipes never keep non-vegetarian substitutions", () => {
  const { recipe } = normalizeAIRecipe(baseRecipe, "vegetarian");
  assert.deepEqual(recipe.substitutions.map((item) => item.alternative), ["Tomato puree"]);
});

test("recipes that break the dietary preference are rejected", () => {
  const result = normalizeAIRecipe({
    ...baseRecipe,
    ingredients: [...baseRecipe.ingredients, { name: "Chicken stock", quantity: "200", unit: "ml" }],
  }, "vegetarian");
  assert.equal(result.status, 422);
  assert.deepEqual(result.ingredientsToReview, ["Chicken stock"]);

  assert.equal(normalizeAIRecipe(baseRecipe, "non-vegetarian").status, 422);
});

test("incomplete or unmeasured recipes are rejected", () => {
  assert.equal(normalizeAIRecipe({ ...baseRecipe, steps: [] }, "both").status, 502);
  assert.equal(normalizeAIRecipe({ name: "Soup" }, "both").status, 502);
  assert.equal(normalizeAIRecipe({
    ...baseRecipe,
    ingredients: [{ name: "Salt", quantity: "to taste" }],
  }, "both").status, 422);
});
