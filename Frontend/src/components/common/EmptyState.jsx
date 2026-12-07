export default function EmptyState({ title, description, icon: Icon, actionLabel, onAction }) {
  return (
    <div className="content-card mt-8 flex min-h-56 flex-col items-center justify-center px-6 py-10 text-center">
      {Icon && <Icon aria-hidden="true" className="mb-4 size-9 text-orange-600" />}
      <h2 className="text-lg font-semibold text-stone-900">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-stone-600">{description}</p>
      {actionLabel && onAction && <button type="button" className="button-secondary mt-5" onClick={onAction}>{actionLabel}</button>}
    </div>
  );
}
