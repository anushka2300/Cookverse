import { ChefHat, Users } from 'lucide-react';

export default function RecipeDetails({ recipe }) {
  const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
  const steps = Array.isArray(recipe.steps) ? recipe.steps : [];
  const title = recipe.strMeal || recipe.name || 'Recipe';
  const image = recipe.strMealThumb || recipe.imageUrl;

  return (
    <article className="site-container max-w-5xl">
      <header className="mb-8 grid gap-6 sm:grid-cols-[220px_1fr] sm:items-center">
        {image && <img src={image} alt={title} className="aspect-square w-full rounded-2xl bg-stone-100 object-cover shadow-soft sm:size-56" />}
        <div>
          <p className="eyebrow">Cookverse recipe</p>
          <h1 className="mt-2 flex items-center gap-3 text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
            <ChefHat className="size-8 shrink-0 text-orange-700" />{title}
          </h1>
          {recipe.servings && <p className="mt-4 inline-flex items-center gap-2 text-sm text-stone-600"><Users size={17} />{recipe.servings}</p>}
        </div>
      </header>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="content-card p-5 sm:p-7">
          <h2 className="text-xl font-semibold text-stone-900">Ingredients</h2>
          {ingredients.length ? <ul className="mt-5 divide-y divide-stone-100">
            {ingredients.map((ingredient, index) => {
              const label = typeof ingredient === 'string'
                ? ingredient
                : `${ingredient.name}${ingredient.quantity ? ` - ${ingredient.quantity}` : ''}`;
              return <li key={`${label}-${index}`} className="flex gap-3 py-3 text-sm leading-6 text-stone-700"><span className="mt-2 size-2 shrink-0 rounded-full bg-orange-500" />{label}</li>;
            })}
          </ul> : <p className="mt-4 text-sm text-stone-500">No ingredients listed yet.</p>}
        </section>
        <section className="content-card p-5 sm:p-7">
          <h2 className="text-xl font-semibold text-stone-900">Instructions</h2>
          {steps.length ? <ol className="mt-5 space-y-4">
            {steps.map((step, index) => <li key={`${step}-${index}`} className="flex gap-3 text-sm leading-6 text-stone-700">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-orange-100 text-xs font-semibold text-orange-800">{index + 1}</span>
              <span>{step}</span>
            </li>)}
          </ol> : <p className="mt-4 text-sm text-stone-500">No instructions listed yet.</p>}
        </section>
      </div>
    </article>
  );
}
