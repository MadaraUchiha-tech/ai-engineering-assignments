import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

// One client for the whole app, created outside the request handler.
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// LLM_PROVIDER=groq sends the same prompt to Groq (free tier) instead of Gemini.
async function generateWithGroq(prompt) {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      temperature: 0.3,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`Groq returned HTTP ${res.status}`);
  const data = await res.json();
  return (data.choices?.[0]?.message?.content ?? "").trim();
}

export async function generateText(prompt) {
  if (process.env.LLM_PROVIDER === "groq") return generateWithGroq(prompt);
  const result = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL,
    contents: prompt,
    config: { temperature: 0.3 },
  });
  return (result.text ?? "").trim();
}
