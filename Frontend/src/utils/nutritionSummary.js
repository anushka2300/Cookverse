// Thresholds are per serving and based on common front-of-pack guidance
// (2,000 kcal / 2,300 mg sodium daily reference). They are guides, not medical advice.
const KCAL_PER_GRAM = { protein: 4, carbohydrates: 4, fat: 9 };

const isNumber = (value) => value != null && Number.isFinite(Number(value));

export function getCalorieLabel(calories) {
  if (!isNumber(calories)) return '';
  if (calories < 300) return 'Light';
  if (calories <= 600) return 'Moderate';
  return 'Hearty';
}

/** Share of calories from each macro, rounded so the three add up to 100. */
export function getMacroShares(values = {}) {
  const energy = Object.fromEntries(Object.entries(KCAL_PER_GRAM)
    .map(([key, factor]) => [key, isNumber(values[key]) ? Number(values[key]) * factor : 0]));
  const total = energy.protein + energy.carbohydrates + energy.fat;
  if (!total) return null;
  const protein = Math.round((energy.protein / total) * 100);
  const fat = Math.round((energy.fat / total) * 100);
  return { protein, carbohydrates: Math.max(0, 100 - protein - fat), fat };
}

/** Up to three plain-language highlights for one serving. */
export function getNutritionHighlights(values = {}) {
  const highlights = [];
  if (isNumber(values.protein) && values.protein >= 15) highlights.push({ label: 'Good protein', tone: 'good' });
  if (isNumber(values.fiber) && values.fiber >= 5) highlights.push({ label: 'High in fibre', tone: 'good' });
  if (isNumber(values.sodium) && values.sodium > 600) highlights.push({ label: 'High in salt', tone: 'warn' });
  if (isNumber(values.sugar) && values.sugar > 15) highlights.push({ label: 'High in sugar', tone: 'warn' });
  if (isNumber(values.fat) && values.fat > 20) highlights.push({ label: 'Rich in fat', tone: 'warn' });
  return highlights.slice(0, 3);
}

export function formatAmount(value, unit) {
  if (!isNumber(value)) return '—';
  const number = Number(value);
  const rounded = number >= 100 || unit === 'kcal' ? Math.round(number) : Math.round(number * 10) / 10;
  return `${rounded}${unit === 'kcal' ? '' : ` ${unit}`}`;
}
