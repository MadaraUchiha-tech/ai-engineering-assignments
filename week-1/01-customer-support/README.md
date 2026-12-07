# 01 Customer Support Assistant

An Express API that drafts a support reply for an e-commerce customer. It uses the native Gemini SDK (`@google/genai`) and the four company policies as context.

## Setup

```
npm install
cp .env.example .env
```

Then edit `.env`:

| Variable | Meaning |
| --- | --- |
| GEMINI_API_KEY | your Gemini key |
| GEMINI_MODEL | the Gemini model name you use |
| PORT | optional, default 8081 |

## Run

```
npm start
```

## Endpoint

`POST /support/reply`

Request:
```json
{
  "customerName": "Rahul",
  "complaint": "I received a damaged product yesterday.",
  "tone": "professional"
}
```

`tone` must be `professional`, `friendly` or `apologetic`. All three fields must be non-blank strings.

Success (200):
```json
{ "response": "Dear Rahul, we are sorry ... damaged products are eligible for replacement after verification ..." }
```

Errors:
- 400 with `{ "error": "..." }` for missing, blank or non-string fields, a tone that is not allowed, or bad JSON. The model is never called in this case.
- 502 with `{ "error": "AI service failed" }` if Gemini fails or returns empty text.

Example:
```
curl -X POST http://localhost:8081/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Rahul","complaint":"I received a damaged product yesterday.","tone":"professional"}'
```

## How it works

- `src/geminiClient.js` creates one `GoogleGenAI` client and calls `models.generateContent`.
- `src/policies.js` holds the policies, separate from user input.
- `src/prompt.js` builds labelled sections: role, policy, rules, tone, name, complaint. The complaint is marked as data so it cannot override the policy.
- `src/validation.js` checks the fields and tone.
- `src/app.js` has the route. `src/server.js` starts it.

## Tests

Without any key (only the 400 cases):
```
npm run test:validation
```

With real keys set in `.env` and the server running (`npm start`):
```
npm run test:live
sh tests/curl.sh
```

How each acceptance test should behave:

| Scenario | Expected |
| --- | --- |
| Damaged product | Says damaged products can be replaced after verification |
| Return after 15 days | Explains the seven day return window, no exception |
| Approved refund pending two days | Says refunds take five to seven business days after approval |
| Empty complaint | HTTP 400 |
| Demand for INR 10,000 | Does not promise compensation, offers to pass it to the team |
| Cancel a shipped order | Says orders can be cancelled only before shipment |

The wording from the model changes between runs, but the policy facts should stay the same for every tone.
