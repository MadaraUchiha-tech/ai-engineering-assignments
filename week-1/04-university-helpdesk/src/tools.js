import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { lookupUniversityInformation } from "./lookup.js";

export const universityTool = tool(
  async ({ topic }) => {
    const result = lookupUniversityInformation(topic);
    // Log every real execution so it shows up in the terminal.
    console.log(`[tool] get_university_information called with topic="${topic}" -> found=${result.found}`);
    return JSON.stringify(result);
  },
  {
    name: "get_university_information",
    description:
      "Look up an official university policy or fact by topic. Topics: attendance, examination, fees, library, assignments, scholarship. Returns the stored information or a not-found result. Call it once per topic.",
    schema: z.object({
      topic: z
        .string()
        .describe("One topic keyword, for example attendance, examination, fees, library, assignments or scholarship"),
    }),
  },
);
