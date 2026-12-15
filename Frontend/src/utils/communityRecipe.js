// Matches "1. Chop", "1) Chop" and 0"Chop", but not quantities such as "2 cups rice" or "1.5 cups rice".
const STEP_NUMBER = /^\d+\s*(?:[.):](?!\d)\s*|(?=["“]))/;

function removeWrappingQuotes(text) {
  return text.replace(/^["“](.*)["”]$/, '$1').trim();
}

/**
 * Splits a community post's free text into lines. When every line is numbered the post is
 * a list of steps, so the typed numbers and copied quotes are removed.
 */
export function parseCommunityRecipe(recipe) {
  const lines = (typeof recipe === 'string' ? recipe : '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const isStepList = lines.length > 0 && lines.every((line) => STEP_NUMBER.test(line));
  return {
    isStepList,
    lines: isStepList
      ? lines.map((line) => removeWrappingQuotes(line.replace(STEP_NUMBER, ''))).filter(Boolean)
      : lines,
  };
}

export function getLikeCount(post) {
  return Array.isArray(post.likes) ? post.likes.length : post.likes || 0;
}
