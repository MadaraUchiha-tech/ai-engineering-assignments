# 06 Shopping Advisor and Market Comparison Agent

An Express API with one LangChain agent that has three custom store tools (plus an optional bundle tool) and Tavily web search. Store facts come from the internal catalogue tools. Tavily is used only for market research or online price comparisons.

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
| PORT | optional, default 8086 |

## Run

```
npm start
```

## Endpoint

`POST /shopping/chat`

Request:
```json
{ "prompt": "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?" }
```

Success (200):
```json
{ "response": "The ASUS Vivobook costs INR 55,000, has 16GB RAM and is in stock. The Dell Inspiron also meets the budget and RAM requirements but is out of stock." }
```

Errors:
- 400 for a missing, blank or non-string prompt, or bad JSON.
- 502 if the agent fails or returns no text.

Example:
```
curl -X POST http://localhost:8086/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Is Dell Inspiron available?"}'
```

## Tool list

| Tool | Type | Input | Output |
| --- | --- | --- | --- |
| search_product | custom | `productName` string | product with price, stock, RAM, or not found |
| filter_products | custom | `category` string, optional `maxPrice` (inclusive), optional `minRamGB` | matching products with `inStock` flag, including out of stock ones |
| check_stock | custom | `productName` string | stock count and availability |
| calculate_bundle_price | custom (bonus) | `items` list of `{productName, quantity}`, optional `budget` | line totals, combined price, within budget or not |
| tavily_search | external | search query | web results with URLs |

All filtering is done in JavaScript in `src/catalogue.js`. RAM is stored as a string like "16GB", so it is parsed to a number before comparing. Accessories have no RAM, so a RAM filter leaves them out. The tools are wrapped in `src/tools.js` with Zod schemas that reject negative budgets and non-positive RAM.

The prompt tells the agent to keep store facts, external findings and its own recommendation apart, never offer an out of stock product as available now, only use links that appeared in search results, and say when a comparison is not like for like because the model variant is unknown. Only the final answer text is returned.

## Tool execution logs

Custom tools print a line when they run, and after each request the server prints all tool calls from the message history, so you can check that internal questions did not trigger a web search:
```
[tool] filter_products called with {"category":"laptop","maxPrice":60000,"minRamGB":16}
[shopping] tool call: filter_products {"category":"laptop","maxPrice":60000,"minRamGB":16}
[shopping] tool result from filter_products: 412 characters
```
For a prompt that needs no tool the log says no tools were called.

## Tests

Without any key:
```
npm run test:tools        # business functions and tool schemas
npm run test:validation   # the 400 cases
```

With real keys and the server running:
```
npm run test:live
sh tests/curl.sh
```

| Prompt | Expected |
| --- | --- |
| Price of MacBook Air? | INR 90,000 from the store tool, no web search |
| Laptops under or equal to INR 60,000? | Lenovo IdeaPad, ASUS Vivobook, Dell Inspiron, with Dell marked out of stock |
| Is Dell Inspiron available? | Out of stock |
| Recommend an available 16GB laptop within INR 60,000 | ASUS Vivobook |
| Compare ASUS Vivobook with online prices | Store lookup plus tavily_search, store price and online prices kept separate, says the match is not exact |
| Laptop and accessories within INR 60,000 | Several lookups and a suggestion that fits the total |
| What is an operating system? | Direct answer, no tools |
| Empty prompt | HTTP 400 |
