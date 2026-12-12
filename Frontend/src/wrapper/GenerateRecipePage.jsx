import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Camera, ChefHat, ImagePlus, Pencil, Sparkles, Upload, X } from 'lucide-react';
import useSaveFavorite from '../hooks/useSaveFavorite';
import { aiService, dishService } from '../services/api';
import { ACCEPTED_IMAGE_TYPES, getImageFileError } from '../utils/imageFile';
import DietaryPreferenceSelector from '../components/common/DietaryPreferenceSelector';
import RecipeDetails from '../components/common/RecipeDetails';

export default function DishRecipeGenerator() {
  const [searchParams] = useSearchParams();
  const initialPreference = searchParams.get('dietaryPreference');
  const [dietaryPreference, setDietaryPreference] = useState(
    ['vegetarian', 'non-vegetarian', 'both'].includes(initialPreference) ? initialPreference : 'both',
  );
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [correctionName, setCorrectionName] = useState('');
  const [isCorrecting, setIsCorrecting] = useState(false);
  const favorites = useSaveFavorite();
  const fileInputRef = useRef(null);

  useEffect(() => () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  const handleImageUpload = (file) => {
    if (!file) return;
    const fileError = getImageFileError(file);
    if (fileError) {
      setError(fileError);
      return;
    }

    setError('');
    setNotice('');
    setResults(null);
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const generateRecipe = async () => {
    if (!image) {
      setError('Choose a food image to continue.');
      return;
    }

    setIsLoading(true);
    setError('');
    setNotice('');
    setResults(null);
    try {
      const formData = new FormData();
      formData.append('image', image);
      formData.append('dietaryPreference', dietaryPreference);
      setResults(await dishService.generateRecipe(formData));
    } catch (requestError) {
      setError(requestError.message || 'Could not identify a dish from this image.');
    } finally {
      setIsLoading(false);
    }
  };

  const requestDishRecipe = async (name) => {
    const dishName = name.trim();
    if (!dishName || !results || isCorrecting) return;

    setIsCorrecting(true);
    setError('');
    setNotice('');
    try {
      const recipe = await aiService.recipeFromName({ dishName, dietaryPreference });
      setResults({ ...recipe, imageUrl: results.imageUrl });
      setCorrectionName('');
      setNotice(`Showing a recipe for ${recipe.name}.`);
    } catch (requestError) {
      setError(requestError.message || 'Could not generate a recipe for that dish.');
    } finally {
      setIsCorrecting(false);
    }
  };

  const correctDish = (event) => {
    event.preventDefault();
    requestDishRecipe(correctionName);
  };

  const resetUpload = () => {
    setImage(null);
    setImagePreview('');
    setResults(null);
    setIsLoading(false);
    setError('');
    setNotice('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragOver(false);
    handleImageUpload(event.dataTransfer.files[0]);
  };

  const handleFileSelect = (event) => {
    handleImageUpload(event.target.files[0]);
    event.target.value = '';
  };

  const fileInput = (
    <input
      ref={fileInputRef}
      type="file"
      accept={ACCEPTED_IMAGE_TYPES}
      onChange={handleFileSelect}
      className="sr-only"
      aria-label={imagePreview ? 'Replace food image' : 'Choose food image'}
    />
  );

  const uploadCard = (
    <div className="content-card p-3">
      {!imagePreview ? (
        <div
          className={`rounded-xl border-2 border-dashed p-6 text-center transition ${
            isDragOver ? 'border-orange-500 bg-orange-50' : 'border-stone-300 hover:border-orange-400'
          }`}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
        >
          {isDragOver
            ? <Camera className="mx-auto mb-3 size-10 text-orange-600" aria-hidden="true" />
            : <ImagePlus className="mx-auto mb-3 size-10 text-stone-400" aria-hidden="true" />}
          <h2 className="font-semibold text-stone-900">{isDragOver ? 'Drop your food photo' : 'Choose a food photo'}</h2>
          <p className="mt-1 text-sm text-stone-500">Drag and drop, or browse your device.</p>
          <button type="button" className="button-primary mt-4" onClick={() => fileInputRef.current?.click()}>
            <Upload size={16} aria-hidden="true" /> Choose image
          </button>
          <p className="mt-3 text-xs text-stone-500">JPEG, PNG, or WebP · up to 5 MB</p>
        </div>
      ) : (
        <img
          src={imagePreview}
          alt="Preview of the selected food image"
          className="aspect-[4/3] w-full rounded-xl bg-stone-100 object-cover"
        />
      )}
      {fileInput}

      <div className="mt-3">
        <DietaryPreferenceSelector value={dietaryPreference} onChange={setDietaryPreference} compact />
      </div>

      {imagePreview && (
        <>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" className="button-secondary justify-center" onClick={() => fileInputRef.current?.click()}>
              <Upload size={15} aria-hidden="true" /> Replace
            </button>
            <button type="button" className="button-secondary justify-center" onClick={resetUpload}>
              <X size={15} aria-hidden="true" /> Remove
            </button>
          </div>
          <button type="button" className="button-primary mt-2 w-full justify-center" onClick={generateRecipe} disabled={isLoading}>
            <Sparkles size={16} aria-hidden="true" />
            {isLoading ? 'Analyzing image...' : 'Identify dish and get recipe'}
          </button>
        </>
      )}
    </div>
  );

  const feedback = (error || notice) && (
    <div aria-live="polite">
      {error && <p role="alert" className="feedback-error">{error}</p>}
      {notice && <p role="status" className="feedback-success">{notice}</p>}
    </div>
  );

  const identificationNotes = results && (
    <div className="space-y-3">
      {feedback}
      {(!results.isUserCorrected && results.identifiedDish && results.identifiedDish !== results.name)
        || results.multipleDishes
        || (results.identificationConfidence && results.identificationConfidence !== 'high') ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
            {!results.isUserCorrected && results.identifiedDish && results.identifiedDish !== results.name && (
              <p>
                Identified as <strong>{results.identifiedDish}</strong>
                {results.identificationConfidence && ` · ${results.identificationConfidence} confidence`}
              </p>
            )}
            {results.multipleDishes && <p className="mt-1">This photo seems to show more than one dish, so we picked the most prominent one.</p>}
            {results.identificationConfidence && results.identificationConfidence !== 'high' && (
              <p className="mt-1">
                The match is uncertain.
                {(results.similarRecipes || []).length > 0 ? ' Did you mean: ' : ' Try a clearer photo, or name the dish below.'}
                {(results.similarRecipes || []).map((name, index) => (
                  <span key={name}>
                    {index > 0 && ', '}
                    <button
                      type="button"
                      className="font-medium text-orange-800 underline disabled:opacity-60"
                      onClick={() => requestDishRecipe(name)}
                      disabled={isCorrecting}
                    >
                      {name}
                    </button>
                  </span>
                ))}
              </p>
            )}
          </div>
        ) : null}
      <form onSubmit={correctDish} className="content-card flex flex-col gap-2 p-3 sm:flex-row sm:items-center">
        <label htmlFor="dish-correction" className="flex shrink-0 items-center gap-1.5 px-1 text-sm font-medium text-stone-700">
          <Pencil size={14} aria-hidden="true" />
          {results.isUserCorrected ? 'Try a different dish?' : 'Not the right dish?'}
        </label>
        <input
          id="dish-correction"
          value={correctionName}
          onChange={(event) => setCorrectionName(event.target.value)}
          className="field-control py-1.5"
          placeholder="Type the dish name, e.g. Chole bhature"
          maxLength={60}
          autoComplete="off"
        />
        <button type="submit" className="button-secondary shrink-0" disabled={isCorrecting || !correctionName.trim()}>
          {isCorrecting ? 'Generating...' : 'Get this recipe'}
        </button>
      </form>
    </div>
  );

  return (
    <div className="page-section">
      <div className="site-container py-6 sm:py-8">
        {results ? (
          <RecipeDetails
            key={results.name}
            recipe={results}
            media={uploadCard}
            header={identificationNotes}
            onSave={() => favorites.toggleFavorite(results, image)}
            isSaving={favorites.isSaving(results)}
            isSaved={favorites.isSaved(results)}
          />
        ) : (
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(260px,320px)_minmax(0,1fr)]">
            {uploadCard}
            <section className="content-card grid min-h-[420px] place-items-center p-6 text-center" aria-live="polite">
              {isLoading ? (
                <div>
                  <div className="mx-auto mb-4 size-10 animate-spin rounded-full border-4 border-orange-100 border-t-orange-600" />
                  <h2 className="text-xl font-semibold text-stone-900">Looking closely at your dish</h2>
                  <p className="mt-2 text-sm text-stone-600">Identifying the food and preparing a preference-aware recipe.</p>
                </div>
              ) : (
                <div className="max-w-sm">
                  {feedback && <div className="mb-5 text-left">{feedback}</div>}
                  <ChefHat className="mx-auto mb-4 size-14 text-orange-300" aria-hidden="true" />
                  <h1 className="text-xl font-semibold text-stone-900">What’s cooking in this photo?</h1>
                  <p className="mt-2 text-sm leading-6 text-stone-600">
                    Upload a photo of a dish. We’ll identify it and give you a recipe that fits your preference.
                  </p>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
