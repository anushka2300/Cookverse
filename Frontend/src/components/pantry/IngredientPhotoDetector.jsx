import { useEffect, useRef, useState } from 'react';
import { Camera, Check } from 'lucide-react';
import { aiService } from '../../services/api';
import LoginLink from '../common/LoginLink';
import { ACCEPTED_IMAGE_TYPES, getImageFileError } from '../../utils/imageFile';

const CONFIDENCE_LABEL = { high: 'Clear', medium: 'Likely', low: 'Unsure' };

export default function IngredientPhotoDetector({ isSignedIn, onAddIngredients }) {
  const [preview, setPreview] = useState('');
  const [detected, setDetected] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const detectIngredients = async (file) => {
    const fileError = getImageFileError(file);
    if (fileError) {
      setError(fileError);
      return;
    }
    setPreview(URL.createObjectURL(file));
    setDetected([]);
    setError('');
    setIsDetecting(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const ingredients = await aiService.detectIngredients(formData);
      setDetected(ingredients);
      // Low-confidence items start unticked so the user opts in deliberately.
      setSelected(new Set(ingredients.filter((item) => item.confidence !== 'low').map((item) => item.name)));
    } catch (requestError) {
      setError(requestError.message || 'Could not read ingredients from this photo.');
    } finally {
      setIsDetecting(false);
    }
  };

  const toggle = (name) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const confirmSelection = () => {
    onAddIngredients(detected.filter((item) => selected.has(item.name)).map((item) => item.name));
    setDetected([]);
    setPreview('');
  };

  if (!isSignedIn) {
    return (
      <p className="rounded-xl bg-stone-50 p-4 text-sm text-stone-600">
        <LoginLink reason="Log in to scan a photo of your ingredients." className="font-semibold text-orange-700 underline">Log in</LoginLink> to scan a photo of your ingredients.
      </p>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="button-secondary"
          onClick={() => fileInputRef.current?.click()}
          disabled={isDetecting}
        >
          <Camera size={16} aria-hidden="true" />
          {isDetecting ? 'Scanning photo...' : 'Scan a photo of ingredients'}
        </button>
        <span className="text-xs text-stone-500">JPEG, PNG, or WebP · up to 5 MB</span>
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES}
          capture="environment"
          className="sr-only"
          aria-label="Choose ingredients photo"
          onChange={(event) => {
            detectIngredients(event.target.files[0]);
            event.target.value = '';
          }}
        />
      </div>
      {error && <p role="alert" className="feedback-error mt-3">{error}</p>}

      {(preview && (isDetecting || detected.length > 0)) && (
        <div className="mt-4 grid gap-4 rounded-xl border border-stone-200 p-4 sm:grid-cols-[140px_1fr]">
          <img src={preview} alt="Your ingredients photo" className="aspect-square w-full rounded-lg bg-stone-100 object-cover" />
          {isDetecting ? (
            <div className="space-y-2" aria-busy="true" aria-label="Detecting ingredients">
              {[1, 2, 3].map((row) => <div key={row} className="h-8 animate-pulse rounded-lg bg-stone-100" />)}
            </div>
          ) : (
            <fieldset>
              <legend className="text-sm font-semibold text-stone-900">We spotted these. Keep the ones you have:</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {detected.map((item) => (
                  <label
                    key={item.name}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm ${
                      selected.has(item.name) ? 'border-orange-500 bg-orange-50 text-orange-950' : 'border-stone-200 text-stone-600'
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={selected.has(item.name)}
                      onChange={() => toggle(item.name)}
                    />
                    {selected.has(item.name) && <Check size={13} aria-hidden="true" />}
                    {item.name}
                    <span className="text-xs text-stone-500">· {CONFIDENCE_LABEL[item.confidence]}</span>
                  </label>
                ))}
              </div>
              <p className="mt-2 text-xs text-stone-500">Missing something? Add it with the field above after confirming.</p>
              <button type="button" className="button-primary mt-3" onClick={confirmSelection} disabled={selected.size === 0}>
                Add {selected.size} ingredient{selected.size === 1 ? '' : 's'}
              </button>
            </fieldset>
          )}
        </div>
      )}
    </div>
  );
}
