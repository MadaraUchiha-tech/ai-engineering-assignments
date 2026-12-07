// Returns an error message, or null if the body is valid.
export function validateChatRequest(body) {
  const { prompt } = body ?? {};
  if (typeof prompt !== "string" || !prompt.trim()) {
    return "A non-empty prompt is required";
  }
  return null;
}
