#!/bin/bash
# Test ElevenLabs TTS endpoint with caching

API_URL="${VITE_API_URL:-http://localhost:8787}"
TEST_TEXT="Breathe in slowly through your nose for four seconds"

echo "Testing TTS /request-tts endpoint..."
echo "API URL: $API_URL"
echo "Text: $TEST_TEXT"
echo ""

echo "First request (should call ElevenLabs and cache):"
curl -X POST "$API_URL/api/request-tts" \
  -H "Content-Type: application/json" \
  -d "{
    \"text\": \"$TEST_TEXT\",
    \"voice\": \"default\",
    \"style\": \"default\"
  }" \
  | jq '.'

echo ""
echo "Second request (should return cached):"
curl -X POST "$API_URL/api/request-tts" \
  -H "Content-Type: application/json" \
  -d "{
    \"text\": \"$TEST_TEXT\",
    \"voice\": \"default\",
    \"style\": \"default\"
  }" \
  | jq '.'

echo ""
echo "Verify: First request should have cached: false, second should have cached: true"

