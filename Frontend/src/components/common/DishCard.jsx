import { useState } from 'react';
import { ArrowUpRight, ChefHat, Clock } from 'lucide-react';
import { getRecipeDietaryType } from '../../utils/dietaryPreferences';
import { getResizedImageUrl } from '../../utils/cloudinaryImage';
import { getRecipePhoto } from '../../utils/recipePhoto';
import PhotoCredit from './PhotoCredit';
import { getIngredientSubstitutions } from '../../utils/ingredientDiscovery';

export default function DishCard({ dish, onSelect, actionLabel = 'View recipe', secondaryAction, matchDetails }) {
  const [failedImage, setFailedImage] = useState('');
  const photo = getRecipePhoto(dish);
  const hasImage = Boolean(photo.url) && failedImage !== photo.url;
  const dietaryType = getRecipeDietaryType(dish);
  const cuisine = dish.cuisine || dish.strArea;
  const preparationTime = [dish.prepTimeMinutes, dish.cookTimeMinutes]
    .filter((time) => time != null)
    .reduce((total, time) => total + Number(time), 0);

  return (
    <article className="content-card group flex h-full flex-col overflow-hidden">
      <div className="relative">
      <button type="button" className="block w-full overflow-hidden text-left" onClick={() => onSelect(dish._id)} aria-label={`${actionLabel}: ${dish.strMeal}`}>
        {hasImage ? (
          <img
            src={getResizedImageUrl(photo.url)}
            alt={dish.strMeal}
            loading="lazy"
            onError={() => setFailedImage(photo.url)}
            className="aspect-[4/3] w-full bg-stone-100 object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <span role="img" aria-label={`${dish.strMeal} photo unavailable`} className="grid aspect-[4/3] w-full place-items-center bg-orange-50 text-orange-700">
            <span className="flex flex-col items-center gap-2 text-sm"><ChefHat size={28} aria-hidden="true" />Photo unavailable</span>
          </span>
        )}
      </button>
      {hasImage && <PhotoCredit credit={photo.credit} className="absolute bottom-0 right-0 rounded-tl-lg bg-black/55 px-2 py-1 text-white" />}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h2 className="truncate text-base font-semibold text-stone-900">{dish.strMeal}</h2>
        {dish.description && <p className="mt-1 line-clamp-2 text-sm leading-5 text-stone-600">{dish.description}</p>}
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
            dietaryType === 'vegetarian'
              ? 'bg-emerald-50 text-emerald-800'
              : dietaryType === 'non-vegetarian'
                ? 'bg-rose-50 text-rose-800'
                : 'bg-stone-100 text-stone-600'
          }`}>
            {dietaryType === 'unclassified' ? 'Diet not verified' : dietaryType}
          </span>
          {cuisine && <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs text-stone-600">{cuisine}</span>}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
          {(dish.category || dish.strCategory) && <span>{dish.category || dish.strCategory}</span>}
          {preparationTime > 0 && (
            <span className="inline-flex items-center gap-1">
              <Clock size={13} aria-hidden="true" />
              {preparationTime} min
            </span>
          )}
          {dish.difficulty && <span>{dish.difficulty}</span>}
          {dish.servingsCount && <span>{dish.servingsCount} servings</span>}
          {dish.nutritionPerServing?.calories != null && (
            <span>{Math.round(dish.nutritionPerServing.calories)} kcal/serving</span>
          )}
          {dish.nutritionEstimated && <span className="text-amber-800">Estimated nutrition</span>}
        </div>
        {matchDetails && (
          <div className="mt-3 rounded-lg bg-orange-50 p-3 text-xs text-stone-700">
            <p className="font-semibold text-orange-950">
              {matchDetails.percentage}% ingredient match · {matchDetails.matchCount}/{matchDetails.totalCount} available
            </p>
            {matchDetails.missingIngredients.length > 0 && (
              <>
                <p className="mt-2 font-medium">Still needed: {matchDetails.missingIngredients.join(', ')}</p>
                {matchDetails.missingIngredients.map((ingredient) => {
                  const substitutions = getIngredientSubstitutions(ingredient);
                  return substitutions.length ? (
                    <p key={ingredient} className="mt-1 text-stone-600">
                      {ingredient} alternatives: {substitutions.join(', ')}
                    </p>
                  ) : null;
                })}
              </>
            )}
          </div>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <button type="button" onClick={() => onSelect(dish._id)} className="inline-flex items-center gap-1 text-sm font-semibold text-orange-700 hover:text-orange-800">
            {actionLabel}<ArrowUpRight size={15} aria-hidden="true" />
          </button>
          {secondaryAction}
        </div>
      </div>
    </article>
  );
}
