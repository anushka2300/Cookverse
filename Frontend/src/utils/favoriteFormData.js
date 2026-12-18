/**
 * Builds the multipart body POST /dish/save expects. The image is optional: pantry recipes
 * send their Unsplash photo details instead, which the backend validates.
 */
export function buildFavoriteFormData(recipe, image) {
  const formData = new FormData();
  if (image) formData.append('image', image);
  else if (recipe.photo) formData.append('photo', JSON.stringify(recipe.photo));
  formData.append('strMeal', recipe.name || recipe.strMeal || '');
  formData.append('description', recipe.description || '');
  formData.append('cuisine', recipe.cuisine || '');
  formData.append('difficulty', recipe.difficulty || '');
  formData.append('prepTimeMinutes', recipe.prepTimeMinutes ?? '');
  formData.append('cookTimeMinutes', recipe.cookTimeMinutes ?? '');
  formData.append('servings', recipe.servings || '');
  formData.append('servingsCount', recipe.servingsCount ?? '');
  formData.append('ingredients', JSON.stringify(recipe.ingredients || []));
  formData.append('steps', JSON.stringify(recipe.steps || []));
  formData.append('dietaryTags', JSON.stringify(recipe.dietaryTags || []));
  formData.append('identifiedDish', recipe.identifiedDish || '');
  formData.append('identificationConfidence', recipe.identificationConfidence || '');
  formData.append('isVegetarianAdaptation', String(Boolean(recipe.isVegetarianAdaptation)));
  formData.append('mealType', recipe.mealType || '');
  formData.append('tips', JSON.stringify(recipe.tips || []));
  formData.append('substitutions', JSON.stringify(recipe.substitutions || []));
  return formData;
}
