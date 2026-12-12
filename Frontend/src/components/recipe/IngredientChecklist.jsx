import { useState } from 'react';
import { getIngredientSubstitutions } from '../../utils/ingredientDiscovery';
import { formatIngredientAmount, getIngredientName } from '../../utils/recipeScaling';

/** Ingredients with tick-off checkboxes and scaled, right-aligned amounts. */
export default function IngredientChecklist({ ingredients = [], servingFactor = 1, showQuickSwaps = true }) {
  const [checked, setChecked] = useState(() => new Set());

  const toggle = (index) => setChecked((current) => {
    const next = new Set(current);
    if (next.has(index)) next.delete(index);
    else next.add(index);
    return next;
  });

  return (
    <section className="content-card p-5 sm:p-6">
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-semibold text-stone-900">Ingredients</h2>
        <span className="text-xs text-stone-500">{ingredients.length} items</span>
      </div>
      {ingredients.length ? (
        <ul className="mt-3 divide-y divide-stone-100">
          {ingredients.map((ingredient, index) => {
            const name = getIngredientName(ingredient);
            const amount = typeof ingredient === 'string'
              ? ingredient.slice(name.length + 3)
              : formatIngredientAmount(ingredient, servingFactor);
            const swaps = showQuickSwaps ? getIngredientSubstitutions(name) : [];
            const isChecked = checked.has(index);
            return (
              <li key={`${name}-${index}`} className="py-2.5">
                <label className="flex cursor-pointer items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggle(index)}
                    className="size-4 shrink-0 rounded-full accent-orange-700"
                  />
                  <span className={`flex-1 ${isChecked ? 'text-stone-400 line-through' : 'text-stone-800'}`}>{name}</span>
                  {amount && <span className="shrink-0 font-mono text-xs text-stone-600">{amount}</span>}
                </label>
                {swaps.length > 0 && <p className="ml-7 mt-0.5 text-xs text-stone-500">Swap: {swaps.join(', ')}</p>}
              </li>
            );
          })}
        </ul>
      ) : <p className="mt-3 text-sm text-stone-500">No ingredients listed yet.</p>}
    </section>
  );
}
