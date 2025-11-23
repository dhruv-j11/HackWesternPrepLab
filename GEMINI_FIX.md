# Fixing Gemini API Model Issue

The Gemini API is returning 404 errors because the model names might not match your API key's access.

## Quick Fix Options:

### Option 1: Check Your Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Verify your API key has access to generative models
3. Try using the exact model name from the API dashboard

### Option 2: Try Different Model Names
The code now tries multiple model names in order:
- `gemini-1.5-pro` (newest, most capable)
- `gemini-1.5-flash` (faster)
- `gemini-1.0-pro` (stable)
- `gemini-pro` (legacy)

If none work, you may need to:
1. Check which models your API key has access to
2. Update the model name in `server/src/services/geminiService.ts`

### Option 3: Test API Key Directly
```bash
curl https://generativelanguage.googleapis.com/v1/models?key=YOUR_API_KEY
```

This will show available models for your API key.

### Option 4: Use Google AI Studio
1. Test your prompt in [Google AI Studio](https://makersuite.google.com/)
2. See which model works there
3. Use that exact model name in the code

## Current Status
The app will use fallback questions if Gemini fails, so the interview will still work, but questions won't be personalized to the job/resume.

