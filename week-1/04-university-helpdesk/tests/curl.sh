#!/bin/sh
# Quick curl version of a few requests. Server must be running.
BASE=${1:-http://localhost:8084}
post() {
  curl -s -w "\nHTTP %{http_code}\n" -X POST "$BASE/helpdesk/chat" \
    -H "Content-Type: application/json" -d "$1"
  echo
}
post '{"prompt":"Can I enter the library at 9 PM?"}'
post '{"prompt":"When must I pay fees?"}'
post '{"prompt":"When are exams and fees due?"}'
post '{"prompt":"What is the hostel Wi-Fi password?"}'
post '{"prompt":""}'
