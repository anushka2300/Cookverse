const DIETARY_RULES = {
  vegetarian: "Every ingredient must be vegetarian. Never include meat, poultry, fish, seafood, eggs, gelatin, animal rennet, meat/fish-based stock, broth, bouillon, dashi, Worcestershire sauce, fish sauce, oyster sauce, shrimp paste, or anchovies. Substitutions must also be vegetarian.",
  "non-vegetarian": "Include at least one clearly named meat, poultry, or seafood ingredient; do not return an all-vegetarian recipe.",
  both: "Choose the practical recipe variant that best fits the request.",
};

const MEASUREMENT_RULES = `Every ingredient must have a numeric quantity and a unit. Prefer mass units (g or kg) when practical; otherwise use an ingredient-appropriate cooking unit such as ml, L, cup, tablespoon, teaspoon, piece, clove, slice, sheet, pinch, or dash. Do not use "to taste", "as needed", or omit amounts. Use an explicit count unit for eggs, cloves, onions, and similar countable ingredients. For packaged ingredients, include packageWeightGrams only when the package size is known; otherwise use null. Do not guess a package size.`;

const RECIPE_SHAPE = `{
  "name": "Vegetable Pulao",
  "description": "One or two sentences describing the dish.",
  "cuisine": "Indian",
  "mealType": "lunch",
  "difficulty": "Easy",
  "prepTimeMinutes": 15,
  "cookTimeMinutes": 25,
  "servings": "4 people",
  "servingsCount": 4,
  "ingredients": [
    { "name": "Basmati rice", "quantity": "200", "unit": "g", "packageWeightGrams": null }
  ],
  "steps": ["Rinse the rice until the water runs clear."],
  "tips": ["Soak the rice for 20 minutes for fluffier grains."],
  "substitutions": [
    { "ingredient": "Ghee", "alternative": "Vegetable oil", "quantityNote": "Use the same amount.", "impact": "Slightly less nutty flavour." }
  ]
}`;

/** Text rules shared by every prompt that asks for a full recipe. */
function recipeRules(dietaryPreference) {
  return `Dietary preference: ${dietaryPreference}. ${DIETARY_RULES[dietaryPreference]}
Use the ingredient list, not the dish title, to satisfy the preference. Never mention non-vegetarian ingredients in a vegetarian recipe's steps, tips, or description.
difficulty must be one of "Easy", "Medium", "Hard". mealType must be one of "breakfast", "lunch", "dinner", "snack".
Give 2 to 4 practical tips and up to 4 substitutions for ingredients people commonly lack.
${MEASUREMENT_RULES}`;
}

module.exports = { RECIPE_SHAPE, recipeRules };
