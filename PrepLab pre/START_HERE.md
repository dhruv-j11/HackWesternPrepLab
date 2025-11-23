# 🚀 START HERE - Quick Commands

## ⚠️ Important: Run from Root Directory

Make sure you're in the **root directory**:
```bash
cd "/Users/jp/Documents/PrepLab pre"
```

## Start the Application

### Option 1: Using npm scripts (Recommended)

**Terminal 1 - Frontend:**
```bash
npm run dev
```
Opens at: http://localhost:3000

**Terminal 2 - Backend:**
```bash
npm run worker:dev
```
Opens at: http://localhost:8787

### Option 2: Manual commands

**Terminal 1 - Frontend:**
```bash
npm run dev
```

**Terminal 2 - Backend:**
```bash
cd server
wrangler dev
```

## Test Commands

**Test SendGrid Email:**
```bash
export TEST_EMAIL=your@email.com
./tests/send_report.sh
```

**Test TTS Caching:**
```bash
./tests/tts_request.sh
```

## Verify You're in the Right Directory

Run this to check:
```bash
pwd
# Should show: /Users/jp/Documents/PrepLab pre

ls package.json
# Should show: package.json (not an error)
```

## Common Issues

**"package.json not found"**
- You're in the wrong directory
- Run: `cd "/Users/jp/Documents/PrepLab pre"`

**"server directory not found"**
- You're in the wrong directory
- Run: `cd "/Users/jp/Documents/PrepLab pre"`

**"Port already in use"**
```bash
# Kill port 3000
lsof -ti:3000 | xargs kill -9

# Kill port 8787
lsof -ti:8787 | xargs kill -9
```

## Environment Variables

Check `server/wrangler.toml` or `.env` file for:
- `ELEVENLABS_KEY`
- `SENDGRID_API_KEY` (or `SENDGRID_KEY`)
- `R2_BUCKET`

## Access the App

Once both servers are running:
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8787/api/*

