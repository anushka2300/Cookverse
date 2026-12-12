const mongoose = require("mongoose");
const router = require("express").Router();
const Dish = require("../models/Dishes");
const { calculateNutrition, parseIngredient } = require("../helpers/nutritionCalculation");

const requestBuckets = new Map();
const REQUEST_LIMIT = 12;
const WINDOW_MS = 60 * 1000;

function limitNutritionRequests(req, res, next) {
  const now = Date.now();
  const key = req.ip || req.socket.remoteAddress || "unknown";
  let bucket = requestBuckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + WINDOW_MS };
  }
  if (bucket.count >= REQUEST_LIMIT) {
    res.set("Retry-After", Math.ceil((bucket.resetAt - now) / 1000));
    return res.status(429).json({ message: "Too many nutrition requests. Try again shortly." });
  }

  bucket.count += 1;
  requestBuckets.set(key, bucket);
  if (requestBuckets.size > 5000) {
    for (const [bucketKey, value] of requestBuckets) {
      if (value.resetAt <= now) requestBuckets.delete(bucketKey);
    }
  }
  return next();
}

function getServingsCount(recipe) {
  const count = Number(recipe.servingsCount);
  if (Number.isInteger(count) && count > 0) return count;
  const match = recipe.servings?.toString().match(/\d+/);
  return match ? Number(match[0]) : 1;
}

router.post("/calculate", limitNutritionRequests, async (req, res) => {
  try {
    const {
      recipeId,
      selectedServings,
      ingredientWeightOverrides = {},
      ingredientSearchOverrides = {},
    } = req.body;
    let recipe = req.body.recipe;
    let dish;

    if (recipeId) {
      if (!mongoose.Types.ObjectId.isValid(recipeId)) {
        return res.status(400).json({ message: "Invalid recipe ID" });
      }

      dish = await Dish.findById(recipeId);
      if (!dish || (dish.user && dish.user.toString() !== req.user?._id?.toString())) {
        return res.status(404).json({ message: "Recipe not found" });
      }
      recipe = dish;
    }

    if (!recipe || !Array.isArray(recipe.ingredients)) {
      return res.status(400).json({ message: "Recipe ingredients are required" });
    }
    if (!ingredientWeightOverrides || typeof ingredientWeightOverrides !== "object"
      || Array.isArray(ingredientWeightOverrides)) {
      return res.status(400).json({ message: "Ingredient weight corrections must be an object" });
    }

    const overrides = Object.entries(ingredientWeightOverrides);
    for (const [index, rawWeight] of overrides) {
      const weight = Number(rawWeight);
      if (!/^\d+$/.test(index) || Number(index) >= recipe.ingredients.length
        || !Number.isFinite(weight) || weight <= 0 || weight > 100000) {
        return res.status(400).json({ message: "Ingredient weights must be between 0 and 100000 grams" });
      }
    }
    if (!ingredientSearchOverrides || typeof ingredientSearchOverrides !== "object"
      || Array.isArray(ingredientSearchOverrides)) {
      return res.status(400).json({ message: "Ingredient match corrections must be an object" });
    }
    for (const [index, searchTerm] of Object.entries(ingredientSearchOverrides)) {
      if (!/^\d+$/.test(index) || Number(index) >= recipe.ingredients.length
        || typeof searchTerm !== "string" || !searchTerm.trim() || searchTerm.trim().length > 100) {
        return res.status(400).json({
          message: "Ingredient match corrections must be valid search terms up to 100 characters",
        });
      }
    }

    const ingredients = recipe.ingredients.map((rawIngredient, index) => {
      const ingredient = parseIngredient(rawIngredient);
      const weight = ingredientWeightOverrides[index];
      return weight == null ? ingredient : { ...ingredient, weightGrams: Number(weight) };
    });

    const result = await calculateNutrition({
      ingredients,
      servings: getServingsCount(recipe),
      selectedServings,
      ingredientSearchOverrides,
    });

    if (dish && dish.user == null && result.complete) {
      dish.nutritionPerServing = result.perServing;
      dish.nutritionSource = result.source;
      dish.nutritionCoverage = result.coveragePercentage;
      dish.nutritionEstimated = Boolean(result.estimated);
      dish.nutritionUpdatedAt = new Date();
      await dish.save();
    }

    return res.json(result);
  } catch (error) {
    if (error.status === 400 || error.status === 503) {
      return res.status(error.status).json({ message: error.message });
    }
    if (error.status === 403 || error.status === 429) {
      return res.status(503).json({ message: "USDA nutrition data is unavailable. Check the backend API key or try again later." });
    }
    if (error.name === "AbortError") {
      return res.status(504).json({ message: "Nutrition provider timed out. Please try again." });
    }
    console.error("Could not calculate recipe nutrition:", error);
    return res.status(502).json({ message: "Could not retrieve nutrition data from USDA" });
  }
});

module.exports = router;
