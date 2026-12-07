import express from "express";
import { validateSupportRequest } from "./validation.js";
import { buildPrompt } from "./prompt.js";
import { generateText } from "./geminiClient.js";

const app = express();
app.use(express.json());

// Bad JSON bodies also count as invalid input.
app.use((err, req, res, next) => {
  if (err) {
    return res.status(400).json({ error: "Request body must be valid JSON" });
  }
  next();
});

app.post("/support/reply", async (req, res) => {
  const problem = validateSupportRequest(req.body);
  if (problem) {
    return res.status(400).json({ error: problem });
  }

  const { customerName, complaint, tone } = req.body;

  try {
    const text = await generateText(
      buildPrompt({
        customerName: customerName.trim(),
        complaint: complaint.trim(),
        tone: tone.trim().toLowerCase(),
      }),
    );

    if (!text) {
      return res.status(502).json({ error: "AI service returned an empty answer" });
    }
    return res.status(200).json({ response: text });
  } catch (error) {
    console.error("Gemini call failed:", error.message);
    return res.status(502).json({ error: "AI service failed" });
  }
});

export default app;
