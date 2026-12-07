import { tool } from "@langchain/core/tools";
import { z } from "zod";
import {
  getTotalExpenses,
  getCategoryExpenses,
  getExpenseBreakdown,
  getBudgetStatus,
  addExpense,
} from "./expenses.js";

function run(name, input, result) {
  console.log(`[tool] ${name} called with ${JSON.stringify(input)}`);
  return JSON.stringify(result);
}

export const totalTool = tool(
  async (input) => run("get_total_expenses", input, getTotalExpenses()),
  {
    name: "get_total_expenses",
    description: "Get the total amount spent this month in INR across all categories.",
    schema: z.object({}),
  },
);

export const categoryTool = tool(
  async (input) => run("get_category_expenses", input, getCategoryExpenses(input.category)),
  {
    name: "get_category_expenses",
    description:
      "Get the total spent in one category this month in INR. Returns not found if the category has no recorded expenses.",
    schema: z.object({
      category: z.string().describe("Category name, for example food, travel, shopping, entertainment or utilities"),
    }),
  },
);

export const breakdownTool = tool(
  async (input) => run("get_expense_breakdown", input, getExpenseBreakdown()),
  {
    name: "get_expense_breakdown",
    description:
      "Get spending grouped by category, sorted highest first, with the highest category and the total. Use it to find where money goes or to base saving suggestions.",
    schema: z.object({}),
  },
);

export const budgetTool = tool(
  async (input) => run("get_budget_status", input, getBudgetStatus(input.proposedAmount ?? undefined)),
  {
    name: "get_budget_status",
    description:
      "Get the monthly budget, total spent and remaining balance in INR. Pass proposedAmount to check a possible extra purchase, the tool calculates if it exceeds the budget and by how much.",
    schema: z.object({
      proposedAmount: z
        .number()
        .nonnegative()
        .nullish()
        .describe("Optional extra amount in INR the user is thinking of spending"),
    }),
  },
);

// Bonus tool. Only given to the agent when the request is explicitly authorized.
export const addExpenseTool = tool(
  async (input) => run("add_expense", input, addExpense(input.category, input.amount)),
  {
    name: "add_expense",
    description:
      "Add a new expense to the in-memory list. Only use it when the user clearly asks to record an expense. Amount must be positive. Changes reset when the server restarts.",
    schema: z.object({
      category: z.string().describe("Expense category"),
      amount: z.number().positive().describe("Amount in INR, must be positive"),
    }),
  },
);

export const readTools = [totalTool, categoryTool, breakdownTool, budgetTool];
