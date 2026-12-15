import { useState, useEffect, useCallback, useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Camera, Carrot } from "lucide-react";
import { dishService } from "../services/api";
import { filterRecipes, getRecipeFilterOptions } from "../utils/recipeFilters";
import DishCard from "../components/common/DishCard";
import RecipeComparison from "../components/common/RecipeComparison";
import PageHeading from "../components/common/PageHeading";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";
import DietaryPreferenceSelector from "../components/common/DietaryPreferenceSelector";

const HomePage = () => {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [comparisonIds, setComparisonIds] = useState([]);
  const [dietaryPreference, setDietaryPreference] = useState("both");
  const [filters, setFilters] = useState({
    category: "",
    cuisine: "",
    dietaryTag: "",
    maxMinutes: "",
    minProtein: "",
    maxCalories: "",
  });
  const navigate = useNavigate();
  const location = useLocation();

  const queryParams = new URLSearchParams(location.search);
  const searchQuery = queryParams.get("query")?.toLowerCase() || "";

  const handlePlatter = (id) => {
    navigate(
      `/${id}?dietaryPreference=${encodeURIComponent(dietaryPreference)}`,
    );
  };

  const getDishes = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const dishes = await dishService.getDishes();

      setData(dishes);
    } catch (requestError) {
      setError(
        requestError.message || "Could not load dishes. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    getDishes();
  }, [getDishes]);

  useEffect(() => {
    const preference = new URLSearchParams(location.search).get(
      "dietaryPreference",
    );
    if (["vegetarian", "non-vegetarian", "both"].includes(preference)) {
      setDietaryPreference(preference);
    }
  }, [location.search]);

  const filterOptions = useMemo(() => getRecipeFilterOptions(data), [data]);
  const filteredDishes = useMemo(
    () =>
      filterRecipes(data, {
        query: searchQuery,
        dietaryPreference,
        ...filters,
      }),
    [data, dietaryPreference, filters, searchQuery],
  );
  const comparisonRecipes = useMemo(
    () =>
      comparisonIds
        .map((id) => data.find((dish) => dish._id === id))
        .filter(Boolean),
    [comparisonIds, data],
  );

  const hasActiveFilters =
    Boolean(searchQuery) ||
    dietaryPreference !== "both" ||
    Object.values(filters).some(Boolean);

  const updateFilter = (event) => {
    setFilters((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const toggleComparison = (dishId) => {
    setComparisonIds((current) =>
      current.includes(dishId)
        ? current.filter((id) => id !== dishId)
        : current.length < 2
          ? [...current, dishId]
          : current,
    );
  };

  return (
    <div className="page-section">
      <section className="hero-panel">
        <div className="site-container py-4 sm:py-6">
          <p className="eyebrow">Your kitchen companion</p>
          <h1 className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-stone-950 sm:text-2xl">
            What would you like to do today?
          </h1>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <Link
              to={`/pantry?dietaryPreference=${encodeURIComponent(dietaryPreference)}`}
              className="content-card group flex items-start gap-4 p-5 transition hover:border-orange-300 sm:p-6"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
                <Carrot size={24} aria-hidden="true" />
              </span>
              <span className="flex-1">
                <span className="block text-lg font-semibold text-stone-900">
                  Cook with what I have
                </span>
                <span className="mt-1 block text-sm leading-6 text-stone-600">
                  Type or scan your ingredients and get recipes that use them,
                  with what’s still missing.
                </span>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-orange-700">
                  Find recipes{" "}
                  <ArrowRight
                    size={15}
                    className="transition group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </span>
            </Link>
            <Link
              to={`/generateRecipe?dietaryPreference=${encodeURIComponent(dietaryPreference)}`}
              className="content-card group flex items-start gap-4 p-5 transition hover:border-orange-300 sm:p-6"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-700">
                <Camera size={24} aria-hidden="true" />
              </span>
              <span className="flex-1">
                <span className="block text-lg font-semibold text-stone-900">
                  Identify a dish from a photo
                </span>
                <span className="mt-1 block text-sm leading-6 text-stone-600">
                  Upload a picture of a meal to see what it likely is and how to
                  make it at home.
                </span>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-orange-700">
                  Upload a photo{" "}
                  <ArrowRight
                    size={15}
                    className="transition group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section id="discover-recipes" className="site-container py-2 sm:py-4">
        <PageHeading
          eyebrow={searchQuery ? "Search results" : "Discover"}
          title={
            searchQuery
              ? `Recipes for “${searchQuery}”`
              : "Find something delicious"
          }
          description="Browse recipes that match your selected dietary preference, then narrow them using the available recipe details."
          as="h2"
        />
        <div className="content-card mt-6 p-5">
          <DietaryPreferenceSelector
            value={dietaryPreference}
            onChange={setDietaryPreference}
          />
        </div>
        {(filterOptions.categories.length > 0 ||
          filterOptions.cuisines.length > 0 ||
          filterOptions.dietaryTags.length > 0 ||
          filterOptions.hasCookingTime ||
          filterOptions.hasNutrition) && (
          <div className="content-card mt-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
            {filterOptions.categories.length > 0 && (
              <label className="text-sm font-medium text-stone-700">
                Category
                <select
                  name="category"
                  value={filters.category}
                  onChange={updateFilter}
                  className="field-control mt-1"
                >
                  <option value="">All categories</option>
                  {filterOptions.categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {filterOptions.cuisines.length > 0 && (
              <label className="text-sm font-medium text-stone-700">
                Cuisine
                <select
                  name="cuisine"
                  value={filters.cuisine}
                  onChange={updateFilter}
                  className="field-control mt-1"
                >
                  <option value="">All cuisines</option>
                  {filterOptions.cuisines.map((cuisine) => (
                    <option key={cuisine} value={cuisine}>
                      {cuisine}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {filterOptions.dietaryTags.length > 0 && (
              <label className="text-sm font-medium text-stone-700">
                Dietary preference
                <select
                  name="dietaryTag"
                  value={filters.dietaryTag}
                  onChange={updateFilter}
                  className="field-control mt-1"
                >
                  <option value="">Any preference</option>
                  {filterOptions.dietaryTags.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {filterOptions.hasCookingTime && (
              <label className="text-sm font-medium text-stone-700">
                Ready within
                <select
                  name="maxMinutes"
                  value={filters.maxMinutes}
                  onChange={updateFilter}
                  className="field-control mt-1"
                >
                  <option value="">Any time</option>
                  {[15, 30, 45, 60].map((minutes) => (
                    <option key={minutes} value={minutes}>
                      {minutes} minutes
                    </option>
                  ))}
                </select>
              </label>
            )}
            {filterOptions.hasNutrition && (
              <>
                <label className="text-sm font-medium text-stone-700">
                  Minimum protein (g/serving)
                  <input
                    name="minProtein"
                    type="number"
                    min="0"
                    value={filters.minProtein}
                    onChange={updateFilter}
                    className="field-control mt-1"
                  />
                </label>
                <label className="text-sm font-medium text-stone-700">
                  Maximum calories (kcal/serving)
                  <input
                    name="maxCalories"
                    type="number"
                    min="0"
                    value={filters.maxCalories}
                    onChange={updateFilter}
                    className="field-control mt-1"
                  />
                </label>
              </>
            )}
          </div>
        )}
        {Object.values(filters).some(Boolean) && (
          <button
            type="button"
            className="button-quiet mt-3"
            onClick={() =>
              setFilters({
                category: "",
                cuisine: "",
                dietaryTag: "",
                maxMinutes: "",
                minProtein: "",
                maxCalories: "",
              })
            }
          >
            Clear filters
          </button>
        )}
        {isLoading ? (
          <LoadingState label="Loading recipes..." />
        ) : error ? (
          <EmptyState
            title="Recipes could not be loaded"
            description={error}
            actionLabel="Try again"
            onAction={getDishes}
          />
        ) : filteredDishes.length ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredDishes.map((dish) => (
              <DishCard
                key={dish._id}
                dish={dish}
                onSelect={handlePlatter}
                secondaryAction={
                  dish.nutritionPerServing?.calories != null && (
                    <button
                      type="button"
                      className="button-secondary shrink-0 px-2 text-xs"
                      aria-pressed={comparisonIds.includes(dish._id)}
                      disabled={
                        comparisonIds.length >= 2 &&
                        !comparisonIds.includes(dish._id)
                      }
                      onClick={() => toggleComparison(dish._id)}
                    >
                      {comparisonIds.includes(dish._id) ? "Remove" : "Compare"}
                    </button>
                  )
                }
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title={
              hasActiveFilters
                ? "No matching recipes"
                : "Recipes are on their way"
            }
            description={
              hasActiveFilters
                ? "Try changing your search or clearing the filters."
                : "There are no dishes to show right now. Please check back soon."
            }
          />
        )}
        {comparisonIds.length > 0 && comparisonIds.length < 2 && (
          <p className="mt-5 text-sm text-stone-600">
            Choose one more recipe with a nutrition estimate to compare.
          </p>
        )}
        <RecipeComparison
          recipes={comparisonRecipes}
          onClear={() => setComparisonIds([])}
        />
      </section>
    </div>
  );
};

export default HomePage;
