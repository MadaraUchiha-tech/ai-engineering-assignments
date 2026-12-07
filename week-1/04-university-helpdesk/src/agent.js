import { createAgent } from "langchain";
import { llm } from "./llm.js";
import { universityTool } from "./tools.js";
import { systemPrompt } from "./prompt.js";

export const agent = createAgent({
  model: llm,
  tools: [universityTool],
  systemPrompt,
});
