import "dotenv/config";
import app from "./app.js";

if (process.env.LLM_PROVIDER !== "groq" && !process.env.GOOGLE_API_KEY) {
  console.warn("GOOGLE_API_KEY is not set. Requests will fail with 502.");
}

const PORT = process.env.PORT || 8085;
app.listen(PORT, () => {
  console.log(`Expense assistant running on port ${PORT}`);
});
