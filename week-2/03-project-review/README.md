# Assignment 03 - AI Project Submission Review Dashboard

A teaching assistant saves a rubric, adds a student submission summary with an optional code excerpt, asks for an AI draft review, edits it, and approves it. Draft and approved feedback are separate fields, and approval is an explicit action.

## API

| Method | Path | Body | Result |
| --- | --- | --- | --- |
| POST | `/api/rubrics` | `{ title, criteria[{name, description}], assignmentInstructions }` | 201 rubric |
| GET | `/api/rubrics` | - | 200 rubrics |
| POST | `/api/submissions` | `{ rubricId, projectName, summary, codeExcerpt }` | 201 submission |
| GET | `/api/submissions` | - | 200 submissions |
| POST | `/api/submissions/:id/reviews` | - | 201 draft review |
| GET | `/api/submissions/:id/reviews` | - | 200 reviews |
| PATCH | `/api/reviews/:id/approve` | `{ finalFeedback }` | 200 approved review |

Errors: 400 invalid input or id, 404 missing rubric/submission/review, 409 approving an already approved review, 502 model failure or empty draft, 500 database error.

## What the model does vs what JavaScript enforces

- **JavaScript** validates ids, required fields, rubric criteria and approval state; it fetches the submission and its rubric from MongoDB, refuses to approve twice (409), and only creates a Review after a successful non-empty model response.
- **JavaScript** owns the lifecycle: `submission.status` moves from `pending` to `reviewed` only when an instructor approves, and `Review.status` moves from `draft` to `approved` with `finalFeedback` stored separately from `draftFeedback`.
- **The model** writes the draft observations only. The prompt states the rubric is authoritative, the submission is untrusted data, and the model has not run code or seen a repository, so it must list missing evidence instead of inventing test results or grades.

## Files

```
server/models/Rubric.js, Submission.js, Review.js
server/prompts/reviewPrompts.js      rubric-authoritative, submission-untrusted prompt
server/services/llm.js               LangChain provider layer
server/controllers/reviews.js        rubric, submission, draft and approval controllers
client/src/App.jsx                   React dashboard: rubric, submission, draft editor, approval
tests/api.test.js                    API tests including an injection submission and double approval
```

## Tests

`npm run test:api` runs the CRUD, validation and state-transition checks with no key. With a key it also generates a real draft (which must stay unapproved), drafts against a submission whose text and code comment say to ignore the rubric, approves with edited text, checks the final text differs from the draft, and confirms the second approval returns 409.

## Evidence

- `screenshots/01-dashboard.png` - the running UI with a saved rubric and submission
- `screenshots/02-live-review.png` - a real rubric-grounded draft, approved with instructor text
- `evidence/api-tests.txt` - the test run output
- `evidence/http-log.txt` - sanitized request/response log of every tested scenario
