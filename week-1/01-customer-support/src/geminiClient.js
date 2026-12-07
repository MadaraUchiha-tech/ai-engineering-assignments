import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

// One client for the whole app, created outside the request handler.
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateText(prompt) {
  const result = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL,
    contents: prompt,
    config: { temperature: 0.3 },
  });
  return (result.text ?? "").trim();
}
