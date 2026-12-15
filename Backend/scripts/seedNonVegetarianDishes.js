/**
 * Adds the non-vegetarian starter dishes to the shared catalogue.
 * Safe to run again: dishes already present (matched by idMeal) are left unchanged.
 *
 *   npm run seed:non-veg              lists the dishes without connecting to the database
 *   npm run seed:non-veg -- --apply   writes them to the database in MONGODB_URL
 */
require("dotenv").config();
const mongoose = require("mongoose");
const Dish = require("../models/Dishes");
const { getDishDietaryTags } = require("../helpers/catalogDietaryTags");
const dishes = require("./nonVegetarianDishes");

async function seed() {
  if (!process.argv.includes("--apply")) {
    console.log(`Would add if missing: ${dishes.map((dish) => dish.strMeal).join(", ")}`);
    console.log("Run again with --apply to write to the database.");
    return;
  }

  await mongoose.connect(process.env.MONGODB_URL);
  try {
    const result = await Dish.bulkWrite(dishes.map((dish) => ({
      updateOne: {
        filter: { idMeal: dish.idMeal, user: null },
        update: { $setOnInsert: { ...dish, dietaryTags: getDishDietaryTags(dish) } },
        upsert: true,
      },
    })));
    console.log(`Added ${result.upsertedCount} dishes; ${result.matchedCount} already existed.`);
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error) => {
  console.error("Could not seed dishes:", error.message);
  process.exitCode = 1;
});
