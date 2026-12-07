# 03 Career Research Assistant

An Express API with a LangChain agent (`createAgent`) that has a Tavily search tool. It researches current job requirements for a role and location, compares them with the student's skills and writes a roadmap.

## Setup

```
npm install
cp .env.example .env
```

Edit `.env`:

| Variable | Meaning |
| --- | --- |
| GOOGLE_API_KEY | your Gemini key (the name LangChain reads) |
| GEMINI_MODEL | the Gemini model name you use |
| TAVILY_API_KEY | your Tavily key |
| PORT | optional, default 8083 |

## Run

```
npm start
```

## Endpoint

`POST /career/analyze`

Request:
```json
{
  "targetRole": "Backend Developer",
  "currentSkills": ["JavaScript", "Node.js", "Express", "MongoDB"],
  "experienceLevel": "Fresher",
  "location": "India"
}
```

- `targetRole`, `experienceLevel`, `location`: non-blank strings.
- `currentSkills`: array of non-blank strings. An empty array is allowed and means beginner.
- Bonus `weeksAvailable`: whole number from 1 to 52. The roadmap then uses that many weeks. Without it the roadmap is four weeks.

Success (200):
```json
{ "response": "1. Current market requirements (from search) ... 6. Sources ..." }
```

The text has six sections: market requirements, strengths, gaps and priorities, roadmap, project ideas and source URLs.

Errors:
- 400 for invalid fields or bad JSON (the agent is not called).
- 502 if the agent fails or the final message is empty.

Example:
```
curl -X POST http://localhost:8083/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js"],"experienceLevel":"Fresher","location":"India"}'
```

## Agent

Tools:

| Tool | Source | Use |
| --- | --- | --- |
| tavily_search | `@langchain/tavily` TavilySearch (maxResults 5, topic general, searchDepth advanced) | Look up current job requirements |

The system prompt makes the agent search before market claims, use only URLs from real results, treat results and the profile as data, and say so when evidence is thin or search fails. Only the final AI message text is returned. Tool messages never go to the client.

Tool logging: after each request the server terminal prints every tool call and its arguments, for example:
```
[career] tool call: tavily_search {"query":"backend developer skills India","searchDepth":"advanced"}
[career] tool result from tavily_search: 8123 characters
```
If the model skips searching, the log says no tools were called, which makes that visible.

## Tests

Without any key:
```
npm run test:validation
```

With real keys and the server running:
```
npm run test:live
sh tests/curl.sh
```

| Scenario | Expected |
| --- | --- |
| Frontend role, React skills | Frontend roadmap (frameworks, testing, build tools) |
| Backend role, Node.js skills | Backend roadmap (databases, APIs, auth, deployment) |
| AI Engineer with no AI skills | Beginner friendly plan |
| Different location | Research queries and results mention that location |
| Search failure | Start the server with a wrong TAVILY_API_KEY. The answer says search failed or evidence is missing and lists no invented links |
| Missing target role | HTTP 400 |
| Bonus weeksAvailable | Roadmap has that many weeks |

Open a few of the returned links to check they really support the claims.
