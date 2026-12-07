export default function LoadingState({ label = 'Loading...' }) {
  return (
    <div className="flex min-h-56 items-center justify-center" role="status" aria-live="polite">
      <div className="flex items-center gap-3 rounded-xl border border-stone-200 bg-white px-5 py-4 text-sm font-medium text-stone-600 shadow-soft">
        <span className="size-5 animate-spin rounded-full border-2 border-orange-100 border-t-orange-700" aria-hidden="true" />
        {label}
      </div>
    </div>
  );
}
