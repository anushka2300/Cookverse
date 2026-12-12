import { useEffect, useState } from 'react';
import { nutritionService } from '../../services/api';
import LoadingState from './LoadingState';
import {
  formatAmount,
  getCalorieLabel,
  getMacroShares,
  getNutritionHighlights,
} from '../../utils/nutritionSummary';

const MACROS = [
  { key: 'protein', label: 'Protein', color: 'bg-sky-500' },
  { key: 'carbohydrates', label: 'Carbs', color: 'bg-amber-400' },
  { key: 'fat', label: 'Fat', color: 'bg-emerald-500' },
];

const OTHER_NUTRIENTS = [
  ['fiber', 'Fibre', 'g'],
  ['sugar', 'Sugar', 'g'],
  ['sodium', 'Sodium', 'mg'],
];

// FDA daily values used for the compact bars (2,000 kcal reference diet).
const DAILY_VALUES = { calories: 2000, protein: 50, carbohydrates: 275, fat: 78 };
const COMPACT_MACROS = [
  { key: 'protein', label: 'Protein', color: 'bg-orange-700' },
  { key: 'carbohydrates', label: 'Carbs', color: 'bg-emerald-700' },
  { key: 'fat', label: 'Fat', color: 'bg-amber-600' },
];
const COMPACT_ROWS = [['fiber', 'Dietary fibre', 'g'], ['sodium', 'Sodium', 'mg'], ['sugar', 'Total sugars', 'g']];

const percentOfDaily = (value, key) => (
  value == null ? null : Math.round((Number(value) / DAILY_VALUES[key]) * 100)
);

