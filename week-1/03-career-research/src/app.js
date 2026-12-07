import express from "express";
import { agent } from "./agent.js";
import { validateCareerRequest } from "./validation.js";
import { buildUserMessage } from "./prompt.js";
import { finalAnswer, logToolTrace } from "./agentResult.js";

const app = express();
app.use(express.json());

app.use((err, req, res, next) => {
  if (err) {
    return res.status(400).json({ error: "Request body must be valid JSON" });
  }
  next();
});

app.post("/career/analyze", async (req, res) => {
  const problem = validateCareerRequest(req.body);
  if (problem) {
    return res.status(400).json({ error: problem });
  }

  const profile = {
    targetRole: req.body.targetRole.trim(),
    currentSkills: req.body.currentSkills.map((s) => s.trim()),
    experienceLevel: req.body.experienceLevel.trim(),
    location: req.body.location.trim(),
    weeksAvailable: req.body.weeksAvailable,
  };

  try {
    console.log(`[career] request for role "${profile.targetRole}" in "${profile.location}"`);
    const result = await agent.invoke({
      messages: [{ role: "user", content: buildUserMessage(profile) }],
    });
    logToolTrace(result, "career");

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
