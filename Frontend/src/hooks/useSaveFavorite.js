import { useCallback, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import useAuth from './useAuth';
import useToast from './useToast';
import { dishService } from '../services/api';
import { buildFavoriteFormData } from '../utils/favoriteFormData';
import { buildLoginState } from '../utils/loginRedirect';

const recipeKey = (recipe) => (recipe?.name || recipe?.strMeal || '').trim().toLowerCase();

/**
 * Toggles AI recipes in the signed-in user's favourites and reports the result as a toast.
 * Remembers saved dish ids so a second click removes the recipe again.
 * Signed-out users are sent to the login page.
 */
export default function useSaveFavorite() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [savedIds, setSavedIds] = useState(() => new Map());
  const [pendingKey, setPendingKey] = useState('');
  const pendingRef = useRef(false);

  const setSavedId = (key, dishId) => setSavedIds((current) => {
    const next = new Map(current);
    if (dishId) next.set(key, dishId);
    else next.delete(key);
    return next;
  });

  const save = async (key, recipe, image) => {
    try {
      const response = await dishService.saveFavorite(user._id, buildFavoriteFormData(recipe, image));
      setSavedId(key, response?.dishId);
      showToast(`${recipe.name || 'Recipe'} added to your favourites.`);
    } catch (requestError) {
      if (requestError.status === 409) {
        setSavedId(key, requestError.body?.dishId);
        showToast('This recipe is already in your favourites.');
      } else {
        showToast(requestError.message || 'Could not save this recipe.', 'error');
      }
    }
  };

  const remove = async (key, recipe, dishId) => {
    try {
      await dishService.removeFavorite(user._id, dishId);
      setSavedId(key, null);
      showToast(`${recipe.name || 'Recipe'} removed from your favourites.`);
    } catch (requestError) {
      showToast(requestError.message || 'Could not remove this recipe.', 'error');
    }
  };

  const toggleFavorite = useCallback(async (recipe, image) => {
    if (!user) {
      showToast('Log in to save favourites.', 'error');
      navigate('/login', { state: buildLoginState(location, 'Log in to save favourites.') });
      return;
    }
    const key = recipeKey(recipe);
    if (!key || pendingRef.current) return;

    pendingRef.current = true;
    setPendingKey(key);
    try {
      const dishId = savedIds.get(key);
      if (dishId) await remove(key, recipe, dishId);
      else await save(key, recipe, image);
    } finally {
      pendingRef.current = false;
      setPendingKey('');
    }
  // save/remove only close over stable setters and the values listed here.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location, navigate, savedIds, showToast, user]);

  return {
    toggleFavorite,
    isSaved: (recipe) => savedIds.has(recipeKey(recipe)),
    isSaving: (recipe) => pendingKey !== '' && pendingKey === recipeKey(recipe),
  };
}
