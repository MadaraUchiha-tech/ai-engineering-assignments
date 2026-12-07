import "dotenv/config";
import { ChatGoogle } from "@langchain/google";

// One chat model for the whole app.
export const llm = new ChatGoogle({
  model: process.env.GEMINI_MODEL,
  apiKey: process.env.GOOGLE_API_KEY,
  temperature: 0.2,
});

// AIMessage content can be a string or a list of parts, so turn it into plain text.
export function messageText(message) {
  const content = message?.content;
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === "string" ? part : part?.text ?? ""))
      .join("")
      .trim();
  }
  return "";
}
