const REQUIRED = ["topic", "difficulty", "question", "candidateAnswer"];

function isBlank(value) {
  return typeof value !== "string" || !value.trim();
}

// Returns an error message, or null if the body is valid.
export function validateEvaluateRequest(body) {
  const data = body ?? {};
  for (const field of REQUIRED) {
    if (isBlank(data[field])) {
      return `${field} must be a non-empty string`;
    }
  }
  // Bonus field is optional but must be a real string when present.
  if (data.referenceAnswer !== undefined && isBlank(data.referenceAnswer)) {
    return "referenceAnswer must be a non-empty string when provided";
  }
  return null;
}
