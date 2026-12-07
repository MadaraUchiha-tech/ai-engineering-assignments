#!/bin/sh
# Quick curl version of a few requests. Server must be running.
BASE=${1:-http://localhost:8085}
post() {
  curl -s -w "\nHTTP %{http_code}\n" -X POST "$BASE/expenses/chat" \
    -H "Content-Type: application/json" -d "$1"
  echo
}
post '{"prompt":"How much have I spent?"}'
post '{"prompt":"How much did I spend on food?"}'
post '{"prompt":"Where am I spending the most money and how much budget is left?"}'
post '{"prompt":"Can I spend another INR 8000?"}'
post '{"prompt":"How much did I spend on rent?"}'
post '{"prompt":""}'
