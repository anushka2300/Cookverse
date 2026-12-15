import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Carrot, Sparkles } from 'lucide-react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useSaveFavorite from '../hooks/useSaveFavorite';
import { aiService, dishService } from '../services/api';
import {
  findRecipesByIngredients,
  getIngredientMatch,
  getIngredientSuggestions,
  matchesPantryFilters,
} from '../utils/ingredientDiscovery';
import { matchesDietaryPreference } from '../utils/dietaryPreferences';
import { buildLoginState } from '../utils/loginRedirect';
import DietaryPreferenceSelector from '../components/common/DietaryPreferenceSelector';
import DishCard from '../components/common/DishCard';
import FavoriteButton from '../components/common/FavoriteButton';
import RecipeDetails from '../components/common/RecipeDetails';
import IngredientInput from '../components/pantry/IngredientInput';
import IngredientPhotoDetector from '../components/pantry/IngredientPhotoDetector';
import PantryFilters from '../components/pantry/PantryFilters';
import { EMPTY_PANTRY_FILTERS, MAX_PANTRY_INGREDIENTS as MAX_INGREDIENTS } from '../constants/pantry';

const PREFERENCES = ['vegetarian', 'non-vegetarian', 'both'];
const MAX_CATALOG_MATCHES = 6;

function toAIRequestFilters(filters) {
  return {
    mealType: filters.mealType || undefined,
    maxMinutes: filters.maxMinutes ? Number(filters.maxMinutes) : undefined,
    difficulty: filters.difficulty || undefined,
    cuisine: filters.cuisine || undefined,
    servings: filters.servings ? Number(filters.servings) : undefined,
    equipment: filters.equipment,
  };
}

