# Assignment 01 - Personalized AI Study Plan Generator

A learner saves a study goal (topics, deadline, hours per day, proficiency), previews an AI-generated day-wise plan, and saves it only after confirming. Regenerating never writes anything; the saved plan is the draft the student approved.

## API

| Method | Path | Body | Result |
| --- | --- | --- | --- |
| POST | `/api/goals` | `{ title, topics[], deadline, hoursPerDay, proficiency }` | 201 goal |
| GET | `/api/goals` | - | 200 goals |
| POST | `/api/plans/preview` | `{ goalId }` | 200 `{ goalId, days, availableHours, goalVersion, generatedPlan }` |
| POST | `/api/plans/confirm` | `{ goalId, goalVersion, generatedPlan }` | 201 saved plan |
| GET | `/api/plans?goalId=` | - | 200 plans |

Errors: 400 malformed input, past deadline or a plan over 30 days; 404 unknown goal; 409 goal edited after the preview; 502 model failure or empty output; 500 database error.

## What the model does vs what JavaScript enforces

- **JavaScript** counts inclusive UTC calendar days from today to the deadline (today counts as one day), multiplies by `hoursPerDay` for the budget, rejects past deadlines and windows over 30 days, and rejects blank or oversized approved text.
- **JavaScript** stores the goal's `updatedAt` as `goalVersion` in the preview and refuses to save when the goal changed since (HTTP 409), so a stale preview can never be written.
- **The model** writes the day-wise plan text only. Its output is a draft the student can edit before confirming; the app never implies the text was verified.
- Preview performs no database write. Only confirm creates a `StudyPlan` document.

## Files

```
server/models/Goal.js, Plan.js      Mongoose schemas
server/prompts/plannerPrompt.js     system + user prompt (goal fields marked as data)
server/services/llm.js              LangChain provider layer (Groq or Gemini)
server/services/datePlan.js         inclusive day maths and window validation
server/controllers/plans.js         preview / confirm / goal controllers
client/src/App.jsx                  React UI: goal form, preview, confirm, saved plans
tests/api.test.js                   API + date tests, including the failure paths
```

## Tests

`npm run test:api` runs the deterministic checks with no model key: date maths (deadline today = 1 day, four days ahead = 5), every 400/404/409 path, and a check that no failed call wrote a plan. When a key is configured the same script also runs the live scenarios (preview returns 5 days and a 7.5-hour budget, preview writes nothing, confirm saves exactly one plan).

## Evidence

- `screenshots/01-goal-and-preview.png` - the running UI with a saved goal
- `screenshots/02-live-plan-saved.png` - a real model-generated five-day plan saved through confirm
- `evidence/api-tests.txt` - the test run output
- `evidence/http-log.txt` - sanitized request/response log of every tested scenario
