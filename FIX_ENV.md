# How to Fix Environment Variables

## Current Issue
Your `.env` file has placeholder values. You need to replace them with your actual API keys.

## Step-by-Step Instructions

### 1. Open your `.env` file
```bash
cd /Users/dhruvjoshi/Documents/Preplab/server
nano .env
# or
open .env
```

### 2. Replace these placeholder values with your REAL API keys:

```env
# MongoDB - This should already be correct
MONGODB_URI=mongodb://localhost:27017/preplab

# Replace this placeholder with your actual JWT secret (any random string)
JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production
# Example: JWT_SECRET=my-super-secret-jwt-key-12345

# Replace with your REAL Google Gemini API key
GEMINI_API_KEY=your_gemini_api_key_here
# Get it from: https://makersuite.google.com/app/apikey

# Replace with your REAL ElevenLabs API key
ELEVENLABS_API_KEY=your_elevenlabs_key
# Get it from: https://elevenlabs.io/ (Profile → API Keys)

# Replace with your REAL ElevenLabs Voice ID
ELEVENLABS_VOICE_ID=your_voice_id
# Get it from: https://elevenlabs.io/voice-library (choose a voice, copy the ID)

# Replace with your REAL SendGrid API key (must start with "SG.")
SENDGRID_API_KEY=your_sendgrid_key
# Get it from: https://sendgrid.com/ (Settings → API Keys)

# Replace with your verified email from SendGrid
SENDGRID_FROM_EMAIL=your-verified-email@example.com
# This must be an email you verified in SendGrid dashboard

# Port (this is fine)
PORT=3001

# Client URL (this is fine)
CLIENT_URL=http://localhost:5173
```

### 3. Save the file

### 4. Restart the server
The server should now detect your real API keys!

## Quick Check
After updating, you should see:
```
✅ GEMINI_API_KEY loaded (AIza...xyz)
✅ ELEVENLABS_API_KEY loaded (sk_...abc)
✅ ELEVENLABS_VOICE_ID loaded (21m...def)
✅ SENDGRID_API_KEY loaded (SG....xyz)
```

Instead of warnings saying they're placeholders.

