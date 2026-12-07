#!/bin/sh
# Quick curl version of a few requests. Server must be running.
BASE=${1:-http://localhost:8086}
post() {
  curl -s -w "\nHTTP %{http_code}\n" -X POST "$BASE/shopping/chat" \
    -H "Content-Type: application/json" -d "$1"
  echo
}
post '{"prompt":"Price of MacBook Air?"}'
post '{"prompt":"Is Dell Inspiron available?"}'
post '{"prompt":"Recommend an available 16GB laptop within INR 60000"}'
post '{"prompt":"Compare ASUS Vivobook with online prices"}'
post '{"prompt":"What is an operating system?"}'
post '{"prompt":""}'
