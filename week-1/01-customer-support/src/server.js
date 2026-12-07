import "dotenv/config";
import app from "./app.js";

if (process.env.LLM_PROVIDER !== "groq" && !process.env.GEMINI_API_KEY) {
  console.warn("GEMINI_API_KEY is not set. Model calls will fail with 502.");
}

const PORT = process.env.PORT || 8081;
app.listen(PORT, () => {
  console.log(`Customer support assistant running on port ${PORT}`);
});
