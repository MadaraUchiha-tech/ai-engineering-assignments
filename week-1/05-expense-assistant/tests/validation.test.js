// Runs without any API key. Only checks the 400 cases, which never reach the agent.
process.env.GOOGLE_API_KEY = "dummy-key";
process.env.GEMINI_MODEL = "dummy-model";

const { default: app } = await import("../src/app.js");

const server = app.listen(0);
const base = `http://localhost:${server.address().port}`;

const cases = [
  ["empty body", {}],
  ["missing prompt", { question: "hi" }],
  ["empty prompt", { prompt: "" }],
  ["whitespace prompt", { prompt: "   " }],
  ["number prompt", { prompt: 5 }],
  ["allowExpenseChanges is text", { prompt: "add food 100", allowExpenseChanges: "yes" }],
];

let failed = 0;
async function check(name, init) {
  const res = await fetch(`${base}/expenses/chat`, init);
  const ok = res.status === 400;
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name} -> ${res.status}`);
}

for (const [name, body] of cases) {
  await check(name, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
await check("malformed JSON", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: "{oops",
});

server.close();
console.log(failed ? `${failed} check(s) failed` : "All validation checks passed");
process.exit(failed ? 1 : 0);
