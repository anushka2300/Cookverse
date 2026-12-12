import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHeart as faHeartSolid } from '@fortawesome/free-solid-svg-icons';
import { faHeart as faHeartRegular } from '@fortawesome/free-regular-svg-icons';

/** Heart toggle (click again to remove) used for "Add to favourites" on recipe cards and recipe details. */
export default function FavoriteButton({ onClick, isSaved = false, isSaving = false, label = 'recipe', className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isSaving}
      aria-label={isSaved ? `Remove ${label} from favourites` : `Add ${label} to favourites`}
      aria-pressed={isSaved}
      title={isSaved ? 'Remove from favourites' : 'Add to favourites'}
      className={`grid size-9 shrink-0 place-items-center rounded-lg border border-stone-200 bg-white text-stone-500 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 active:scale-90 disabled:cursor-wait ${isSaving ? 'animate-pulse' : ''} ${className}`}
    >
      <FontAwesomeIcon
        icon={isSaved ? faHeartSolid : faHeartRegular}
        className={isSaved ? 'text-rose-600' : ''}
        aria-hidden="true"
      />
    </button>
  );
}
