import { createAgent } from "langchain";
import { llm } from "./llm.js";
import { customTools } from "./tools.js";
import { searchTool } from "./searchTool.js";
import { systemPrompt } from "./prompt.js";

export const agent = createAgent({
  model: llm,
  tools: [...customTools, searchTool],
  systemPrompt,
});
