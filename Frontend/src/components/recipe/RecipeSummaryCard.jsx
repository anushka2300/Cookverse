import { Clock, Minus, Plus, Sparkles, Users } from 'lucide-react';
import { getRecipeDietaryType } from '../../utils/dietaryPreferences';
import FavoriteButton from '../common/FavoriteButton';

const MAX_SERVINGS = 50;

function Tag({ children, className = 'bg-stone-100 text-stone-700' }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>{children}</span>;
}

function formatTimes(recipe) {
  const prep = recipe.prepTimeMinutes;
  const cook = recipe.cookTimeMinutes;
  if (prep == null && cook == null) return '';
  return [
    prep != null && `${prep} min prep`,
    cook != null && `${cook} min cook`,
    `${Number(prep || 0) + Number(cook || 0)} min total`,
  ].filter(Boolean).join(' · ');
}

/**
 * Title card for a recipe: tags, description, servings stepper and timing.
 * Pass onSave to show a favourite button.
 */
export default function RecipeSummaryCard({ recipe, servings, onServingsChange, onSave, isSaving = false, isSaved = false }) {
  const title = recipe.strMeal || recipe.name || 'Recipe';
  const dietaryType = getRecipeDietaryType(recipe);
  const cuisine = recipe.cuisine || recipe.strArea;
  const times = formatTimes(recipe);
  const description = recipe.isAIGenerated
    ? [recipe.description, recipe.isVegetarianAdaptation && 'Vegetarian adaptation of the identified dish.',
      'AI-generated quantities, cook times, and nutrition are typical estimates.'].filter(Boolean).join(' ')
    : recipe.description;

  return (
    <section className="content-card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {dietaryType === 'vegetarian' && <Tag className="bg-emerald-50 text-emerald-800">Vegetarian</Tag>}
          {dietaryType === 'non-vegetarian' && <Tag className="bg-rose-50 text-rose-800">Non-vegetarian</Tag>}
          {cuisine && <Tag>{cuisine}</Tag>}
          {recipe.difficulty && <Tag>{recipe.difficulty}</Tag>}
          {recipe.isAIGenerated && (
            <Tag className="bg-orange-50 text-orange-800">
              <Sparkles size={11} aria-hidden="true" />{recipe.isVegetarianAdaptation ? 'AI adapted' : 'AI generated'}
            </Tag>
          )}
        </div>
        {onSave && (
          <FavoriteButton onClick={onSave} isSaved={isSaved} isSaving={isSaving} label={title} />
        )}
      </div>

      <h1 className="mt-3 text-2xl font-semibold tracking-tight text-stone-900">{title}</h1>
      {description && <p className="mt-1.5 text-sm leading-6 text-stone-600">{description}</p>}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-700">
            <Users size={15} aria-hidden="true" /> Servings
          </span>
          <div className="inline-flex items-center rounded-lg border border-stone-200">
            <button
              type="button"
              className="grid size-8 place-items-center text-stone-600 hover:text-stone-900 disabled:opacity-40"
              onClick={() => onServingsChange(servings - 1)}
              disabled={servings <= 1}
              aria-label="Decrease servings"
            >
              <Minus size={14} aria-hidden="true" />
            </button>
            <output className="w-8 text-center text-sm font-semibold text-stone-900" aria-live="polite" aria-label="Servings">{servings}</output>
            <button
              type="button"
              className="grid size-8 place-items-center text-stone-600 hover:text-stone-900 disabled:opacity-40"
              onClick={() => onServingsChange(servings + 1)}
              disabled={servings >= MAX_SERVINGS}
              aria-label="Increase servings"
            >
              <Plus size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
        {times && (
          <p className="inline-flex items-center gap-1.5 text-sm text-stone-600">
            <Clock size={15} aria-hidden="true" />{times}
          </p>
        )}
      </div>
    </section>
  );
}
