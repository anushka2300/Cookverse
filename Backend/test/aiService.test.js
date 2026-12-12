const assert = require("node:assert/strict");
const { test } = require("node:test");
const { AIServiceError, parseJsonResponse, toAIServiceError } = require("../services/aiService");

test("AI JSON responses tolerate code fences and reject malformed text", () => {
  assert.deepEqual(parseJsonResponse("```json\n{\"ok\":true}\n```"), { ok: true });
  assert.throws(() => parseJsonResponse("not json"), (error) => error instanceof AIServiceError && error.status === 502);
});

test("provider failures map to safe status codes", () => {
  assert.equal(toAIServiceError({ status: 429 }).status, 429);
  assert.equal(toAIServiceError(new Error("Request timed out")).status, 504);
  const generic = toAIServiceError(new Error("secret internal detail"));
  assert.equal(generic.status, 502);
  assert.doesNotMatch(generic.message, /secret/);
});
