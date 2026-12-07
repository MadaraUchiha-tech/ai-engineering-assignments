// Runs without any API key. Only checks the 400 cases, which never reach the model.
process.env.GEMINI_API_KEY = "dummy-key";
process.env.GEMINI_MODEL = "dummy-model";

const { default: app } = await import("../src/app.js");

const server = app.listen(0);
const base = `http://localhost:${server.address().port}`;

const valid = { customerName: "Rahul", complaint: "My item is damaged.", tone: "professional" };
const cases = [
  ["empty body", {}],
  ["missing customerName", { ...valid, customerName: undefined }],
  ["blank customerName", { ...valid, customerName: "   " }],
  ["empty complaint", { ...valid, complaint: "" }],
  ["whitespace complaint", { ...valid, complaint: "   " }],
  ["non-string complaint", { ...valid, complaint: 123 }],
  ["missing tone", { ...valid, tone: undefined }],
  ["unsupported tone", { ...valid, tone: "angry" }],
];

let failed = 0;
for (const [name, body] of cases) {
  const res = await fetch(`${base}/support/reply`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const ok = res.status === 400;
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name} -> ${res.status}`);
}

const bad = await fetch(`${base}/support/reply`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: "{not json",
});
console.log(`${bad.status === 400 ? "PASS" : "FAIL"}  malformed JSON -> ${bad.status}`);
if (bad.status !== 400) failed++;

server.close();
console.log(failed ? `${failed} check(s) failed` : "All validation checks passed");
process.exit(failed ? 1 : 0);
