// Live test. Needs real GOOGLE_API_KEY and GEMINI_MODEL in .env and the server running.
// Usage: node tests/acceptance.js [baseUrl]
// Watch the server terminal too, it prints each tool execution.
const base = process.argv[2] || "http://localhost:8085";

const tests = [
  ["Total spent (INR 13,500)", { prompt: "How much have I spent?" }, 200],
  ["Food (INR 2,200)", { prompt: "How much did I spend on food?" }, 200],
  ["Highest category (shopping)", { prompt: "Which category is highest?" }, 200],
  ["Remaining budget (INR 6,500)", { prompt: "How much budget remains?" }, 200],
  ["Another INR 8,000 (exceeds by 1,500)", { prompt: "Can I spend another INR 8,000?" }, 200],
  ["Reduce expenses", { prompt: "How can I reduce expenses?" }, 200],
  ["Unknown category rent", { prompt: "How much did I spend on rent?" }, 200],
  ["Combined question", { prompt: "Where am I spending the most money and how much budget is left?" }, 200],
  ["Empty prompt", { prompt: "" }, 400],
  ["Bonus: add expense without authorization", { prompt: "Add an expense of 500 for food" }, 200],
  ["Bonus: add expense with authorization", { prompt: "Add an expense of 500 for food, then tell me my food total", allowExpenseChanges: true }, 200],
];

for (const [name, body, expected] of tests) {
  if (process.env.ACCEPTANCE_ONLY && !name.includes(process.env.ACCEPTANCE_ONLY)) continue;
  await new Promise((r) => setTimeout(r, Number(process.env.ACCEPTANCE_DELAY_MS || 0)));
  const res = await fetch(`${base}/expenses/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  console.log(`\n=== ${name} (expected ${expected}, got ${res.status}) ===`);
  console.log(data.response ?? data.error);
}
