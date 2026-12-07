import "dotenv/config";
import { ChatGoogle } from "@langchain/google";

// One chat model for the whole app.
export const llm = new ChatGoogle({
  model: process.env.GEMINI_MODEL,
  apiKey: process.env.GOOGLE_API_KEY,
  temperature: 0.2,
});
