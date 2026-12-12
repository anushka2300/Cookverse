import { Lightbulb, Repeat } from 'lucide-react';

/** AI-provided substitutions and cooking tips; renders nothing when neither exists. */
export default function RecipeExtras({ recipe }) {
  const tips = Array.isArray(recipe.tips) ? recipe.tips.filter(Boolean) : [];
  const substitutions = Array.isArray(recipe.substitutions)
    ? recipe.substitutions.filter((item) => item?.ingredient && item?.alternative)
    : [];
  if (!tips.length && !substitutions.length) return null;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {substitutions.length > 0 && (
        <section className="content-card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-stone-900">
            <Repeat size={18} className="text-orange-700" aria-hidden="true" /> Substitutions
          </h2>
          <ul className="mt-3 space-y-3">
            {substitutions.map((item) => (
              <li key={`${item.ingredient}-${item.alternative}`} className="text-sm leading-6 text-stone-700">
                <p><span className="font-semibold">{item.ingredient}</span> → {item.alternative}</p>
                {item.quantityNote && <p className="text-stone-600">{item.quantityNote}</p>}
                {item.impact && <p className="text-xs text-stone-500">{item.impact}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
      {tips.length > 0 && (
        <section className="content-card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-stone-900">
            <Lightbulb size={18} className="text-orange-700" aria-hidden="true" /> Cooking tips
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-stone-700">
            {tips.map((tip) => <li key={tip}>{tip}</li>)}
          </ul>
        </section>
      )}
    </div>
  );
}
