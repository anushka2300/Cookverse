import { useState } from 'react';
import { ChefHat } from 'lucide-react';
import { getResizedImageUrl } from '../../utils/cloudinaryImage';

export default function CommunityPhoto({ photo, title, width = 600, className = 'h-56' }) {
  const [failedPhoto, setFailedPhoto] = useState('');

  if (!photo || failedPhoto === photo) {
    return (
      <div role="img" aria-label={`${title} photo unavailable`} className={`grid w-full place-items-center bg-orange-50 text-orange-700 ${className}`}>
        <div className="flex flex-col items-center gap-2 text-sm"><ChefHat size={28} aria-hidden="true" />Photo unavailable</div>
      </div>
    );
  }
  return (
    <img
      src={getResizedImageUrl(photo, width)}
      alt={title}
      loading="lazy"
      onError={() => setFailedPhoto(photo)}
      className={`w-full bg-stone-100 object-cover ${className}`}
    />
  );
}
