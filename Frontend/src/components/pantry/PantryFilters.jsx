const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];
const TIME_OPTIONS = [15, 30, 45, 60, 90];
const EQUIPMENT = ['stovetop', 'oven', 'microwave', 'air fryer', 'pressure cooker', 'blender'];

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

export default function PantryFilters({ filters, onChange }) {
  const update = (event) => onChange({ ...filters, [event.target.name]: event.target.value });
  const toggleEquipment = (item) => onChange({
    ...filters,
    equipment: filters.equipment.includes(item)
      ? filters.equipment.filter((value) => value !== item)
      : [...filters.equipment, item],
  });

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm font-medium text-stone-700">
          Meal
          <select name="mealType" value={filters.mealType} onChange={update} className="field-control mt-1">
            <option value="">Any meal</option>
            {MEAL_TYPES.map((meal) => <option key={meal} value={meal}>{capitalize(meal)}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium text-stone-700">
          Ready within
          <select name="maxMinutes" value={filters.maxMinutes} onChange={update} className="field-control mt-1">
            <option value="">Any time</option>
            {TIME_OPTIONS.map((minutes) => <option key={minutes} value={minutes}>{minutes} min</option>)}
          </select>
        </label>
        <label className="text-sm font-medium text-stone-700">
          Servings
          <select name="servings" value={filters.servings} onChange={update} className="field-control mt-1">
            <option value="">Any</option>
            {Array.from({ length: 8 }, (_, index) => index + 1).map((count) => (
              <option key={count} value={count}>{count}</option>
            ))}
          </select>
        </label>
      </div>
      <fieldset className="mt-4">
        <legend className="text-sm font-medium text-stone-700">Equipment I have <span className="font-normal text-stone-500">(AI suggestions only)</span></legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {EQUIPMENT.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={filters.equipment.includes(item)}
              onClick={() => toggleEquipment(item)}
              className={`rounded-full border px-3 py-1 text-sm transition ${
                filters.equipment.includes(item)
                  ? 'border-orange-500 bg-orange-50 text-orange-950'
                  : 'border-stone-200 text-stone-600 hover:border-orange-300'
              }`}
            >
              {capitalize(item)}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
