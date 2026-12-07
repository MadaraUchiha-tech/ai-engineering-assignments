function isBlank(value) {
  return typeof value !== "string" || !value.trim();
}

// Returns an error message, or null if the body is valid.
export function validateCareerRequest(body) {
  const data = body ?? {};

  for (const field of ["targetRole", "experienceLevel", "location"]) {
    if (isBlank(data[field])) {
      return `${field} must be a non-empty string`;
    }
  }

  // An empty array is fine, it means a beginner.
  if (!Array.isArray(data.currentSkills)) {
    return "currentSkills must be an array of strings";
  }
  if (data.currentSkills.some((s) => typeof s !== "string" || !s.trim())) {
    return "currentSkills must only contain non-empty strings";
  }

  // Bonus field.
  if (data.weeksAvailable !== undefined) {
    const w = data.weeksAvailable;
    if (!Number.isInteger(w) || w < 1 || w > 52) {
      return "weeksAvailable must be a whole number between 1 and 52";
    }
  }
  return null;
}
