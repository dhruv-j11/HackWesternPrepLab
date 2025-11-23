# Quick Start Guide

## Prerequisites

Make sure you have:
- Node.js installed (check with `node --version`)
- npm installed (check with `npm --version`)
- Wrangler CLI installed: `npm install -g wrangler`

## Starting the Application

### 1. Start Frontend (Terminal 1)

From the **root directory** (`/Users/jp/Documents/PrepLab pre`):

```bash
npm run dev
```

This will start the frontend on `http://localhost:3000`

### 2. Start Backend (Terminal 2)

From the **root directory**, navigate to server and start:

```bash
cd server
wrangler dev --port 8787
```

Or from root directory:

```bash
npm run worker:dev
```

This will start the Cloudflare Worker on `http://localhost:8787`

## Testing

### Test SendGrid Email Endpoint

From the **root directory**:

```bash
# Make script executable
chmod +x tests/send_report.sh

# Set your test email
export TEST_EMAIL=your@email.com

# Run test
./tests/send_report.sh
```

### Test TTS Caching

From the **root directory**:

```bash
# Make script executable
chmod +x tests/tts_request.sh

# Run test
./tests/tts_request.sh
```

## Environment Variables

Make sure these are set in `server/wrangler.toml` or `.env`:

```bash
ELEVENLABS_KEY=your_key_here
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM
SENDGRID_API_KEY=your_sendgrid_key
R2_BUCKET=your_r2_bucket_name
```

## Troubleshooting

### "package.json not found"
- Make sure you're in the root directory: `cd "/Users/jp/Documents/PrepLab pre"`
- Check with: `ls package.json`

### "server directory not found"
- The server directory should be at: `server/workers/worker.js`
- Check with: `ls server/`

### "Test scripts not found"
- Scripts are in `tests/` directory
- Make them executable: `chmod +x tests/*.sh`

### Port already in use
- Kill process on port 3000: `lsof -ti:3000 | xargs kill -9`
- Kill process on port 8787: `lsof -ti:8787 | xargs kill -9`

## Access the App

Once both servers are running:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8787

