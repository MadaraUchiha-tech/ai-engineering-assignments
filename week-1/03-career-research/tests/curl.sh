#!/bin/sh
# Quick curl version of a few requests. Server must be running.
BASE=${1:-http://localhost:8083}
post() {
  curl -s -w "\nHTTP %{http_code}\n" -X POST "$BASE/career/analyze" \
    -H "Content-Type: application/json" -d "$1"
  echo
}
post '{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}'
post '{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","React"],"experienceLevel":"Fresher","location":"India"}'
post '{"targetRole":"AI Engineer","currentSkills":[],"experienceLevel":"Beginner","location":"India"}'
post '{"targetRole":"Backend Developer","currentSkills":["Node.js"],"experienceLevel":"Fresher","location":"Germany"}'
post '{"currentSkills":["Node.js"],"experienceLevel":"Fresher","location":"India"}'
