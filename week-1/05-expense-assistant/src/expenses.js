import { starterExpenses, monthlyBudget } from "./data.js";

// Working copy so the starter array is never changed. Resets when the server restarts.
export const store = { expenses: starterExpenses.map((e) => ({ ...e })) };

export function resetStore() {
  store.expenses = starterExpenses.map((e) => ({ ...e }));
}

const norm = (c) => String(c ?? "").trim().toLowerCase();

export function getTotalExpenses(expenses = store.expenses) {
  return { total: expenses.reduce((sum, e) => sum + e.amount, 0), currency: "INR" };
}

export function getCategoryExpenses(category, expenses = store.expenses) {
  const wanted = norm(category);
  const rows = expenses.filter((e) => e.category === wanted);
  if (!wanted || rows.length === 0) {
    return {
      found: false,
      message: `No expenses are recorded for the category "${category}".`,
      knownCategories: [...new Set(expenses.map((e) => e.category))],
    };
  }
  return {
    found: true,
    category: wanted,
    total: rows.reduce((sum, e) => sum + e.amount, 0),
    count: rows.length,
    currency: "INR",
  };
}

// Accumulates amounts per category, highest first.
export function getExpenseBreakdown(expenses = store.expenses) {
  const totals = {};
  for (const e of expenses) totals[e.category] = (totals[e.category] ?? 0) + e.amount;
  const categories = Object.entries(totals)
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total);
  const total = categories.reduce((sum, c) => sum + c.total, 0);
  return {
    categories,
    highestCategory: categories[0] ?? null,
    total,
    currency: "INR",
  };
}

export function getBudgetStatus(proposedAmount, expenses = store.expenses, budget = monthlyBudget) {
  const spent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const remaining = budget - spent;
  const status = { budget, totalSpent: spent, remaining, currency: "INR" };
  if (proposedAmount !== undefined) {
    const after = remaining - proposedAmount;
    status.proposedAmount = proposedAmount;
    status.remainingAfterProposed = after;
    status.exceedsBudget = after < 0;
    status.exceedsBy = after < 0 ? -after : 0;
  }
  return status;
}

// Bonus. Checks the input, then writes to the in-memory list.
export function addExpense(category, amount) {
  const c = norm(category);
  if (!c) return { added: false, error: "category must be a non-empty string" };
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return { added: false, error: "amount must be a positive finite number" };
  }
  const id = Math.max(0, ...store.expenses.map((e) => e.id)) + 1;
  store.expenses.push({ id, category: c, amount });
  return { added: true, id, category: c, amount, note: "Stored in memory only, it resets when the server restarts." };
}
