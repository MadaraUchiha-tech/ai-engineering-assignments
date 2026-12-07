// Tests the calculations and the tools against the reference table. No API key needed.
import {
  getTotalExpenses, getCategoryExpenses, getExpenseBreakdown, getBudgetStatus, addExpense, resetStore, store,
} from "../src/expenses.js";
import { starterExpenses } from "../src/data.js";
import { totalTool, categoryTool, breakdownTool, budgetTool } from "../src/tools.js";

let failed = 0;
function check(name, ok) {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
}

check("total is 13500", getTotalExpenses().total === 13500);
check("food is 2200", getCategoryExpenses("food").total === 2200);
check("Food (caps) is 2200", getCategoryExpenses(" Food ").total === 2200);
check("travel is 1800", getCategoryExpenses("travel").total === 1800);
check("rent is not found", getCategoryExpenses("rent").found === false);
const b = getExpenseBreakdown();
check("highest is shopping 5500", b.highestCategory.category === "shopping" && b.highestCategory.total === 5500);
check("breakdown sums to total", b.total === 13500 && b.categories.length === 5);
check("remaining is 6500", getBudgetStatus().remaining === 6500);
const p = getBudgetStatus(8000);
check("extra 8000 exceeds by 1500", p.exceedsBudget === true && p.exceedsBy === 1500);
check("extra 5000 does not exceed", getBudgetStatus(5000).exceedsBudget === false);
check("empty data total is 0", getTotalExpenses([]).total === 0);

check("tool total", JSON.parse(await totalTool.invoke({})).total === 13500);
check("tool category", JSON.parse(await categoryTool.invoke({ category: "food" })).total === 2200);
check("tool breakdown", JSON.parse(await breakdownTool.invoke({})).highestCategory.category === "shopping");
check("tool budget", JSON.parse(await budgetTool.invoke({})).remaining === 6500);
check("tool budget with proposal", JSON.parse(await budgetTool.invoke({ proposedAmount: 8000 })).exceedsBy === 1500);
let threw = false;
try { await categoryTool.invoke({ category: 5 }); } catch { threw = true; }
check("category tool rejects a number", threw);

// Bonus add_expense
check("add rejects negative", addExpense("food", -5).added === false);
check("add rejects NaN", addExpense("food", NaN).added === false);
check("add rejects blank category", addExpense(" ", 10).added === false);
check("add works", addExpense("food", 100).added === true && getTotalExpenses().total === 13600);
check("starter array untouched", starterExpenses.length === 10);
resetStore();
check("reset restores data", store.expenses.length === 10 && getTotalExpenses().total === 13500);

console.log(failed ? `${failed} check(s) failed` : "All tool checks passed");
process.exit(failed ? 1 : 0);
