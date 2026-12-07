// Live test. Needs real GOOGLE_API_KEY and GEMINI_MODEL in .env and the server running.
// Usage: node tests/acceptance.js [baseUrl]
// Watch the server terminal too, it prints each tool execution.
const base = process.argv[2] || "http://localhost:8084";

const tests = [
  ["Library at 9 PM", "Can I enter the library at 9 PM?", 200],
  ["Fee deadline", "When must I pay fees?", 200],
  ["Attendance 70%", "Is 70% attendance enough?", 200],
  ["Two topics", "When are exams and fees due?", 200],
  ["Missing info", "What is the hostel Wi-Fi password?", 200],
  ["Scholarship 9.2 CGPA", "Am I guaranteed a scholarship with 9.2 CGPA?", 200],
  ["Empty prompt", "", 400],
];

for (const [name, prompt, expected] of tests) {
  if (process.env.ACCEPTANCE_ONLY && !name.includes(process.env.ACCEPTANCE_ONLY)) continue;
  await new Promise((r) => setTimeout(r, Number(process.env.ACCEPTANCE_DELAY_MS || 0)));
  const res = await fetch(`${base}/helpdesk/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });
  const data = await res.json();
  console.log(`\n=== ${name} (expected ${expected}, got ${res.status}) ===`);
  console.log(data.response ?? data.error);
}
