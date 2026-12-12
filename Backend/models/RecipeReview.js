const mongoose = require("mongoose");

const recipeReviewSchema = new mongoose.Schema(
  {
    recipe: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Dish",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: { type: Number, min: 1, max: 5, required: true },
    tasteRating: { type: Number, min: 1, max: 5 },
    difficulty: { type: String, enum: ["easy", "moderate", "challenging"] },
    actualPrepTimeMinutes: { type: Number, min: 1, max: 1440 },
    wasSuccessful: Boolean,
    notes: { type: String, maxlength: 2000, trim: true },
    photoUrl: String,
  },
  { timestamps: true },
);

recipeReviewSchema.index({ recipe: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("RecipeReview", recipeReviewSchema);
