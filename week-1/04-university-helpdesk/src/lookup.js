import { universityInformation } from "./data.js";

// Lowercase, trim, collapse spaces and drop a trailing "s" so "exams" and "fee" still match.
function normalize(text) {
  return text.toLowerCase().trim().replace(/\s+/g, " ").replace(/s$/, "");
}

// Plain JavaScript lookup. Returns the matching entry or a not-found result.
export function lookupUniversityInformation(topic) {
  const wanted = normalize(String(topic ?? ""));
  if (!wanted) {
    return { found: false, message: "No topic was given." };
  }

  const match = universityInformation.find((entry) => {
    const known = normalize(entry.topic);
    return known === wanted || known.includes(wanted) || wanted.includes(known);
  });

  if (!match) {
    return {
      found: false,
      message: `No information is stored for "${topic}".`,
      availableTopics: universityInformation.map((e) => e.topic),
    };
  }
  return { found: true, topic: match.topic, information: match.information };
}
