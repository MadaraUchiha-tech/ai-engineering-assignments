// Live test. Needs real GOOGLE_API_KEY, GEMINI_MODEL and TAVILY_API_KEY in .env, server running.
// Usage: node tests/acceptance.js [baseUrl]
// Watch the server terminal too, it prints the real tool calls.
const base = process.argv[2] || "http://localhost:8083";

const tests = [
  ["Frontend role, React skills", { targetRole: "Frontend Developer", currentSkills: ["HTML", "CSS", "JavaScript", "React"], experienceLevel: "Fresher", location: "India" }, 200],
  ["Backend role, Node.js skills", { targetRole: "Backend Developer", currentSkills: ["JavaScript", "Node.js", "Express", "MongoDB"], experienceLevel: "Fresher", location: "India" }, 200],
  ["AI Engineer, no AI skills", { targetRole: "AI Engineer", currentSkills: ["Python basics"], experienceLevel: "Beginner", location: "India" }, 200],
  ["Different location", { targetRole: "Backend Developer", currentSkills: ["JavaScript", "Node.js"], experienceLevel: "Fresher", location: "Germany" }, 200],
  ["Empty skills array", { targetRole: "Data Analyst", currentSkills: [], experienceLevel: "Fresher", location: "Canada" }, 200],
  ["Missing target role", { currentSkills: ["JavaScript"], experienceLevel: "Fresher", location: "India" }, 400],
  ["Bonus: weeksAvailable 8", { targetRole: "Backend Developer", currentSkills: ["JavaScript"], experienceLevel: "Fresher", location: "India", weeksAvailable: 8 }, 200],
];

for (const [name, body, expected] of tests) {
  if (process.env.ACCEPTANCE_ONLY && !name.includes(process.env.ACCEPTANCE_ONLY)) continue;
  await new Promise((r) => setTimeout(r, Number(process.env.ACCEPTANCE_DELAY_MS || 0)));
  const res = await fetch(`${base}/career/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  console.log(`\n=== ${name} (expected ${expected}, got ${res.status}) ===`);
  console.log(data.response ?? data.error);
}
