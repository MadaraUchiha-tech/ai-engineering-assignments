import express from "express";
import { llm, messageText } from "./llm.js";
import { validateEvaluateRequest } from "./validation.js";
import { buildMessages } from "./prompt.js";

const app = express();
app.use(express.json());

app.use((err, req, res, next) => {
  if (err) {
    return res.status(400).json({ error: "Request body must be valid JSON" });
  }
  next();
});

app.post("/interview/evaluate", async (req, res) => {
  const problem = validateEvaluateRequest(req.body);
  if (problem) {
    return res.status(400).json({ error: problem });
  }

  const { topic, difficulty, question, candidateAnswer, referenceAnswer } = req.body;

  try {
    const message = await llm.invoke(
      buildMessages({
        topic: topic.trim(),
        difficulty: difficulty.trim(),
        question: question.trim(),
        candidateAnswer: candidateAnswer.trim(),
        referenceAnswer: referenceAnswer?.trim(),
      }),
    );

    const text = messageText(message);
    if (!text) {
      return res.status(502).json({ error: "AI service returned an empty answer" });
    }
    return res.status(200).json({ response: text });
  } catch (error) {
    console.error("LangChain call failed:", error.message);
    return res.status(502).json({ error: "AI service failed" });
  }
});

export default app;
