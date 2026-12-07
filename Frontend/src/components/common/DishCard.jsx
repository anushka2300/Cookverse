import { ArrowUpRight, ChefHat } from 'lucide-react';

export default function DishCard({ dish, onSelect, actionLabel = 'View recipe', secondaryAction }) {
  return (
    <article className="content-card group flex h-full flex-col overflow-hidden">
      <button type="button" className="block overflow-hidden text-left" onClick={() => onSelect(dish._id)} aria-label={`${actionLabel}: ${dish.strMeal}`}>
        {dish.strMealThumb ? (
          <img
            src={dish.strMealThumb}
            alt={dish.strMeal}
            loading="lazy"
            className="aspect-[4/3] w-full bg-stone-100 object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <span role="img" aria-label={`${dish.strMeal} photo unavailable`} className="grid aspect-[4/3] w-full place-items-center bg-orange-50 text-orange-700">
            <span className="flex flex-col items-center gap-2 text-sm"><ChefHat size={28} aria-hidden="true" />Photo unavailable</span>
          </span>
        )}
      </button>
      <div className="flex flex-1 items-center justify-between gap-3 p-4">
        <div className="min-w-0">
          <h2 className="truncate text-base font-semibold text-stone-900">{dish.strMeal}</h2>
          <button type="button" onClick={() => onSelect(dish._id)} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-orange-700 hover:text-orange-800">
            {actionLabel}<ArrowUpRight size={15} aria-hidden="true" />
          </button>
        </div>
        {secondaryAction}
      </div>
    </article>
  );
}
