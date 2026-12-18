import { ChefHat } from 'lucide-react';
import useRecipeServings from '../../hooks/useRecipeServings';
import { getResizedImageUrl } from '../../utils/cloudinaryImage';
import { getRecipePhoto } from '../../utils/recipePhoto';
import PhotoCredit from './PhotoCredit';
import NutritionPanel from './NutritionPanel';
import RecipeSummaryCard from '../recipe/RecipeSummaryCard';
import IngredientChecklist from '../recipe/IngredientChecklist';
import InstructionList from '../recipe/InstructionList';
import RecipeExtras from '../recipe/RecipeExtras';

function RecipeImage({ recipe }) {
  const { url: image, credit } = getRecipePhoto(recipe);
  const title = recipe.strMeal || recipe.name || 'Recipe';
  return (
    <div className="content-card overflow-hidden p-2">
      {image ? (
        <>
          <img src={getResizedImageUrl(image, 800)} alt={title} className="aspect-[4/3] w-full rounded-xl bg-stone-100 object-cover" />
          <PhotoCredit credit={credit} className="px-1 pt-2 text-stone-500" />
        </>
      ) : (
        <div className="grid aspect-[4/3] w-full place-items-center rounded-xl bg-orange-50 text-orange-300">
          <ChefHat size={44} aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

/**
 * Full recipe view: media and nutrition on the left, recipe on the right.
 * @param media     Replaces the default recipe image (e.g. an upload card).
 * @param header    Rendered above the summary card (e.g. identification notes).
 * @param onSave    Shows a favourite button on the summary card.
 */
export default function RecipeDetails({ recipe, media, header, onSave, isSaving, isSaved }) {
  const { servings, setServings, servingFactor } = useRecipeServings(recipe);
  const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
  const steps = Array.isArray(recipe.steps) ? recipe.steps : [];
  const hasAISubstitutions = Array.isArray(recipe.substitutions) && recipe.substitutions.length > 0;

  return (
    <article className="grid items-start gap-5 lg:grid-cols-[minmax(260px,320px)_minmax(0,1fr)]">
      <aside className="space-y-5 lg:sticky lg:top-24">
        {media ?? <RecipeImage recipe={recipe} />}
        <NutritionPanel recipe={recipe} servings={servings} variant="compact" />
      </aside>

      <div className="min-w-0 space-y-5">
        {header}
        <RecipeSummaryCard
          recipe={recipe}
          servings={servings}
          onServingsChange={setServings}
          onSave={onSave}
          isSaving={isSaving}
          isSaved={isSaved}
        />
        <div className="grid items-start gap-5 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <IngredientChecklist ingredients={ingredients} servingFactor={servingFactor} showQuickSwaps={!hasAISubstitutions} />
          <InstructionList steps={steps} />
        </div>
        <RecipeExtras recipe={recipe} />
      </div>
    </article>
  );
}
