/** "Photo by <name> on Unsplash", with the links Unsplash's API terms require. */
export default function PhotoCredit({ credit, className = '' }) {
  if (!credit?.photographerName || !credit.photographerUrl) return null;
  return (
    <p className={`text-[11px] leading-4 ${className}`}>
      Photo by{' '}
      <a href={credit.photographerUrl} target="_blank" rel="noopener noreferrer" className="underline">{credit.photographerName}</a>
      {' '}on{' '}
      <a href={credit.sourceUrl || 'https://unsplash.com/?utm_source=cookverse&utm_medium=referral'} target="_blank" rel="noopener noreferrer" className="underline">Unsplash</a>
    </p>
  );
}
