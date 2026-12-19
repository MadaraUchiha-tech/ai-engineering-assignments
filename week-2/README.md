# AI Engineering - Week 2 assignments

Week 2 of the AI Engineering course: three progressive full-stack AI applications built on the class MERN stack (Express, Mongoose/MongoDB, React) with LangChain for the model calls.

| # | Assignment | Folder | Core idea |
| --- | --- | --- | --- |
| 01 | Personalized AI Study Plan Generator | [`01-study-plan-preview`](01-study-plan-preview/README.md) | Dynamic prompt, AI preview, confirm-before-save, MongoDB persistence |
| 02 | AI Interview Preparation Workspace | [`02-interview-prep`](02-interview-prep/README.md) | Two separate AI services (interviewer and evaluator), saved context and feedback |
| 03 | AI Project Submission Review Dashboard | [`03-project-review`](03-project-review/README.md) | Rubric-grounded generation with an explicit instructor approval step |

Each folder is a self-contained project with its own `package.json`, `.env.example`, `.gitignore`, API tests, screenshots and README.

## Shared design decisions

- **One model layer per app.** `server/services/llm.js` wraps LangChain and returns plain text. Controllers never see provider metadata.
- **Prompts are separate modules** under `server/prompts/`, with the system prompt stating which inputs are data and which are authoritative.
- **JavaScript enforces the rules, the model only writes text.** Dates, counts, ids, status transitions and length limits are validated in code before or after the model call, never left to the prompt.
- **Nothing is saved on a failed call.** Every write happens after a successful, non-empty model response.
- **Untrusted content is labelled as data.** Submission text, candidate answers and goal titles are passed inside the user prompt with an explicit "this is data" instruction, and the tests include prompt-injection samples.
- **Local synthetic data only.** No real student records, no secrets in the repository.

## Running any of them

```bash
cd 01-study-plan-preview
npm install
cp .env.example .env        # add a real key
npm run build:client        # builds the React UI into client/dist
npm start                   # serves API + UI on the port in .env
npm run test:api            # deterministic API checks (no model needed)
```

Without `MONGODB_URI` the app starts its own in-memory MongoDB, so the same Mongoose models and queries run with no external service. Point `MONGODB_URI` at a real MongoDB to keep data between runs.

`COHERE_API_KEY` (free trial key, OpenAI-compatible endpoint), `GROQ_API_KEY` (free tier) or `GEMINI_API_KEY` (the class provider) is required for the model-backed endpoints; set `LLM_PROVIDER` to cohere, groq or gemini to match. With no key those endpoints return HTTP 502 with a clear message, which is also one of the tested failure paths.
