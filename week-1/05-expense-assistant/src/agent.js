import { createAgent } from "langchain";
import { llm } from "./llm.js";
import { readTools, addExpenseTool } from "./tools.js";
import { systemPrompt, writeRules, readOnlyRules } from "./prompt.js";

// Read-only agent, created once.
export const readAgent = createAgent({
  model: llm,
  tools: readTools,
  systemPrompt: systemPrompt + readOnlyRules,
});

// The add_expense tool is only registered when the request body has allowExpenseChanges: true.
// That check happens in code, so the model cannot grant itself permission.
export const writeAgent = createAgent({
  model: llm,
  tools: [...readTools, addExpenseTool],
  systemPrompt: systemPrompt + writeRules,
});
