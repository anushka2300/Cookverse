const assert = require("node:assert/strict");
const { test } = require("node:test");
const { validateReviewInput } = require("../helpers/reviewValidation");

test("review input accepts a rating and optional cooking feedback", () => {
  assert.deepEqual(validateReviewInput({
    rating: "5",
    tasteRating: "4",
    difficulty: "moderate",
    actualPrepTimeMinutes: "35",
    wasSuccessful: "true",
    notes: "Great weeknight dinner",
  }), {
    value: {
      rating: 5,
      tasteRating: 4,
      difficulty: "moderate",
      actualPrepTimeMinutes: 35,
      wasSuccessful: true,
      notes: "Great weeknight dinner",
    },
  });
});

test("review input rejects missing or out-of-range ratings", () => {
  assert.deepEqual(validateReviewInput({ notes: "No rating" }), {
    error: "Rating is required",
  });
  assert.deepEqual(validateReviewInput({ rating: 6 }), {
    error: "Rating must be a whole number from 1 to 5",
  });
});

test("review input rejects invalid cooking feedback", () => {
  assert.deepEqual(validateReviewInput({
    rating: 4,
    difficulty: "impossible",
  }), {
    error: "Difficulty must be easy, moderate, or challenging",
  });
  assert.deepEqual(validateReviewInput({
    rating: 4,
    actualPrepTimeMinutes: 2000,
  }), {
    error: "Actual preparation time must be between 1 and 1440 minutes",
  });
});
