const { GoogleGenerativeAI } = require("@google/generative-ai");

// Keeps the model that the image-to-recipe flow already used as the default.
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const REQUEST_TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS) || 45000;

class AIServiceError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "AIServiceError";
    this.status = status;
  }
}

let client;
function getClient() {
  if (!process.env.GEMINI_API_KEY) {
    throw new AIServiceError(503, "AI features are not configured right now.");
  }
  client ??= new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  return client;
}

function toAIServiceError(error) {
  if (error instanceof AIServiceError) return error;
  const status = Number(error?.status);
  if (status === 429) {
    return new AIServiceError(429, "The AI service is busy. Please wait a moment and try again.");
  }
  if (error?.name === "AbortError" || /timed? ?out|aborted/i.test(error?.message || "")) {
    return new AIServiceError(504, "The AI service took too long to respond. Please try again.");
  }
  return new AIServiceError(502, "The AI service could not complete this request. Please try again.");
}

function parseJsonResponse(text) {
  const cleaned = String(text || "").replace(/```json|```/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    console.error("AI returned malformed JSON (first 300 chars):", cleaned.slice(0, 300));
    throw new AIServiceError(502, "The AI returned an unreadable response. Please try again.");
  }
}

/**
 * Sends prompt parts to Gemini and returns the parsed JSON object.
 * @param {Array<string|object>} parts Text and inlineData parts.
 */
async function generateJson(parts) {
  try {
    const model = getClient().getGenerativeModel(
      {
        model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
        generationConfig: { responseMimeType: "application/json" },
      },
      { timeout: REQUEST_TIMEOUT_MS },
    );
    const result = await model.generateContent(parts);
    return parseJsonResponse(result.response.text());
  } catch (error) {
    const serviceError = toAIServiceError(error);
    if (!(error instanceof AIServiceError)) {
      console.error("AI request failed:", error?.status || "", error?.message || error);
    }
    throw serviceError;
  }
}

function imagePart(mimeType, base64Data) {
  return { inlineData: { mimeType, data: base64Data } };
}

/** Sends an AIServiceError as a safe JSON response, or a generic 500 otherwise. */
function sendAIError(res, error, fallbackMessage) {
  if (error instanceof AIServiceError) {
    return res.status(error.status).json({ message: error.message });
  }
  console.error(error);
  return res.status(500).json({ message: fallbackMessage });
}

module.exports = {
  AIServiceError,
  generateJson,
  imagePart,
  parseJsonResponse,
  sendAIError,
  toAIServiceError,
};
