import { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { dishService } from '../services/api';
import DishCard from '../components/common/DishCard';
import PageHeading from '../components/common/PageHeading';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';

const HomePage = () => {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const queryParams = new URLSearchParams(location.search);
  const searchQuery = queryParams.get('query')?.toLowerCase() || '';

  const handlePlatter = (id) => {
    navigate(`/${id}`);
  };

  const getDishes = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const dishes = await dishService.getDishes();

      setData(searchQuery
        ? dishes.filter((dish) => dish.strMeal.toLowerCase().includes(searchQuery))
        : dishes);
    } catch (requestError) {
      setError(requestError.message || 'Could not load dishes. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery]);

  const handleClick = () => {
    navigate('/generateRecipe');
  };

  useEffect(() => {
    getDishes();
  }, [getDishes]);

  return (
    <div className="page-section">
      <section className="hero-panel">
        <div className="site-container grid items-center gap-10 py-16 md:grid-cols-[1.3fr_0.7fr] md:py-24">
          <div className="max-w-2xl">
            <p className="eyebrow text-orange-700">Cook something memorable</p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight text-stone-950 sm:text-5xl md:text-6xl">Find your next <span className="text-orange-700">favorite</span> recipe.</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-stone-600 sm:text-lg">Discover recipes, turn a dish photo into a cooking guide, and share what you make with the community.</p>
            <button onClick={handleClick} className="button-primary mt-8">Create a recipe from a photo</button>
          </div>
          <div className="hidden justify-self-end md:block">
            <div className="grid size-64 place-items-center rounded-full bg-orange-100/80 ring-1 ring-orange-200">
              <span className="grid size-48 place-items-center rounded-full bg-white text-7xl shadow-soft" aria-hidden="true">🥘</span>
            </div>
          </div>
        </div>
      </section>
      <section className="site-container py-12 sm:py-16">
        <PageHeading
          eyebrow={searchQuery ? 'Search results' : 'Explore'}
          title={searchQuery ? `Recipes for “${searchQuery}”` : 'Recipes to inspire your next meal'}
          description="Browse the collection and open a recipe to see its ingredients and instructions."
          as="h2"
        />
        {isLoading ? <LoadingState label="Loading recipes..." /> : error ? (
          <EmptyState title="Recipes could not be loaded" description={error} actionLabel="Try again" onAction={getDishes} />
        ) : data.length ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {data.map((dish) => <DishCard key={dish._id} dish={dish} onSelect={handlePlatter} />)}
          </div>
        ) : (
          <EmptyState title={searchQuery ? 'No matching recipes' : 'Recipes are on their way'} description={searchQuery ? 'Try another dish name or clear the search.' : 'There are no dishes to show right now. Please check back soon.'} />
        )}
      </section>
    </div>
  );
};

export default HomePage;
