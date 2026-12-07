import "dotenv/config";
import app from "./app.js";

if (process.env.LLM_PROVIDER !== "groq" && !process.env.GOOGLE_API_KEY) {
  console.warn("GOOGLE_API_KEY is not set. Requests will fail with 502.");
}
if (!process.env.TAVILY_API_KEY) {
  console.warn("TAVILY_API_KEY is not set. Searches will fail and the answer will say so.");
}

const PORT = process.env.PORT || 8083;
app.listen(PORT, () => {
  console.log(`Career research assistant running on port ${PORT}`);
});
