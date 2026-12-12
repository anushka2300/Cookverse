const preferences = [
  { value: 'vegetarian', label: 'Vegetarian', detail: 'No meat, fish, or seafood' },
  { value: 'non-vegetarian', label: 'Non-vegetarian', detail: 'Include meat or seafood' },
  { value: 'both', label: 'Both', detail: 'Show both recipe types' },
];

export default function DietaryPreferenceSelector({ value, onChange, compact = false }) {
  return (
    <fieldset>
      <legend className={compact ? 'text-xs font-medium text-stone-600' : 'text-sm font-semibold text-stone-800'}>Dietary preference</legend>
      <div className={compact ? 'mt-1.5 grid grid-cols-3 gap-1.5' : 'mt-2 grid gap-2 sm:grid-cols-3'}>
        {preferences.map((preference) => (
          <button
            type="button"
            key={preference.value}
            aria-pressed={value === preference.value}
            onClick={() => onChange(preference.value)}
            className={`rounded-xl border text-left transition ${compact ? 'px-2 py-1.5 text-center' : 'px-3 py-2'} ${
              value === preference.value
                ? 'border-orange-500 bg-orange-50 text-orange-950'
                : 'border-stone-200 bg-white text-stone-700 hover:border-orange-300'
            }`}
          >
            <span className={`block font-semibold ${compact ? 'text-xs' : 'text-sm'}`}>{preference.label}</span>
            {!compact && <span className="mt-0.5 block text-xs text-stone-500">{preference.detail}</span>}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
