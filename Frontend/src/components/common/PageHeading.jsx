import { createElement } from 'react';

export default function PageHeading({ eyebrow, title, description, icon: Icon, as: Heading = 'h1' }) {
  return (
    <header>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      {createElement(
        Heading,
        { className: 'mt-2 flex items-center gap-3 text-2xl font-semibold tracking-tight text-stone-900 sm:text-2xl' },
        Icon && <Icon aria-hidden="true" className="size-7 shrink-0 text-orange-700" />,
        title,
      )}
      {description && <p className="mt-3 text-sm text-stone-600">{description}</p>}
    </header>
  );
}
