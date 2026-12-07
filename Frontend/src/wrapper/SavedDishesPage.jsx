import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Trash2 } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { dishService } from '../services/api';
import DishCard from '../components/common/DishCard';
import PageHeading from '../components/common/PageHeading';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
const SavedDish = () => {
     const [favorites, setFavorites] = useState([]);
     const {user}=useAuth();
     const [loading, setLoading] = useState(true);
     const [loadError, setLoadError] = useState('');
     const [actionError, setActionError] = useState('');
     const navigate = useNavigate();


    const getData=useCallback(async ()=>{
      if (!user?._id) return;
      setLoading(true);
      setLoadError('');
        try{
            setFavorites(await dishService.getFavorites(user._id));
        } catch (requestError) {
          setLoadError(requestError.message || 'Could not load your saved dishes.');
        } finally {
          setLoading(false);
        }
    }, [user?._id]);

 const removeFavorite = async (dishId) => {
  setActionError('');
  try {
    await dishService.removeFavorite(user._id, dishId);
      setFavorites(prev => prev.filter(dish => dish._id !== dishId));
  } catch (requestError) {
    setActionError(requestError.message || 'Could not remove this dish.');
  }
};




    const handleBackToHome=()=>{
        navigate('/')
    }


    const handleRecipe=(dishid)=>{
      navigate(`/recipe/${user._id}/${dishid}`)
    }

     useEffect(() => {
    if (user && user._id) {
      getData(user._id);
    }
  }, [user, getData]);




  return (
    <div className="page-section">
      <section className="site-container py-10 sm:py-14">
        <PageHeading eyebrow="Your collection" title="Saved dishes" description="Recipes you have saved to come back to later." icon={Heart} />
        {actionError && <p role="alert" className="feedback-error mt-6">{actionError}</p>}
        {loading ? <LoadingState label="Loading saved dishes..." /> : loadError ? (
          <EmptyState title="Saved dishes could not be loaded" description={loadError} actionLabel="Try again" onAction={getData} />
        ) : favorites.length ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {favorites.map((dish) => <DishCard key={dish._id} dish={dish} onSelect={() => handleRecipe(dish._id)} actionLabel="View recipe" secondaryAction={<button type="button" className="icon-button text-rose-600" aria-label={`Remove ${dish.strMeal} from favourites`} onClick={() => removeFavorite(dish._id)}><Trash2 size={17} /></button>} />)}
          </div>
        ) : <EmptyState title="No saved dishes yet" description="Explore recipes and save the ones you want to cook later." actionLabel="Discover recipes" onAction={handleBackToHome} />}
      </section>
    </div>
  );
}

export default SavedDish