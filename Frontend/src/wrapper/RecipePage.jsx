import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { dishService } from '../services/api';
import RecipeDetails from '../components/common/RecipeDetails';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
const Recipe = () => {
    const { id } = useParams();
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadRecipe = useCallback(async (id) => {
        setLoading(true);
        setError('');
        try {
            setResult(await dishService.generateNamedRecipe(id));
        } catch (requestError) {
            setError(requestError.message || 'Could not generate this recipe.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadRecipe(id);
    }, [id, loadRecipe]);

    if (loading) return <LoadingState label="Cooking up your recipe..." />;
    if (error) return <div className="site-container py-12"><EmptyState title="Recipe unavailable" description={error} actionLabel="Try again" onAction={() => loadRecipe(id)} /></div>;
    if (!result) return <div className="site-container py-12"><EmptyState title="Recipe not found" description="We could not find a recipe for this dish." /></div>;

    return (
        <div className="page-section py-10 sm:py-14">
            <RecipeDetails recipe={result} />
        </div>
    );
};

export default Recipe;
