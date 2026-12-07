// Returns an error message, or null if the body is valid.
export function validateChatRequest(body) {
  const { prompt, allowExpenseChanges } = body ?? {};
  if (typeof prompt !== "string" || !prompt.trim()) {
    return "A non-empty prompt is required";
  }
  if (allowExpenseChanges !== undefined && typeof allowExpenseChanges !== "boolean") {
    return "allowExpenseChanges must be true or false";
  }
  return null;
}
