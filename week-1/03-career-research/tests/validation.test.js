// Runs without any API key. Only checks the 400 cases, which never reach the agent.
process.env.GOOGLE_API_KEY = "dummy-key";
process.env.GEMINI_MODEL = "dummy-model";
process.env.TAVILY_API_KEY = "dummy-key";

const { default: app } = await import("../src/app.js");

const server = app.listen(0);
const base = `http://localhost:${server.address().port}`;

const valid = {
  targetRole: "Backend Developer",
  currentSkills: ["JavaScript", "Node.js"],
  experienceLevel: "Fresher",
  location: "India",
};
const cases = [
  ["empty body", {}],
  ["missing targetRole", { ...valid, targetRole: undefined }],
  ["blank targetRole", { ...valid, targetRole: "  " }],
  ["missing experienceLevel", { ...valid, experienceLevel: undefined }],
  ["missing location", { ...valid, location: undefined }],
  ["currentSkills missing", { ...valid, currentSkills: undefined }],
  ["currentSkills is a string", { ...valid, currentSkills: "JavaScript" }],
  ["currentSkills has a number", { ...valid, currentSkills: ["JavaScript", 5] }],
  ["currentSkills has blank item", { ...valid, currentSkills: ["JavaScript", " "] }],
  ["weeksAvailable is zero", { ...valid, weeksAvailable: 0 }],
  ["weeksAvailable is text", { ...valid, weeksAvailable: "six" }],
];

let failed = 0;
async function check(name, init) {
  const res = await fetch(`${base}/career/analyze`, init);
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