function CompactNutritionSummary({ values }) {
  const caloriesDV = percentOfDaily(values?.calories, 'calories');
  const highlights = getNutritionHighlights(values);
  return (
    <div className="mt-3">
      <div className="flex items-baseline justify-between rounded-xl bg-orange-50 px-4 py-3">
        <p className="text-3xl font-semibold tracking-tight text-stone-900">
          {formatAmount(values?.calories, 'kcal')}<span className="ml-1 text-xs font-medium text-stone-500">kcal</span>
        </p>
        {caloriesDV != null && <p className="font-mono text-xs text-orange-800">{caloriesDV}% DV</p>}
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2">
        {COMPACT_MACROS.map(({ key, label, color }) => {
          const dv = percentOfDaily(values?.[key], key);
          return (
            <div key={key} className="rounded-lg border border-stone-200 p-2">
              <dt className="text-[11px] font-medium text-stone-500">{label}</dt>
              <dd className="font-mono text-sm text-stone-900">{formatAmount(values?.[key], 'g')}</dd>
              <dd className="mt-1.5 h-1 overflow-hidden rounded-full bg-stone-100" aria-label={dv == null ? undefined : `${dv}% of daily value`}>
                <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(100, dv || 0)}%` }} />
              </dd>
            </div>
          );
        })}
      </dl>
      <dl className="mt-3 divide-y divide-stone-100 text-sm">
        {COMPACT_ROWS.map(([key, label, unit]) => (
          <div key={key} className="flex justify-between py-2">
            <dt className="text-stone-600">{label}</dt>
            <dd className="font-mono text-stone-900">{formatAmount(values?.[key], unit)}</dd>
          </div>
        ))}
      </dl>
      {highlights.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Nutrition highlights">
          {highlights.map(({ label, tone }) => (
            <li key={label} className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${tone === 'good' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}`}>
              {label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function NutritionSummary({ values }) {
  const shares = getMacroShares(values);
  const highlights = getNutritionHighlights(values);
  const calorieLabel = getCalorieLabel(values?.calories);

  return (
    <div className="mt-4 grid gap-5 sm:grid-cols-[auto_1fr] sm:items-center">
      <div>
        <p className="text-4xl font-semibold tracking-tight text-stone-900">
          {formatAmount(values?.calories, 'kcal')}
          <span className="ml-1 text-base font-medium text-stone-500">kcal</span>
        </p>
        {calorieLabel && <p className="text-sm text-stone-600">{calorieLabel} meal</p>}
      </div>

      <div>
        {shares && (
          <div
            className="flex h-2.5 overflow-hidden rounded-full bg-stone-100"
            role="img"
            aria-label={`Calories from protein ${shares.protein}%, carbs ${shares.carbohydrates}%, fat ${shares.fat}%`}
          >
            {MACROS.map(({ key, color }) => (
              <div key={key} className={color} style={{ width: `${shares[key]}%` }} />
            ))}
          </div>
        )}
        <dl className="mt-3 grid grid-cols-3 gap-2">
          {MACROS.map(({ key, label, color }) => (
            <div key={key}>
              <dt className="flex items-center gap-1.5 text-xs text-stone-500">
                <span className={`size-2 rounded-full ${color}`} aria-hidden="true" />{label}
              </dt>
              <dd className="text-sm font-semibold text-stone-900">
                {formatAmount(values?.[key], 'g')}
                {shares && <span className="ml-1 font-normal text-stone-500">· {shares[key]}%</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {highlights.length > 0 && (
        <ul className="flex flex-wrap gap-2 sm:col-span-2" aria-label="Nutrition highlights">
          {highlights.map(({ label, tone }) => (
            <li
              key={label}
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                tone === 'good' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
              }`}
            >
              {label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function IngredientList({ title, ingredients, showDetails = false }) {
  if (!ingredients?.length) return null;

  return (
    <section className="mt-5">
      <h3 className="font-semibold text-stone-900">{title}</h3>
      <ul className="mt-2 space-y-2 text-sm text-stone-700">
        {ingredients.map((ingredient) => (
          <li key={`${ingredient.index}-${ingredient.name}`} className="rounded-lg bg-white/80 p-3">
            <p className="font-medium">{ingredient.name}</p>
            {showDetails && (
              <p className="mt-1 text-xs leading-5 text-stone-600">
                {ingredient.foodDescription}
                {ingredient.grams != null && ` · ${ingredient.grams} g`}
                {ingredient.weightSource && ` · ${ingredient.weightSource}`}
              </p>
            )}
            {ingredient.missingNutrients?.length > 0 && (
              <p className="mt-1 text-xs text-amber-800">
                Missing nutrient data: {ingredient.missingNutrients.join(', ')}
              </p>
            )}
            {ingredient.match?.fallbackUsed && (
              <p className="mt-1 text-xs text-amber-800">
                USDA fallback match: “{ingredient.match.searchTerm}” ({ingredient.match.matchScore}% name match)
              </p>
            )}
            {ingredient.match?.userOverride && (
              <p className="mt-1 text-xs text-amber-800">
                Matched using your search: “{ingredient.match.manualSearchTerm}”.
              </p>
            )}
            {ingredient.estimated && (
              <p className="mt-1 text-xs text-amber-800">Includes an estimated conversion or fallback match.</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function NutritionPanel({ recipe, servings, variant = 'full' }) {
  const isCompact = variant === 'compact';
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [error, setError] = useState('');
  const [weightCorrections, setWeightCorrections] = useState({});
  const [searchCorrections, setSearchCorrections] = useState({});
  const [view, setView] = useState('serving');

  useEffect(() => {
    let isCurrent = true;
    setData(null);
    setError('');
    setWeightCorrections({});
    setSearchCorrections({});

    if (!Array.isArray(recipe.ingredients) || recipe.ingredients.length === 0) {
      setIsLoading(false);
      setError('This recipe does not include ingredients yet.');
      return () => { isCurrent = false; };
    }

    setIsLoading(true);
    nutritionService.calculate(recipe, servings)
      .then((result) => {
        if (isCurrent) setData(result);
      })
      .catch((requestError) => {
        if (isCurrent) setError(requestError.message || 'Nutrition data is unavailable.');
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => { isCurrent = false; };
  }, [recipe, servings]);

  const handleRecalculate = async (event) => {
    event.preventDefault();
    const overrides = Object.fromEntries(
      Object.entries(weightCorrections)
        .filter(([, value]) => value !== '')
        .map(([index, value]) => [index, Number(value)]),
    );
    const searchOverrides = Object.fromEntries(
      Object.entries(searchCorrections)
        .map(([index, value]) => [index, value.trim()])
        .filter(([, value]) => value !== ''),
    );
    if (!Object.keys(overrides).length && !Object.keys(searchOverrides).length) return;

    setIsRecalculating(true);
    setError('');
    try {
      setData(await nutritionService.calculate(recipe, servings, overrides, searchOverrides));
    } catch (requestError) {
      setError(requestError.message || 'Could not recalculate with those weights.');
    } finally {
      setIsRecalculating(false);
    }
  };

  const needsWeightCorrection = data?.unmatchedIngredients?.filter(
    (ingredient) => ingredient.requiresWeightCorrection,
  ) || [];
  const needsSearchCorrection = data?.unmatchedIngredients?.filter(
    (ingredient) => ingredient.reason.includes('No USDA food match'),
  ) || [];

  const doubtfulMatches = data?.matchedIngredients?.filter((ingredient) => ingredient.match?.lowConfidence) || [];
  const values = isCompact || view === 'serving' ? data?.perServing : data?.selectedRecipeTotal;
  const hasValues = data && (data.complete || data.partial);

  return (
    <section className={isCompact ? 'content-card p-5' : 'content-card mt-6 p-5 sm:p-7'}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={`${isCompact ? 'text-base' : 'text-xl'} font-semibold text-stone-900`}>Nutrition</h2>
        {isCompact && hasValues && (
          <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs text-stone-600">Per serving</span>
        )}
        {!isCompact && hasValues && (
          <div className="inline-flex rounded-full bg-stone-100 p-1 text-sm" role="group" aria-label="Show nutrition for">
            {[['serving', 'Per serving'], ['recipe', `Whole recipe (${data.selectedServings})`]].map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={view === key}
                onClick={() => setView(key)}
                className={`rounded-full px-3 py-1 ${view === key ? 'bg-white font-semibold text-stone-900 shadow-sm' : 'text-stone-600'}`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {isLoading ? <LoadingState label="Calculating nutrition..." /> : error ? (
        <p role="status" className="mt-4 text-sm text-stone-700">{error}</p>
      ) : hasValues ? (
        <>
          {isCompact ? <CompactNutritionSummary values={values} /> : <NutritionSummary values={values} />}

          <p className={`mt-4 text-xs leading-5 ${data.complete && !data.estimated ? 'text-stone-500' : 'text-amber-800'}`}>
            {data.complete
              ? data.estimated ? 'Estimate · some ingredient weights were approximated.' : 'Estimate based on USDA data for all ingredients.'
              : `Rough estimate · based on ${data.ingredientCoveragePercentage}% of ingredients, so actual values are likely higher.`}
          </p>

          {doubtfulMatches.length > 0 && (
            <form onSubmit={handleRecalculate} className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-semibold text-amber-950">Please check {doubtfulMatches.length === 1 ? 'this match' : 'these matches'}</p>
              <ul className="mt-2 space-y-3">
                {doubtfulMatches.map((ingredient) => (
                  <li key={`doubt-${ingredient.index}`} className="text-sm text-amber-950">
                    <label htmlFor={`doubt-${ingredient.index}`}>
                      <strong>{ingredient.name}</strong> was matched to “{ingredient.foodDescription}”. Not right? Type a clearer name:
                    </label>
                    <input
                      id={`doubt-${ingredient.index}`}
                      type="text"
                      maxLength="100"
                      value={searchCorrections[ingredient.index] || ''}
                      onChange={(event) => setSearchCorrections((current) => ({
                        ...current,
                        [ingredient.index]: event.target.value,
                      }))}
                      className="field-control mt-1"
                      placeholder={`e.g. ${ingredient.name} raw`}
                    />
                  </li>
                ))}
              </ul>
              <button type="submit" className="button-secondary mt-3" disabled={isRecalculating}>
                {isRecalculating ? 'Recalculating...' : 'Update nutrition'}
              </button>
            </form>
          )}

          <details className="mt-4 border-t border-stone-100 pt-4">
            <summary className="cursor-pointer text-sm font-semibold text-orange-700">More details</summary>
            {!isCompact && (
            <dl className="mt-3 grid grid-cols-3 gap-2">
              {OTHER_NUTRIENTS.map(([key, label, unit]) => (
                <div key={key} className="rounded-lg bg-stone-50 p-3">
                  <dt className="text-xs text-stone-500">{label}</dt>
                  <dd className="text-sm font-semibold text-stone-900">{formatAmount(values?.[key], unit)}</dd>
                </div>
              ))}
            </dl>
            )}
            <p className="mt-3 text-xs leading-5 text-stone-500">
              Calculated from ingredient weights using USDA FoodData Central values. Treat these as guidance, not lab-verified figures.
            </p>
            <IngredientList title="Ingredients included" ingredients={data.matchedIngredients} showDetails />
            <IngredientList title="Ingredients with incomplete data" ingredients={data.partiallyMatchedIngredients} showDetails />
          {data.unmatchedIngredients?.length > 0 && (
            <section className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <h3 className="font-semibold text-amber-950">Improve this estimate</h3>
              <ul className="mt-2 space-y-2 text-sm text-amber-900">
                {data.unmatchedIngredients.map((ingredient) => (
                  <li key={`${ingredient.index}-${ingredient.name}`}>
                    <span className="font-medium">{ingredient.name}:</span> {ingredient.reason}
                    {ingredient.missingNutrients?.length > 0 && (
                      <p className="mt-1 text-xs">
                        Missing nutrient values: {ingredient.missingNutrients.join(', ')}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
              {(needsWeightCorrection.length > 0 || needsSearchCorrection.length > 0) && (
                <form className="mt-4 space-y-3" onSubmit={handleRecalculate}>
                  {needsWeightCorrection.map((ingredient) => (
                    <label key={`${ingredient.index}-${ingredient.name}`} className="block text-sm font-medium text-stone-700">
                      {ingredient.name} weight (grams)
                      <input
                        type="number"
                        min="0.1"
                        max="100000"
                        step="0.1"
                        value={weightCorrections[ingredient.index] || ''}
                        onChange={(event) => setWeightCorrections((current) => ({
                          ...current,
                          [ingredient.index]: event.target.value,
                        }))}
                        className="field-control mt-1"
                        placeholder="Enter measured weight"
                      />
                    </label>
                  ))}
                  {needsSearchCorrection.map((ingredient) => (
                    <label key={`search-${ingredient.index}-${ingredient.name}`} className="block text-sm font-medium text-stone-700">
                      Search FoodData Central for a better match for {ingredient.name}
                      <input
                        type="text"
                        maxLength="100"
                        value={searchCorrections[ingredient.index] || ''}
                        onChange={(event) => setSearchCorrections((current) => ({
                          ...current,
                          [ingredient.index]: event.target.value,
                        }))}
                        className="field-control mt-1"
                        placeholder="Try a clearer food name"
                      />
                    </label>
                  ))}
                  <button type="submit" className="button-secondary" disabled={isRecalculating}>
                    {isRecalculating ? 'Recalculating...' : 'Recalculate nutrition'}
                  </button>
                </form>
              )}
            </section>
          )}

          {(data.auditTrail?.estimatedConversions?.length > 0
            || data.auditTrail?.userWeightOverrides?.length > 0
            || data.auditTrail?.manualIngredientMatches?.length > 0) && (
            <details className="mt-5 rounded-xl border border-stone-200 bg-white/70 p-4">
              <summary className="cursor-pointer text-sm font-semibold text-stone-800">How ingredients were estimated or corrected</summary>
              {data.auditTrail?.estimatedConversions?.length > 0 && (
                <IngredientList
                  title="Estimated conversions"
                  ingredients={data.auditTrail.estimatedConversions.map((entry) => ({
                    ...entry,
                    name: entry.ingredient,
                    foodDescription: `${entry.amount} ${entry.unit} × ${entry.gramsPerUnit} g per ${entry.unit}`,
                  }))}
                  showDetails
                />
              )}
              {data.auditTrail?.userWeightOverrides?.length > 0 && (
                <IngredientList
                  title="Your weight corrections"
                  ingredients={data.auditTrail.userWeightOverrides.map((entry) => ({
                    ...entry,
                    name: entry.ingredient,
                    foodDescription: entry.type === 'package-weight-override'
                      ? `Package weight: ${entry.packageWeightGrams} g`
                      : 'Measured weight supplied by you',
                    weightSource: 'user-provided',
                  }))}
                  showDetails
                />
              )}
              {data.auditTrail?.manualIngredientMatches?.length > 0 && (
                <IngredientList
                  title="Your food match corrections"
                  ingredients={data.auditTrail.manualIngredientMatches.map((entry) => ({
                    ...entry,
                    name: entry.ingredient,
                    foodDescription: entry.resolved
                      ? `${entry.searchTerm} matched ${entry.foodDescription}`
                      : `${entry.searchTerm} did not return a usable USDA match`,
                  }))}
                  showDetails
                />
              )}
            </details>
          )}
            <p className="mt-4 text-xs text-stone-500">
              Source: <a href="https://fdc.nal.usda.gov/" target="_blank" rel="noreferrer" className="font-medium underline">USDA FoodData Central</a>
            </p>
          </details>
        </>
      ) : (
        <p role="status" className="mt-4 text-sm text-stone-700">Nutrition data isn’t available for this recipe yet.</p>
      )}
    </section>
  );
}
