export const ALLOWED_TONES = ["professional", "friendly", "apologetic"];

function isBlank(value) {
  return typeof value !== "string" || !value.trim();
}

// Returns an error message string, or null when the body is fine.
export function validateSupportRequest(body) {
  const { customerName, complaint, tone } = body ?? {};

  if (isBlank(customerName)) {
    return "customerName must be a non-empty string";
  }
  if (isBlank(complaint)) {
    return "complaint must be a non-empty string";
  }
  if (isBlank(tone)) {
    return `tone must be one of: ${ALLOWED_TONES.join(", ")}`;
  }
  if (!ALLOWED_TONES.includes(tone.trim().toLowerCase())) {
    return `tone must be one of: ${ALLOWED_TONES.join(", ")}`;
  }
  return null;
}
