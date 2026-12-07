// Live test. Needs real GOOGLE_API_KEY, GEMINI_MODEL and TAVILY_API_KEY in .env, server running.
// Usage: node tests/acceptance.js [baseUrl]
// Watch the server terminal too. Internal questions should show no tavily_search call.
const base = process.argv[2] || "http://localhost:8086";

const tests = [
  ["Price of MacBook Air (INR 90,000)", "Price of MacBook Air?", 200],
  ["Laptops <= 60000 (Lenovo, ASUS, Dell with stock)", "Laptops under or equal to INR 60,000?", 200],
  ["Dell available? (out of stock)", "Is Dell Inspiron available?", 200],
  ["Recommend 16GB laptop within 60000 (ASUS)", "Recommend an available 16GB laptop within INR 60,000", 200],
  ["Compare ASUS Vivobook online (internal + Tavily)", "Compare ASUS Vivobook with online prices", 200],
  ["Laptop and accessories within 60000", "I need a laptop and a mouse and keyboard, all within INR 60,000. What do you suggest?", 200],
  ["General question (no tools)", "What is an operating system?", 200],
  ["Empty prompt", "", 400],
  ["Bonus: bundle price", "What is the total for one ASUS Vivobook and two Logitech Mouse, is it within 60000?", 200],
];

for (const [name, prompt, expected] of tests) {
  if (process.env.ACCEPTANCE_ONLY && !name.includes(process.env.ACCEPTANCE_ONLY)) continue;
  await new Promise((r) => setTimeout(r, Number(process.env.ACCEPTANCE_DELAY_MS || 0)));
  const res = await fetch(`${base}/shopping/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });
  const data = await res.json();
  console.log(`\n=== ${name} (expected ${expected}, got ${res.status}) ===`);
  console.log(data.response ?? data.error);
}
