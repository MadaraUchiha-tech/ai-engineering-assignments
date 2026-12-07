// Tests the lookup function and the tool itself. No API key needed.
import { lookupUniversityInformation } from "../src/lookup.js";
import { universityTool } from "../src/tools.js";

let failed = 0;
function check(name, ok) {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
}

check("attendance found", lookupUniversityInformation("attendance").information.includes("75%"));
check("case and spaces", lookupUniversityInformation("  FEES ").information.includes("December 5"));
check("paraphrase 'exams'", lookupUniversityInformation("exams").topic === "examination");
check("paraphrase 'scholarships'", lookupUniversityInformation("scholarships").topic === "scholarship");
check("unknown topic is not found", lookupUniversityInformation("hostel wifi").found === false);
check("empty topic is not found", lookupUniversityInformation("").found === false);

const ok = JSON.parse(await universityTool.invoke({ topic: "library" }));
check("tool returns library hours", ok.found && ok.information.includes("8 AM to 10 PM"));

const missing = JSON.parse(await universityTool.invoke({ topic: "parking" }));
check("tool returns not-found", missing.found === false);

let threw = false;
try {
  await universityTool.invoke({ topic: 123 });
} catch {
  threw = true;
}
check("tool rejects a non-string topic", threw);

console.log(failed ? `${failed} check(s) failed` : "All tool checks passed");
process.exit(failed ? 1 : 0);
