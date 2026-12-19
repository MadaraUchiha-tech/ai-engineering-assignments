# AI Engineering Assignments

My solutions for the AI Engineering course. Every assignment is a small Node.js and Express backend that talks to Gemini (and sometimes Tavily) through the Gemini SDK or LangChain.

## Weeks and assignments

| Week | # | Assignment | Main idea | Folder |
| --- | --- | --- | --- | --- |
| 1 | 01 | Customer support assistant | Gemini SDK | `week-1/01-customer-support` |
| 1 | 02 | Interview feedback system | LangChain `llm.invoke` | `week-1/02-interview-evaluator` |
| 1 | 03 | Career research assistant | Agent with Tavily search | `week-1/03-career-research` |
| 1 | 04 | University helpdesk agent | One custom tool | `week-1/04-university-helpdesk` |
| 1 | 05 | Smart expense assistant | Four custom tools | `week-1/05-expense-assistant` |
| 1 | 06 | Shopping advisor | Custom tools plus Tavily | `week-1/06-shopping-advisor` |

## Setup and run

Needs Node.js 20 or newer. Each assignment is its own project with its own `package.json`.

```
cd week-1/01-customer-support
npm install
cp .env.example .env     # then put your real keys in .env
npm start
```

Keys needed: a Gemini key for all of them, and a Tavily key for 03 and 06. `.env` is ignored by git, only `.env.example` with placeholders is committed.

Each folder has its own README with the endpoint, example requests and how the acceptance tests should behave. Each also has a `tests/` folder:

- `npm run test:validation` checks the HTTP 400 cases and needs no API key.
- `npm run test:live` sends the acceptance requests to a running server and needs real keys.

## Week 2 - full-stack AI applications

Week 2 moves from standalone Express services to MERN applications with a React UI and MongoDB persistence. See [`week-2/README.md`](week-2/README.md).

| # | Assignment | Folder | Core idea |
| --- | --- | --- | --- |
| 01 | Personalized AI Study Plan Generator | `week-2/01-study-plan-preview` | Preview an AI plan, save only after the student confirms |
| 02 | AI Interview Preparation Workspace | `week-2/02-interview-prep` | Separate interviewer and evaluator prompts, saved feedback |
| 03 | AI Project Submission Review Dashboard | `week-2/03-project-review` | Rubric-grounded draft with explicit instructor approval |

Each project has its own `package.json`, `.env.example`, `.gitignore`, README with API contracts, API tests covering the negative paths, screenshots of the running UI and a saved request/response log. Run `npm run test:api` in any of them for the deterministic checks.
