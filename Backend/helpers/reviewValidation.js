function parseOptionalRating(value, fieldName) {
  if (value === undefined || value === "") return { value: undefined };

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 5) {
    return { error: `${fieldName} must be a whole number from 1 to 5` };
  }
  return { value: parsed };
}

function validateReviewInput(body) {
  const rating = parseOptionalRating(body.rating, "Rating");
  if (rating.error) return { error: rating.error };
  if (rating.value === undefined) return { error: "Rating is required" };

  const tasteRating = parseOptionalRating(body.tasteRating, "Taste rating");
  if (tasteRating.error) return { error: tasteRating.error };

  const difficulty = body.difficulty || undefined;
  if (difficulty && !["easy", "moderate", "challenging"].includes(difficulty)) {
    return { error: "Difficulty must be easy, moderate, or challenging" };
  }

  let actualPrepTimeMinutes;
  if (body.actualPrepTimeMinutes !== undefined && body.actualPrepTimeMinutes !== "") {
    actualPrepTimeMinutes = Number(body.actualPrepTimeMinutes);
    if (!Number.isInteger(actualPrepTimeMinutes)
      || actualPrepTimeMinutes < 1
      || actualPrepTimeMinutes > 1440) {
      return { error: "Actual preparation time must be between 1 and 1440 minutes" };
    }
  }

  const notes = typeof body.notes === "string" ? body.notes.trim() : "";
  if (notes.length > 2000) return { error: "Review notes must be 2000 characters or fewer" };

  let wasSuccessful;
  if (body.wasSuccessful !== undefined && body.wasSuccessful !== "") {
    if (body.wasSuccessful !== "true" && body.wasSuccessful !== "false"
      && body.wasSuccessful !== true && body.wasSuccessful !== false) {
      return { error: "Recipe success feedback must be true or false" };
    }
    wasSuccessful = body.wasSuccessful === true || body.wasSuccessful === "true";
  }

  return {
    value: {
      rating: rating.value,
      tasteRating: tasteRating.value,
      difficulty,
      actualPrepTimeMinutes,
      ...(wasSuccessful === undefined ? {} : { wasSuccessful }),
      notes,
    },
  };
}

module.exports = { validateReviewInput };
