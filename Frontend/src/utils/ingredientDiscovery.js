import { getRecipeIngredients } from './dietaryPreferences';

const INGREDIENT_SYNONYMS = {
  capsicum: 'bell pepper',
  chickpeas: 'chickpea',
  'chick peas': 'chickpea',
  aubergine: 'eggplant',
  aubergines: 'eggplant',
  'bell peppers': 'bell pepper',
  coriander: 'cilantro',
  'coriander leaves': 'cilantro',
  courgette: 'zucchini',
  'fresh coriander': 'cilantro',
  garbanzo: 'chickpea',
  'garbanzo beans': 'chickpea',
  'green onion': 'scallion',
  'green onions': 'scallion',
  'spring onion': 'scallion',
  'spring onions': 'scallion',
};

const SUBSTITUTIONS = {
  basil: ['oregano', 'Italian seasoning'],
  butter: ['olive oil'],
  'bell pepper': ['poblano pepper'],
  chickpea: ['white beans', 'lentils'],
  chicken: ['tofu', 'chickpeas'],
  cilantro: ['parsley'],
  egg: ['flax egg (for binding)', 'commercial egg replacer'],
  eggplant: ['zucchini'],
  fish: ['tofu', 'hearts of palm'],
  garlic: ['garlic powder'],
  'green onion': ['chives'],
  'olive oil': ['neutral vegetable oil'],
  onion: ['shallot', 'leek'],
  parmesan: ['pecorino', 'nutritional yeast'],
  potato: ['sweet potato'],
  tomato: ['canned diced tomatoes'],
  zucchini: ['yellow summer squash'],
};

export const COMMON_INGREDIENTS = [
  'Bell pepper', 'Black beans', 'Broccoli', 'Carrot', 'Chicken', 'Chickpeas',
  'Cilantro', 'Egg', 'Eggplant', 'Garlic', 'Ginger', 'Lentils', 'Mushrooms',
  'Onion', 'Paneer', 'Pasta', 'Potato', 'Rice', 'Spinach', 'Tomato', 'Tofu',
  'Zucchini',
];

export function normalizeIngredientName(name) {
  const normalized = name.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, ' ').replace(/\s+/g, ' ').trim();
  if (INGREDIENT_SYNONYMS[normalized]) return INGREDIENT_SYNONYMS[normalized];
  const words = normalized.split(' ');
  const lastWord = words.pop() || '';
  const singular = lastWord.endsWith('ies')
    ? `${lastWord.slice(0, -3)}y`
    : lastWord.endsWith('oes')
      ? lastWord.slice(0, -2)
      : lastWord.endsWith('s') && !/(?:ss|us|is)$/.test(lastWord)
        ? lastWord.slice(0, -1)
        : lastWord;
  const singularPhrase = [...words, singular].join(' ');
  return INGREDIENT_SYNONYMS[singularPhrase] || singularPhrase;
}

function isIngredientMatch(availableName, requiredName) {
  const available = normalizeIngredientName(availableName);
  const required = normalizeIngredientName(requiredName);
  if (!available || !required) return false;
  if (available === required) return true;

  const availableWords = new Set(available.split(' '));
  const requiredWords = required.split(' ');
  return requiredWords.every((word) => availableWords.has(word));
}

export function getIngredientMatch(recipe, availableIngredients = []) {
  const recipeIngredients = getRecipeIngredients(recipe);
  const matchedIngredients = recipeIngredients.filter((requiredName) => (
    availableIngredients.some((available) => isIngredientMatch(available.name, requiredName))
  ));
  const missingIngredients = recipeIngredients.filter((requiredName) => (
    !availableIngredients.some((available) => isIngredientMatch(available.name, requiredName))
  ));
  const availableMatchCount = availableIngredients.filter((available) => (
    recipeIngredients.some((requiredName) => isIngredientMatch(available.name, requiredName))
  )).length;

  return {
    matchedIngredients,
    missingIngredients,
    availableMatchCount,
    matchCount: matchedIngredients.length,
    totalCount: recipeIngredients.length,
    percentage: recipeIngredients.length
      ? Math.round((matchedIngredients.length / recipeIngredients.length) * 100)
      : 0,
  };
}

export function getIngredientSubstitutions(ingredientName) {
  const normalized = normalizeIngredientName(ingredientName);
  return SUBSTITUTIONS[normalized] || [];
}

export function getIngredientSuggestions(recipes) {
  const names = new Set(COMMON_INGREDIENTS);
  recipes.forEach((recipe) => getRecipeIngredients(recipe).forEach((name) => names.add(name)));
  return [...names].sort((first, second) => first.localeCompare(second));
}

export function findRecipesByIngredients(recipes, availableIngredients, mode = 'some', cuisine = '') {
  if (availableIngredients.length === 0) return [];
  return recipes
    .map((recipe) => ({ recipe, match: getIngredientMatch(recipe, availableIngredients) }))
    .filter(({ recipe, match }) => match.matchCount > 0
      && (mode !== 'all' || match.availableMatchCount === availableIngredients.length)
      && (!cuisine || (recipe.cuisine || recipe.strArea) === cuisine))
    .sort((first, second) => second.match.percentage - first.match.percentage
      || second.match.matchCount - first.match.matchCount);
}

/**
 * Applies pantry filters to a catalog recipe. Filters the recipe has no data for
 * (for example difficulty on an older recipe) exclude it, so results stay honest.
 */
export function matchesPantryFilters(recipe, { maxMinutes, difficulty } = {}) {
  if (maxMinutes) {
    const total = Number(recipe.prepTimeMinutes || 0) + Number(recipe.cookTimeMinutes || 0);
    if (!total || total > Number(maxMinutes)) return false;
  }
  if (difficulty && recipe.difficulty?.toLowerCase() !== difficulty.toLowerCase()) return false;
  return true;
}

const LIST_SEPARATOR = /[\n,;•]+|\s*\d+[.)]\s+|\s+-\s+|^\s*-\s*/;

/** Splits pasted text ("1. Corn 2. Capsicum", "corn, capsicum", one per line) into ingredient names. */
export function parseIngredientEntry(text) {
  return String(text || '')
    .split(LIST_SEPARATOR)
    .map((part) => part.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

/**
 * Light plausibility check so obvious typos or keyboard mashing ("dsds", "123")
 * are not treated as ingredients. Returns an error message or an empty string.
 */
export function getIngredientNameError(name) {
  if (name.length < 2) return 'is too short';
  if (name.length > 60) return 'is longer than 60 characters';
  if (!/^[\p{L}][\p{L} '\-&.()]*$/u.test(name)) return 'should contain only letters';
  const letters = name.toLowerCase().replace(/[^\p{L}]/gu, '');
  if (/^[a-z]+$/.test(letters)) {
    if (!/[aeiouy]/.test(letters)) return "doesn't look like an ingredient";
    if (/(.)\1{2,}/.test(letters) || /^(.{1,3})\1{2,}$/.test(letters)) return "doesn't look like an ingredient";
  }
  return '';
}
