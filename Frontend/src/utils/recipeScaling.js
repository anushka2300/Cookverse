/** Number of servings a recipe was written for, defaulting to 1. */
export function getServingsCount(recipe) {
  const explicitCount = Number(recipe.servingsCount);
  if (Number.isFinite(explicitCount) && explicitCount > 0) return explicitCount;

  const servingsText = recipe.servings?.toString().match(/\d+(?:\.\d+)?/);
  return servingsText ? Number(servingsText[0]) : 1;
}

export function scaleQuantity(quantity, factor) {
  if (!quantity || factor === 1) return quantity;

  const match = quantity.toString().match(/^\s*(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?\s*[¼½¾⅓⅔⅛⅜⅝⅞]|[¼½¾⅓⅔⅛⅜⅝⅞]|\d+(?:\.\d+)?)(?=\s|[a-zA-Z]|$)(.*)$/);
  if (!match) return quantity;

  const originalValue = parseQuantityValue(match[1]);
  if (!Number.isFinite(originalValue)) return quantity;
  const scaledValue = originalValue * factor;
  const displayValue = Number.isInteger(scaledValue)
    ? scaledValue.toString()
    : Number(scaledValue.toFixed(2)).toString();

  return `${displayValue}${match[2]}`;
}

function parseQuantityValue(value) {
  const unicodeFractions = { '¼': 0.25, '½': 0.5, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875 };
  const unicodeMatch = value.match(/^(\d+)?\s*([¼½¾⅓⅔⅛⅜⅝⅞])$/);
  if (unicodeMatch) return Number(unicodeMatch[1] || 0) + unicodeFractions[unicodeMatch[2]];

  const parts = value.trim().split(/\s+/);
  const fraction = parts[parts.length - 1];
  if (fraction.includes('/')) {
    const [numerator, denominator] = fraction.split('/').map(Number);
    if (!denominator) return Number.NaN;
    return (parts.length > 1 ? Number(parts[0]) : 0) + numerator / denominator;
  }
  return Number(fraction);
}

/** Display text for an ingredient's quantity and unit, scaled by a serving factor. */
export function formatIngredientAmount(ingredient, factor = 1) {
  if (typeof ingredient === 'string' || !ingredient) return '';
  const quantity = ingredient.quantity ? String(scaleQuantity(ingredient.quantity, factor)) : '';
  const unit = ingredient.unit && !quantity.toLowerCase().trim().endsWith(ingredient.unit.toLowerCase().trim())
    ? ingredient.unit
    : '';
  return [quantity, unit].filter(Boolean).join(' ');
}

export function getIngredientName(ingredient) {
  if (typeof ingredient !== 'string') return ingredient?.name || '';
  const separator = ingredient.indexOf(' - ');
  return separator < 0 ? ingredient : ingredient.slice(0, separator);
}
