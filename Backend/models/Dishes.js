const mongoose=require('mongoose');

const dishSchema=new mongoose.Schema({
    strMeal:String,
    description:String,
    strMealThumb:String,
    // Set when strMealThumb is an Unsplash photo, whose terms require crediting the photographer.
    photoCredit: {
        photographerName: String,
        photographerUrl: String,
        sourceUrl: String,
    },
    idMeal:String,
    ingredients: [
        {
            name: { type: String, required: true },
            quantity: { type: String },
            unit: { type: String },
            weightGrams: { type: Number },
            packageWeightGrams: { type: Number },
        }
    ],
     steps: [{ type: String, required: true }] ,
     servings:String,
     servingsCount: Number,
     category: String,
     mealType: String,
     tips: [String],
     substitutions: [
        {
            ingredient: String,
            alternative: String,
            quantityNote: String,
            impact: String,
        }
     ],
     cuisine: String,
     dietaryTags: [String],
     difficulty: String,
     prepTimeMinutes: Number,
     cookTimeMinutes: Number,
     identifiedDish: String,
     identificationConfidence: String,
     similarRecipes: [String],
     isVegetarianAdaptation: Boolean,
     nutritionPerServing: {
        calories: Number,
        protein: Number,
        carbohydrates: Number,
        fat: Number,
        fiber: Number,
        sugar: Number,
        sodium: Number
     },
     nutritionSource: String,
     nutritionCoverage: Number,
     nutritionEstimated: Boolean,
     nutritionUpdatedAt: Date,
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
})

const Dish=mongoose.model('Dish',dishSchema);

module.exports=Dish;