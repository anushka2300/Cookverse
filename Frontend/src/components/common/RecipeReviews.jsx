import { useCallback, useEffect, useState } from 'react';
import useAuth from '../../hooks/useAuth';
import { reviewService } from '../../services/api';
import { getResizedImageUrl } from '../../utils/cloudinaryImage';
import LoadingState from './LoadingState';
import LoginLink from './LoginLink';

const initialForm = {
  rating: '5',
  tasteRating: '',
  difficulty: '',
  actualPrepTimeMinutes: '',
  wasSuccessful: '',
  notes: '',
};

export default function RecipeReviews({ dishId }) {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [data, setData] = useState({ reviews: [], reviewCount: 0, averageRating: null });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadReviews = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      setData(await reviewService.getReviews(dishId));
    } catch (requestError) {
      setError(requestError.message || 'Could not load recipe reviews.');
    } finally {
      setIsLoading(false);
    }
  }, [dishId]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setError('');
    setNotice('');

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([name, value]) => formData.append(name, value));
      if (photo) formData.append('photo', photo);

      const savedReview = await reviewService.submitReview(dishId, formData);
      setData((current) => {
        const reviews = [
          savedReview,
          ...current.reviews.filter((review) => review.user?._id !== savedReview.user?._id),
        ];
        return {
          reviews,
          reviewCount: reviews.length,
          averageRating: Number((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)),
        };
      });
      setNotice('Your review has been saved.');
    } catch (requestError) {
      setError(requestError.message || 'Could not save your review.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="site-container mt-8 max-w-5xl">
      <div className="content-card p-5 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Cooked this recipe?</p>
            <h2 className="mt-1 text-2xl font-semibold text-stone-900">Ratings & reviews</h2>
          </div>
          {data.reviewCount > 0 && (
            <p className="text-sm font-medium text-stone-700">
              {data.averageRating} / 5 · {data.reviewCount} {data.reviewCount === 1 ? 'review' : 'reviews'}
            </p>
          )}
        </div>

        {error && <p role="alert" className="feedback-error mt-4">{error}</p>}
        {notice && <p role="status" className="feedback-success mt-4">{notice}</p>}

        {isAuthLoading ? <LoadingState label="Checking your account..." /> : user ? (
          <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
            <label className="text-sm font-medium text-stone-700">
              Overall rating
              <select name="rating" value={form.rating} onChange={handleChange} className="field-control mt-1" required>
                {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} / 5</option>)}
              </select>
            </label>
            <label className="text-sm font-medium text-stone-700">
              Taste (optional)
              <select name="tasteRating" value={form.tasteRating} onChange={handleChange} className="field-control mt-1">
                <option value="">Not rated</option>
                {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} / 5</option>)}
              </select>
            </label>
            <label className="text-sm font-medium text-stone-700">
              Difficulty (optional)
              <select name="difficulty" value={form.difficulty} onChange={handleChange} className="field-control mt-1">
                <option value="">Not rated</option>
                <option value="easy">Easy</option>
                <option value="moderate">Moderate</option>
                <option value="challenging">Challenging</option>
              </select>
            </label>
            <label className="text-sm font-medium text-stone-700">
              Actual time (minutes, optional)
              <input
                type="number"
                name="actualPrepTimeMinutes"
                min="1"
                max="1440"
                value={form.actualPrepTimeMinutes}
                onChange={handleChange}
                className="field-control mt-1"
              />
            </label>
            <label className="text-sm font-medium text-stone-700 sm:col-span-2">
              Did the recipe work for you? (optional)
              <select name="wasSuccessful" value={form.wasSuccessful} onChange={handleChange} className="field-control mt-1">
                <option value="">No answer</option>
                <option value="true">Yes</option>
                <option value="false">Not quite</option>
              </select>
            </label>
            <label className="text-sm font-medium text-stone-700 sm:col-span-2">
              Cooking notes (optional)
              <textarea name="notes" value={form.notes} onChange={handleChange} maxLength="2000" rows="3" className="field-control mt-1 resize-y" />
            </label>
            <label className="text-sm font-medium text-stone-700 sm:col-span-2">
              Photo (optional, up to 5 MB)
              <input type="file" accept="image/*" onChange={(event) => setPhoto(event.target.files?.[0] || null)} className="mt-1 block w-full text-sm text-stone-600" />
            </label>
            <div className="sm:col-span-2">
              <button type="submit" className="button-primary" disabled={isSaving}>
                {isSaving ? 'Saving review...' : 'Save review'}
              </button>
            </div>
          </form>
        ) : (
          <p className="mt-4 text-sm text-stone-600">
            <LoginLink reason="Sign in to rate and review this recipe." className="font-semibold text-orange-700 hover:text-orange-800">Sign in</LoginLink> to rate and review this recipe.
          </p>
        )}

        <div className="mt-6 border-t border-stone-200 pt-5">
          {isLoading ? <LoadingState label="Loading reviews..." /> : data.reviews.length ? (
            <ul className="space-y-4">
              {data.reviews.map((review) => (
                <li key={review._id} className="rounded-xl bg-stone-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-stone-900">{review.user?.name || 'Cookverse member'}</p>
                    <p className="text-sm font-medium text-orange-800">{review.rating} / 5</p>
                  </div>
                  <p className="mt-1 text-xs text-stone-500">
                    {review.difficulty && `${review.difficulty} · `}
                    {review.actualPrepTimeMinutes && `${review.actualPrepTimeMinutes} min`}
                    {review.tasteRating && ` · Taste ${review.tasteRating}/5`}
                    {review.wasSuccessful === true && ' · Cooked successfully'}
                    {review.wasSuccessful === false && ' · Needed adjustments'}
                  </p>
                  {review.notes && <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-stone-700">{review.notes}</p>}
                  {review.photoUrl && <img src={getResizedImageUrl(review.photoUrl)} alt={`Cooking result shared by ${review.user?.name || 'a Cookverse member'}`} loading="lazy" className="mt-3 max-h-72 rounded-lg object-cover" />}
                </li>
              ))}
            </ul>
          ) : !error && <p className="text-sm text-stone-600">No reviews yet. Be the first to share how it turned out.</p>}
        </div>
      </div>
    </section>
  );
}
