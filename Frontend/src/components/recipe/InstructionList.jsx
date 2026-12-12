export default function InstructionList({ steps = [] }) {
  return (
    <section className="content-card p-5 sm:p-6">
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-semibold text-stone-900">Instructions</h2>
        <span className="text-xs text-stone-500">{steps.length} steps</span>
      </div>
      {steps.length ? (
        <ol className="mt-4 space-y-4">
          {steps.map((step, index) => (
            <li key={`${index}-${step.slice(0, 20)}`} className="flex gap-3 text-sm leading-6 text-stone-700">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-orange-50 text-xs font-semibold text-orange-800">
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      ) : <p className="mt-3 text-sm text-stone-500">No instructions listed yet.</p>}
    </section>
  );
}
