import express from "express";
import { readAgent, writeAgent } from "./agent.js";
import { validateChatRequest } from "./validation.js";
import { finalAnswer, logToolTrace } from "./agentResult.js";

const app = express();
app.use(express.json());

app.use((err, req, res, next) => {
  if (err) {
    return res.status(400).json({ error: "Request body must be valid JSON" });
  }
  next();
});

app.post("/expenses/chat", async (req, res) => {
  const problem = validateChatRequest(req.body);
  if (problem) {
    return res.status(400).json({ error: problem });
  }

  const agent = req.body.allowExpenseChanges === true ? writeAgent : readAgent;

  try {
    const result = await agent.invoke({
      messages: [{ role: "user", content: req.body.prompt.trim() }],
    });
    logToolTrace(result, "expenses");

    const text = finalAnswer(result);
    if (!text) {
      return res.status(502).json({ error: "AI service returned an empty answer" });
    }
    return res.status(200).json({ response: text });
  } catch (error) {
    console.error("Agent call failed:", error.message);
    return res.status(502).json({ error: "AI service failed" });
  }
});

export default app;
