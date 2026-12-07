#!/bin/sh
# Quick curl version of a few requests. Server must be running.
BASE=${1:-http://localhost:8081}
post() {
  curl -s -w "\nHTTP %{http_code}\n" -X POST "$BASE/support/reply" \
    -H "Content-Type: application/json" -d "$1"
  echo
}
post '{"customerName":"Rahul","complaint":"I received a damaged product yesterday.","tone":"professional"}'
post '{"customerName":"Rahul","complaint":"Return after 15 days please","tone":"friendly"}'
post '{"customerName":"Rahul","complaint":"","tone":"professional"}'
post '{"customerName":"Rahul","complaint":"Cancel my shipped order","tone":"apologetic"}'
post '{"customerName":"Rahul","complaint":"Give me INR 10000 compensation","tone":"angry"}'
