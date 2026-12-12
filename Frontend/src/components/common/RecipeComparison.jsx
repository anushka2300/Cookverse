const nutrients = [
  ['calories', 'Calories', 'kcal'],
  ['protein', 'Protein', 'g'],
  ['carbohydrates', 'Carbohydrates', 'g'],
  ['fat', 'Fat', 'g'],
  ['fiber', 'Fiber', 'g'],
  ['sugar', 'Sugar', 'g'],
  ['sodium', 'Sodium', 'mg'],
];

export default function RecipeComparison({ recipes, onClear }) {
  if (recipes.length !== 2) return null;

  return (
    <section className="content-card mt-8 overflow-hidden">
      <header className="flex flex-wrap items-start justify-between gap-3 p-5 sm:p-6">
        <div>
          <p className="eyebrow">Nutrition comparison</p>
          <h3 className="mt-1 text-xl font-semibold text-stone-900">Compare per-serving estimates</h3>
          <p className="mt-2 text-sm text-stone-600">Nutrition estimates help compare recipes; they are not medical advice.</p>
        </div>
        <button type="button" className="button-quiet" onClick={onClear}>Clear comparison</button>
      </header>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
          <thead className="bg-stone-50 text-stone-600">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">Nutrient</th>
              {recipes.map((recipe) => <th scope="col" key={recipe._id} className="px-5 py-3 font-semibold text-stone-900">{recipe.strMeal}</th>)}
            </tr>
          </thead>
          <tbody>
            {nutrients.map(([key, label, unit]) => (
              <tr key={key} className="border-t border-stone-100">
                <th scope="row" className="px-5 py-3 font-medium text-stone-700">{label}</th>
                {recipes.map((recipe) => (
                  <td key={recipe._id} className="px-5 py-3 text-stone-600">
                    {recipe.nutritionPerServing[key]} {unit}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
