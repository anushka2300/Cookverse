import { useState } from 'react';
import { Pencil, Plus, X } from 'lucide-react';
import {
  getIngredientNameError,
  normalizeIngredientName,
  parseIngredientEntry,
} from '../../utils/ingredientDiscovery';
import { MAX_PANTRY_INGREDIENTS as MAX_INGREDIENTS } from '../../constants/pantry';

const MAX_ENTRY_LENGTH = 600;

export default function IngredientInput({ ingredients, onChange, suggestions }) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  const addIngredient = (event) => {
    event.preventDefault();
    const names = parseIngredientEntry(draft);
    if (!names.length) return;

    const added = [...ingredients];
    const problems = [];
    names.forEach((name) => {
      const nameError = getIngredientNameError(name);
      if (nameError) problems.push(`"${name}" ${nameError}`);
      else if (added.some((item) => normalizeIngredientName(item) === normalizeIngredientName(name))) {
        problems.push(`${name} is already in your list`);
      } else if (added.length >= MAX_INGREDIENTS) {
        problems.push(`${name} was skipped (limit of ${MAX_INGREDIENTS})`);
      } else added.push(name);
    });

    if (added.length > ingredients.length) onChange(added);
    // Keep only the rejected entries in the field so the user can fix them.
    const rejected = names.filter((name) => !added.includes(name) && getIngredientNameError(name));
    setDraft(rejected.join(', '));
    setError(problems.length ? `${problems.join('. ')}.` : '');
  };

  const removeIngredient = (name) => onChange(ingredients.filter((item) => item !== name));

  const editIngredient = (name) => {
    removeIngredient(name);
    setDraft(name);
    setError('');
  };

  return (
    <div>
      <form className="flex gap-2" onSubmit={addIngredient}>
        <label className="sr-only" htmlFor="pantry-ingredient">Ingredient</label>
        <input
          id="pantry-ingredient"
          list="pantry-ingredient-suggestions"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="field-control"
          placeholder="e.g. tomato, onion, paneer"
          autoComplete="off"
          maxLength={MAX_ENTRY_LENGTH}
        />
        <datalist id="pantry-ingredient-suggestions">
          {suggestions.map((suggestion) => <option key={suggestion} value={suggestion} />)}
        </datalist>
        <button type="submit" className="button-primary shrink-0">
          <Plus size={16} aria-hidden="true" /> Add
        </button>
      </form>
      <p className="mt-1.5 text-xs text-stone-500">Add one, or paste several separated by commas or as a numbered list.</p>
      {error && <p role="alert" className="mt-2 text-sm text-rose-700">{error}</p>}

      {ingredients.length > 0 ? (
        <ul aria-label="Your ingredients" className="mt-4 flex flex-wrap gap-2">
          {ingredients.map((name) => (
            <li key={name} className="inline-flex items-center rounded-full bg-orange-50 text-sm text-orange-950">
              <button
                type="button"
                onClick={() => editIngredient(name)}
                className="inline-flex items-center gap-1.5 rounded-l-full py-1.5 pl-3 pr-1.5 hover:bg-orange-100"
                aria-label={`Edit ${name}`}
              >
                {name}
                <Pencil size={12} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => removeIngredient(name)}
                className="rounded-r-full py-1.5 pl-1 pr-2.5 hover:bg-orange-100"
                aria-label={`Remove ${name}`}
              >
                <X size={14} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-stone-500">No ingredients yet. Add a few, or scan a photo of your groceries.</p>
      )}
    </div>
  );
}
