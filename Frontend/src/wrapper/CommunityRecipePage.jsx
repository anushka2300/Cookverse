import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Heart } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { communityService } from '../services/api';
import { getLikeCount, parseCommunityRecipe } from '../utils/communityRecipe';
import CommunityPhoto from '../components/community/CommunityPhoto';
import InstructionList from '../components/recipe/InstructionList';
import LoginLink from '../components/common/LoginLink';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';

export default function CommunityRecipePage() {
  const { postId } = useParams();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [likeError, setLikeError] = useState('');

  const loadPost = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      setPost(await communityService.getPost(postId));
    } catch (error) {
      setLoadError(error.message || 'Could not load this recipe.');
    } finally {
      setIsLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    loadPost();
  }, [loadPost]);

  const handleLike = async () => {
    setLikeError('');
    try {
      const likes = await communityService.toggleLike(postId, user._id);
      setPost((current) => ({ ...current, likes }));
    } catch (error) {
      setLikeError(error.message || 'Could not update your like. Please try again.');
    }
  };

  if (isLoading) return <LoadingState label="Loading recipe..." />;
  if (loadError) {
    return (
      <div className="site-container py-12">
        <EmptyState title="Recipe unavailable" description={loadError} actionLabel="Try again" onAction={loadPost} />
        <Link to="/community" className="button-quiet mt-4">Back to community</Link>
      </div>
    );
  }

  const { isStepList, lines } = parseCommunityRecipe(post.recipe);

  return (
    <div className="page-section">
      <article className="site-container max-w-4xl py-8 sm:py-10">
        <Link to="/community" className="button-quiet mb-5">
          <ArrowLeft size={16} aria-hidden="true" /> Back to community
        </Link>
        <div className="content-card overflow-hidden">
          <CommunityPhoto photo={post.photo} title={post.title} width={1200} className="h-64 sm:h-96" />
          <div className="p-5 sm:p-6">
            <h1 className="text-2xl font-semibold tracking-tight text-stone-900">{post.title}</h1>
            {post.username?.name && <p className="mt-1 text-sm text-stone-600">Shared by {post.username.name}</p>}
            <div className="mt-4 flex items-center gap-3 text-sm text-stone-600">
              {user ? (
                <button type="button" onClick={handleLike} className="inline-flex items-center gap-2 transition-colors hover:text-rose-600">
                  <Heart className="size-5" aria-hidden="true" /> {getLikeCount(post)} likes
                </button>
              ) : (
                <>
                  <span>{getLikeCount(post)} likes</span>
                  <LoginLink reason="Sign in to like community recipes." className="font-medium text-orange-700 hover:text-orange-800">Sign in to like</LoginLink>
                </>
              )}
            </div>
            {likeError && <p role="alert" className="feedback-error mt-4">{likeError}</p>}
          </div>
        </div>
        <div className="mt-5">
          {isStepList ? <InstructionList steps={lines} /> : (
            <section className="content-card p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-stone-900">Recipe</h2>
              <p className="mt-4 whitespace-pre-line text-sm leading-6 text-stone-700">{lines.join('\n') || 'No instructions listed yet.'}</p>
            </section>
          )}
        </div>
      </article>
    </div>
  );
}
