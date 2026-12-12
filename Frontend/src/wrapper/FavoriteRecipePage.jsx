import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { dishService } from '../services/api';
import RecipeDetails from '../components/common/RecipeDetails';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';

const FavRecip = () => {
    const { userId, dishId } = useParams();
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    const loadRecipe = useCallback(async () => {
        setError('');
        try {
            setResult(await dishService.getFavoriteRecipe(userId, dishId));
        } catch (requestError) {
            setError(requestError.message || 'Could not load this saved recipe.');
        }
    }, [userId, dishId]);

    useEffect(() => {
        loadRecipe();
    }, [loadRecipe]);

    if (!result) {
        return <div className="site-container py-12">{error ? <EmptyState title="Recipe unavailable" description={error} actionLabel="Try again" onAction={loadRecipe} /> : <LoadingState label="Loading saved recipe..." />}</div>;
    }

    return (
        <div className="page-section site-container py-8 sm:py-10">
          <RecipeDetails recipe={result} />
        </div>
    );
};

export default FavRecip;
