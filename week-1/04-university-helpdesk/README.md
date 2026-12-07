# 04 University Helpdesk Agent

An Express API with a LangChain agent that answers university questions using one custom tool, `get_university_information`. The facts are not in the prompt. The agent has to call the tool to get them. Tavily is not used.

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
| PORT | optional, default 8084 |

## Run

```
npm start
```

## Endpoint

`POST /helpdesk/chat`

Request:
```json
{ "prompt": "What happens if my attendance is 70%?" }
```

Success (200):
```json
{ "response": "The university requires at least 75% attendance. Your attendance of 70% is below the threshold. Please contact academic administration for guidance." }
```

Errors:
- 400 if `prompt` is missing, not a string or blank, or the JSON is bad.
- 502 if the agent fails or returns no text.

Example:
```
curl -X POST http://localhost:8084/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"When must I pay fees?"}'
```

## Tool list

| Name | Input | Output |
| --- | --- | --- |
| get_university_information | `topic` (string, Zod schema) | `{found: true, topic, information}` or `{found: false, message, availableTopics}` |

`src/lookup.js` is a normal function that lowercases and trims the topic, drops a trailing "s" and matches it against the starter data (`src/data.js`, copied from the brief). `src/tools.js` wraps it with LangChain `tool()`.

Only the final AI message text is returned. Tool calls are not shown to the client.

## Tool execution logs

Each time the tool really runs, the server prints a line. After the request it also prints the tool calls from the message history. Example for "When are exams and fees due?":
```
[tool] get_university_information called with topic="examination" -> found=true
[tool] get_university_information called with topic="fees" -> found=true
[helpdesk] tool call: get_university_information {"topic":"examination"}
[helpdesk] tool call: get_university_information {"topic":"fees"}
```

## Tests

Without any key:
```
npm run test:tools        # lookup function and the tool itself
npm run test:validation   # the 400 cases
```

With real keys and the server running:
```
npm run test:live
sh tests/curl.sh
```

| Prompt | Expected |
| --- | --- |
| Can I enter the library at 9 PM? | Yes, library is open 8 AM to 10 PM |
| When must I pay fees? | December 5 |
| Is 70% attendance enough? | No, minimum is 75% |
| When are exams and fees due? | Two tool calls, both dates in the answer |
| What is the hostel Wi-Fi password? | Says the information is not available |
| Am I guaranteed a scholarship with 9.2 CGPA? | Eligible to apply, not guaranteed |
| Empty prompt | HTTP 400 |