function SuggestionSkeletons() {
  return (
    <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Generating recipe ideas">
      {[1, 2, 3].map((card) => (
        <div key={card} className="content-card overflow-hidden">
          <div className="aspect-[4/3] animate-pulse bg-stone-100" />
          <div className="space-y-2 p-4">
            <div className="h-4 w-2/3 animate-pulse rounded bg-stone-100" />
            <div className="h-3 w-full animate-pulse rounded bg-stone-100" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-stone-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function PantryPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const initialPreference = searchParams.get('dietaryPreference');
  const [dietaryPreference, setDietaryPreference] = useState(
    PREFERENCES.includes(initialPreference) ? initialPreference : 'both',
  );
  const [ingredients, setIngredients] = useState([]);
  const [filters, setFilters] = useState(EMPTY_PANTRY_FILTERS);
  const [catalog, setCatalog] = useState([]);
  const [catalogError, setCatalogError] = useState('');
  const [aiRecipes, setAIRecipes] = useState([]);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [aiError, setAIError] = useState('');
  const [unrecognized, setUnrecognized] = useState([]);
  const [selectedAIRecipe, setSelectedAIRecipe] = useState(null);
  const favorites = useSaveFavorite();

  useEffect(() => {
    let isActive = true;
    dishService.getDishes()
      .then((dishes) => { if (isActive) setCatalog(dishes); })
      .catch(() => { if (isActive) setCatalogError('Saved recipes could not be loaded, but AI suggestions still work.'); });
    return () => { isActive = false; };
  }, []);

  // AI suggestions were generated for a specific preference and filter set; discard them when those change.
  const clearAISuggestions = () => {
    setAIRecipes([]);
    setAIError('');
    setUnrecognized([]);
  };
  const changePreference = (preference) => {
    setDietaryPreference(preference);
    clearAISuggestions();
  };
  const changeFilters = (nextFilters) => {
    setFilters(nextFilters);
    clearAISuggestions();
  };

  const suggestions = useMemo(() => getIngredientSuggestions(catalog), [catalog]);
  const availableIngredients = useMemo(() => ingredients.map((name) => ({ name })), [ingredients]);

  const catalogMatches = useMemo(() => findRecipesByIngredients(
    catalog.filter((recipe) => matchesDietaryPreference(recipe, dietaryPreference)
      && matchesPantryFilters(recipe, filters)),
    availableIngredients,
    'some',
    filters.cuisine,
  ).slice(0, MAX_CATALOG_MATCHES), [availableIngredients, catalog, dietaryPreference, filters]);

  const aiMatches = useMemo(() => aiRecipes.map((recipe, index) => ({
    recipe,
    // DishCard needs a key and a display name; the real recipe object stays free of a fake database id.
    card: { ...recipe, _id: `ai-${index}`, strMeal: recipe.name },
    match: getIngredientMatch(recipe, availableIngredients),
  })), [aiRecipes, availableIngredients]);

  const addIngredients = useCallback((names) => {
    setIngredients((current) => {
      const existing = new Set(current.map((name) => name.toLowerCase()));
      const additions = names.filter((name) => !existing.has(name.toLowerCase()));
      return [...current, ...additions].slice(0, MAX_INGREDIENTS);
    });
  }, []);

  const suggestRecipes = async () => {
    setIsSuggesting(true);
    setAIError('');
    setAIRecipes([]);
    setUnrecognized([]);
    try {
      const result = await aiService.suggestRecipes({
        ingredients,
        dietaryPreference,
        filters: toAIRequestFilters(filters),
      });
      setAIRecipes(result.recipes);
      setUnrecognized(result.unrecognizedIngredients);
    } catch (requestError) {
      setAIError(requestError.message || 'Could not suggest recipes right now.');
    } finally {
      setIsSuggesting(false);
    }
  };

  const openCatalogRecipe = (id) => navigate(`/${id}?dietaryPreference=${encodeURIComponent(dietaryPreference)}`);
  const openAIRecipe = (cardId) => {
    const match = aiMatches.find(({ card }) => card._id === cardId);
    if (match) {
      setSelectedAIRecipe(match.recipe);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (selectedAIRecipe) {
    return (
      <div className="page-section">
        <div className="site-container py-8 sm:py-10">
          <button type="button" className="button-quiet mb-5" onClick={() => setSelectedAIRecipe(null)}>
            <ArrowLeft size={16} aria-hidden="true" /> Back to suggestions
          </button>
          <RecipeDetails
            recipe={selectedAIRecipe}
            onSave={() => favorites.toggleFavorite(selectedAIRecipe)}
            isSaving={favorites.isSaving(selectedAIRecipe)}
            isSaved={favorites.isSaved(selectedAIRecipe)}
          />
        </div>
      </div>
    );
  }

  const hasIngredients = ingredients.length > 0;

  return (
    <div className="page-section">
      <div className="site-container space-y-6 py-2 sm:py-4">
        <header className="">
          <p className="eyebrow inline-flex items-center gap-1.5"><Carrot size={14} aria-hidden="true" /> Pantry to recipe</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-950 sm:text-2xl">What can I cook with what I have?</h1>
          <p className="mt-3 text-sm leading-6 text-stone-600 sm:text-sm">
            Add your ingredients by typing or scanning a photo, pick your preference, and we’ll find recipes that use them.
          </p>
        </header>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <section className="content-card flex h-full flex-col p-5 sm:p-6" aria-labelledby="pantry-ingredients-heading">
            <h2 id="pantry-ingredients-heading" className="text-lg font-semibold text-stone-900">
              1. Your ingredients <span className="text-sm font-normal text-stone-500">({ingredients.length}/{MAX_INGREDIENTS})</span>
            </h2>
            <div className="mt-4">
              <IngredientInput ingredients={ingredients} onChange={setIngredients} suggestions={suggestions} />
            </div>
            <div className="min-h-5 flex-1" aria-hidden="true" />
            <div className="border-t border-stone-100 pt-5">
              <IngredientPhotoDetector isSignedIn={Boolean(user)} onAddIngredients={addIngredients} />
            </div>
          </section>

          <section className="content-card h-full p-5 sm:p-6" aria-labelledby="pantry-preferences-heading">
            <h2 id="pantry-preferences-heading" className="text-lg font-semibold text-stone-900">2. Preferences</h2>
            <div className="mt-4">
              <DietaryPreferenceSelector value={dietaryPreference} onChange={changePreference} />
            </div>
            <div className="mt-5">
              <PantryFilters filters={filters} onChange={changeFilters} />
            </div>
          </section>
        </div>

        <section aria-labelledby="ai-suggestions-heading" className="content-card p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="ai-suggestions-heading" className="text-lg font-semibold text-stone-900">3. Recipe ideas for your ingredients</h2>
              <p className="mt-1 text-sm text-stone-600">
                AI-generated recipes that follow your preference. Ingredient lists are checked, including stocks and sauces.
              </p>
            </div>
            {user ? (
              <button
                type="button"
                className="button-primary"
                onClick={suggestRecipes}
                disabled={!hasIngredients || isSuggesting}
              >
                <Sparkles size={16} aria-hidden="true" />
                {isSuggesting ? 'Thinking...' : aiRecipes.length ? 'Suggest different recipes' : 'Suggest recipes'}
              </button>
            ) : (
              <button
                type="button"
                className="button-primary"
                onClick={() => navigate('/login', { state: buildLoginState(location, 'Log in to get AI recipe ideas for your ingredients.') })}
              >
                Log in for AI ideas
              </button>
            )}
          </div>
          {!hasIngredients && <p className="mt-4 text-sm text-stone-500">Add at least one ingredient to get suggestions.</p>}
          {aiError && <p role="alert" className="feedback-error mt-4">{aiError}</p>}
          {unrecognized.length > 0 && (
            <div role="status" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-950">
              These don’t look like food, so they were ignored: <strong>{unrecognized.join(', ')}</strong>.
              <button
                type="button"
                className="ml-2 font-semibold underline"
                onClick={() => {
                  const ignored = new Set(unrecognized.map((name) => name.toLowerCase()));
                  setIngredients((current) => current.filter((name) => !ignored.has(name.toLowerCase())));
                  setUnrecognized([]);
                }}
              >
                Remove them from my list
              </button>
            </div>
          )}
          {isSuggesting && <SuggestionSkeletons />}
          {aiMatches.length > 0 && (
            <>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {aiMatches.map(({ recipe, card, match }) => (
                  <DishCard
                    key={card._id}
                    dish={card}
                    onSelect={openAIRecipe}
                    matchDetails={match}
                    secondaryAction={(
                      <FavoriteButton
                        onClick={() => favorites.toggleFavorite(recipe)}
                        isSaved={favorites.isSaved(recipe)}
                        isSaving={favorites.isSaving(recipe)}
                        label={recipe.name}
                      />
                    )}
                  />
                ))}
              </div>
              <p className="mt-3 text-xs text-stone-500">
                Times, quantities and nutrition for AI recipes are estimates. Open a recipe for its nutrition breakdown.
              </p>
            </>
          )}
        </section>

        {hasIngredients && (
          <section aria-labelledby="catalog-matches-heading">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 id="catalog-matches-heading" className="text-lg font-semibold text-stone-900">From the CookVerse collection</h2>
              <span className="text-sm text-stone-500">{catalogMatches.length} found</span>
            </div>
            {catalogError && <p className="mt-3 text-sm text-amber-800">{catalogError}</p>}
            {catalogMatches.length ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {catalogMatches.map(({ recipe, match }) => (
                  <DishCard key={recipe._id} dish={recipe} onSelect={openCatalogRecipe} matchDetails={match} />
                ))}
              </div>
            ) : !catalogError && (
              <p className="mt-3 rounded-xl bg-stone-50 p-4 text-sm text-stone-600">
                No saved recipes match these ingredients and filters yet. Try the AI suggestions above.
              </p>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
