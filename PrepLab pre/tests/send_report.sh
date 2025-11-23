#!/bin/bash
# Test SendGrid /send-report endpoint

API_URL="${VITE_API_URL:-http://localhost:8787}"
SESSION_ID="test-session-$(date +%s)"
TEST_EMAIL="${TEST_EMAIL:-test@example.com}"

# Sample HTML report
REPORT_HTML="<!DOCTYPE html>
<html>
<head><title>Test Report</title></head>
<body>
  <h1>Pre-Interview Report</h1>
  <p>Session ID: $SESSION_ID</p>
  <p>Generated: $(date -Iseconds)</p>
  <p>This is a test report.</p>
</body>
</html>"

echo "Testing SendGrid /send-report endpoint..."
echo "API URL: $API_URL"
echo "Session ID: $SESSION_ID"
echo "Email: $TEST_EMAIL"
echo ""

curl -X POST "$API_URL/api/send-report" \
  -H "Content-Type: application/json" \
  -d "{
    \"sessionId\": \"$SESSION_ID\",
    \"reportHtml\": $(echo "$REPORT_HTML" | jq -Rs .),
    \"toEmail\": \"$TEST_EMAIL\"
  }" \
  -v

echo ""
echo "Check email inbox for: $TEST_EMAIL"

