import "dotenv/config";
import app from "./app.js";

if (process.env.LLM_PROVIDER !== "groq" && !process.env.GOOGLE_API_KEY) {
  console.warn("GOOGLE_API_KEY is not set. Requests will fail with 502.");
}
if (!process.env.TAVILY_API_KEY) {
  console.warn("TAVILY_API_KEY is not set. Web searches will fail.");
}

const PORT = process.env.PORT || 8086;
app.listen(PORT, () => {
  console.log(`Shopping advisor running on port ${PORT}`);
});
