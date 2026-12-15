const assert = require("node:assert/strict");
const { test } = require("node:test");
const { getDishDietaryTags } = require("../helpers/catalogDietaryTags");
const Dish = require("../models/Dishes");
const seedDishes = require("../scripts/nonVegetarianDishes");

test("keeps stored tags and derives missing ones from the ingredients", () => {
  assert.deepEqual(getDishDietaryTags({ dietaryTags: ["vegan"], ingredients: [{ name: "Rice" }] }), ["vegan"]);
  assert.deepEqual(getDishDietaryTags({ dietaryTags: [], ingredients: [{ name: "Paneer" }] }), ["vegetarian"]);
  assert.deepEqual(getDishDietaryTags({ ingredients: [{ name: "Chicken" }] }), ["non-vegetarian"]);
  assert.deepEqual(getDishDietaryTags({ ingredients: [] }), []);
});

test("seed dishes are valid, unique and non-vegetarian", () => {
  assert.equal(new Set(seedDishes.map((dish) => dish.idMeal)).size, seedDishes.length);
  for (const dish of seedDishes) {
    assert.equal(new Dish(dish).validateSync(), undefined, dish.strMeal);
    assert.deepEqual(getDishDietaryTags(dish), ["non-vegetarian"], dish.strMeal);
  }
});
