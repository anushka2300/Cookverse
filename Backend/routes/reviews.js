const mongoose = require("mongoose");
const router = require("express").Router();
const fileUpload = require("express-fileupload");
const Dish = require("../models/Dishes");
const RecipeReview = require("../models/RecipeReview");
const cloudinary = require("../cloudinary");
const { validateReviewInput } = require("../helpers/reviewValidation");

router.use(fileUpload({
  useTempFiles: true,
  limits: { fileSize: 5 * 1024 * 1024 },
  abortOnLimit: true,
}));

function requireAuthentication(req, res, next) {
  if (!req.isAuthenticated?.()) {
    return res.status(401).json({ message: "Sign in to review a recipe" });
  }
  return next();
}

router.get("/:dishId", async (req, res) => {
  try {
    const { dishId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(dishId)) {
      return res.status(400).json({ message: "Invalid recipe ID" });
    }

    const dish = await Dish.findById(dishId).select("user");
    if (!dish) return res.status(404).json({ message: "Recipe not found" });
    if (dish.user && dish.user.toString() !== req.user?._id?.toString()) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    const reviews = await RecipeReview.find({ recipe: dishId })
      .sort({ createdAt: -1 })
      .populate("user", "name photo");
    const averageRating = reviews.length
      ? reviews.reduce((total, review) => total + review.rating, 0) / reviews.length
      : null;

    return res.json({
      reviews,
      reviewCount: reviews.length,
      averageRating: averageRating === null ? null : Number(averageRating.toFixed(1)),
    });
  } catch (error) {
    console.error("Could not load recipe reviews:", error);
    return res.status(500).json({ message: "Could not load recipe reviews" });
  }
});

router.post("/:dishId", requireAuthentication, async (req, res) => {
  try {
    const { dishId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(dishId)) {
      return res.status(400).json({ message: "Invalid recipe ID" });
    }

    const dish = await Dish.findById(dishId).select("user");
    if (!dish || dish.user) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    const validation = validateReviewInput(req.body);
    if (validation.error) {
      return res.status(400).json({ message: validation.error });
    }

    let photoUrl;
    const photo = req.files?.photo;
    if (photo) {
      if (!photo.mimetype.startsWith("image/")) {
        return res.status(400).json({ message: "Review photo must be an image" });
      }

      const upload = await cloudinary.uploader.upload(photo.tempFilePath, {
        folder: "recipe_reviews",
        resource_type: "image",
      });
      photoUrl = upload.secure_url;
    }

    const review = await RecipeReview.findOneAndUpdate(
      { recipe: dishId, user: req.user._id },
      {
        ...validation.value,
        ...(photoUrl ? { photoUrl } : {}),
        recipe: dishId,
        user: req.user._id,
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).populate("user", "name photo");

    return res.status(200).json(review);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "You have already reviewed this recipe" });
    }
    console.error("Could not save recipe review:", error);
    return res.status(500).json({ message: "Could not save recipe review" });
  }
});

module.exports = router;
