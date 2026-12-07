import { createElement } from 'react';

export default function PageHeading({ eyebrow, title, description, icon: Icon, as: Heading = 'h1' }) {
  return (
    <header className="max-w-3xl">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      {createElement(
        Heading,
        { className: 'mt-2 flex items-center gap-3 text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl' },
        Icon && <Icon aria-hidden="true" className="size-7 shrink-0 text-orange-700" />,
        title,
      )}
      {description && <p className="mt-3 max-w-2xl text-base leading-7 text-stone-600">{description}</p>}
    </header>
  );
}
