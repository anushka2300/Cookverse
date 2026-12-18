/**
 * A recipe's photo and, for Unsplash photos, the photographer credit Unsplash requires.
 * Saved dishes keep the photo in strMealThumb/photoCredit; fresh AI recipes carry it in `photo`.
 */
export function getRecipePhoto(recipe) {
  return {
    url: recipe?.strMealThumb || recipe?.imageUrl || recipe?.photo?.url || '',
    credit: recipe?.strMealThumb ? recipe.photoCredit : recipe?.photo,
  };
}
