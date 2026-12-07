# 05 Smart Expense Assistant

An Express API with one LangChain agent and four custom tools. All the numbers are calculated in plain JavaScript (`reduce` and `filter`). Gemini only chooses the tools and explains the results. Amounts are in INR for one simulated month.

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
| PORT | optional, default 8085 |

## Run

```
npm start
```

## Endpoint

`POST /expenses/chat`

Request:
```json
{ "prompt": "Where am I spending the most money and how much budget is left?" }
```

Success (200):
```json
{ "response": "Shopping is your highest spending category at INR 5,500. You have spent INR 13,500 of your INR 20,000 budget, leaving INR 6,500. ..." }
```

Errors:
- 400 for a missing, blank or non-string prompt, or bad JSON.
- 502 if the agent fails or returns no text.

Example:
```
curl -X POST http://localhost:8085/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"How much did I spend on food?"}'
```

## Tool list

| Tool | Input | Output |
| --- | --- | --- |
| get_total_expenses | `{}` | total spent |
| get_category_expenses | `category` string | category total, or not found with the known categories |
| get_expense_breakdown | `{}` | totals per category (highest first), highest category, total |
| get_budget_status | optional `proposedAmount` number | budget, total spent, remaining, and if a proposed amount would exceed the budget and by how much |

I added the optional `proposedAmount` to the budget tool so "Can I spend another INR 8,000?" is answered with JavaScript arithmetic (20,000 - 13,500 - 8,000 = -1,500, so it exceeds by 1,500).

The calculations live in `src/expenses.js` and the tool wrappers in `src/tools.js`. The starter data in `src/data.js` is frozen and never mutated by the read tools.

## Bonus: add_expense

Send `"allowExpenseChanges": true` in the request body to register the `add_expense` tool for that request:
```json
{ "prompt": "Add an expense of 500 for food", "allowExpenseChanges": true }
```
Without that flag the agent used has no write tool at all, so the model cannot change data even if asked. The tool also checks that the amount is a positive finite number and the category is not blank. Added expenses live in memory only and reset when the server restarts.

## Tool execution logs

Every tool run prints a line in the server terminal, and the message history is printed after the request:
```
[tool] get_expense_breakdown called with {}
[tool] get_budget_status called with {}
[expenses] tool call: get_expense_breakdown {}
[expenses] tool call: get_budget_status {}
```
Only the final answer text goes to the client.

## Tests

Without any key:
```
npm run test:tools        # calculations and tools against the reference table
npm run test:validation   # the 400 cases
```

With real keys and the server running:
```
npm run test:live
sh tests/curl.sh
```

| Prompt | Expected |
| --- | --- |
| How much have I spent? | INR 13,500 |
| How much did I spend on food? | INR 2,200 |
| Which category is highest? | Shopping (INR 5,500) |
| How much budget remains? | INR 6,500 |
| Can I spend another INR 8,000? | Exceeds the budget by INR 1,500 |
| How can I reduce expenses? | Suggestions that point at categories in the breakdown |
| How much did I spend on rent? | No recorded category |
| Empty prompt | HTTP 400 |
