import "dotenv/config";
import { TavilySearch } from "@langchain/tavily";

// The constructor throws if no key is given, so a placeholder lets the server start.
// A search with the placeholder fails and the agent has to say so in the answer.
export const searchTool = new TavilySearch({
  tavilyApiKey: process.env.TAVILY_API_KEY || "missing-tavily-key",
  maxResults: 5,
  topic: "general",
  searchDepth: "advanced",
});
