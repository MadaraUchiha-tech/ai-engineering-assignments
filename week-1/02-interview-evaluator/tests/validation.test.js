// Runs without any API key. Only checks the 400 cases, which never reach the model.
process.env.GOOGLE_API_KEY = "dummy-key";
process.env.GEMINI_MODEL = "dummy-model";

const { default: app } = await import("../src/app.js");

const server = app.listen(0);
const base = `http://localhost:${server.address().port}`;

const valid = {
  topic: "JavaScript",
  difficulty: "beginner",
  question: "What is a closure in JavaScript?",
  candidateAnswer: "A function that remembers its outer scope.",
};
const cases = [
  ["empty body", {}],
  ["missing topic", { ...valid, topic: undefined }],
  ["blank difficulty", { ...valid, difficulty: "  " }],
  ["empty question", { ...valid, question: "" }],
  ["empty answer", { ...valid, candidateAnswer: "" }],
  ["whitespace answer", { ...valid, candidateAnswer: "   \n " }],
  ["non-string answer", { ...valid, candidateAnswer: 42 }],
  ["blank referenceAnswer", { ...valid, referenceAnswer: " " }],
];

let failed = 0;
async function check(name, init) {
  const res = await fetch(`${base}/interview/evaluate`, init);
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
