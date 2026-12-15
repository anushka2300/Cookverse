const { classifyRecipe } = require("./dietaryPreferences");

/** Returns the stored tags, or the type worked out from the ingredients when none were saved. */
function getDishDietaryTags(dish) {
  if (dish.dietaryTags?.length) return dish.dietaryTags;
  const { type } = classifyRecipe(dish.ingredients);
  return type === "unknown" ? [] : [type];
}

module.exports = { getDishDietaryTags };
