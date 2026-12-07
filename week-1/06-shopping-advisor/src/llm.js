import "dotenv/config";
import { ChatGoogle } from "@langchain/google";
import { ChatGroq } from "@langchain/groq";

// One chat model for the whole app.
// LLM_PROVIDER=groq switches to Groq (free tier). The default is Gemini.
export const llm =
  process.env.LLM_PROVIDER === "groq"
    ? new ChatGroq({
        model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
        apiKey: process.env.GROQ_API_KEY,
        temperature: 0.2,
      })
    : new ChatGoogle({
        model: process.env.GEMINI_MODEL,
        apiKey: process.env.GOOGLE_API_KEY,
        temperature: 0.2,
      });
