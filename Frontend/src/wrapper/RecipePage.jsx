import { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { dishService } from '../services/api';
import RecipeDetails from '../components/common/RecipeDetails';
import RecipeReviews from '../components/common/RecipeReviews';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
const Recipe = () => {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const requestedPreference = searchParams.get('dietaryPreference');
    const dietaryPreference = ['vegetarian', 'non-vegetarian', 'both'].includes(requestedPreference)
        ? requestedPreference
        : 'both';
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadRecipe = useCallback(async (id) => {
        setLoading(true);
        setError('');
        try {
            setResult(await dishService.generateNamedRecipe(id, dietaryPreference));
        } catch (requestError) {
            setError(requestError.message || 'Could not generate this recipe.');
        } finally {
            setLoading(false);
        }
    }, [dietaryPreference]);

    useEffect(() => {
        loadRecipe(id);
    }, [id, loadRecipe]);

    if (loading) return <LoadingState label="Cooking up your recipe..." />;
    if (error) return <div className="site-container py-12"><EmptyState title="Recipe unavailable" description={error} actionLabel="Try again" onAction={() => loadRecipe(id)} /></div>;
    if (!result) return <div className="site-container py-12"><EmptyState title="Recipe not found" description="We could not find a recipe for this dish." /></div>;

    return (
        <div className="page-section site-container py-8 sm:py-10">
            <>
                <RecipeDetails recipe={result} />
                <RecipeReviews dishId={id} />
            </>
        </div>
    );
};

export default Recipe;
