# Quick Start Guide

## Local Development Setup (5 minutes)

1. **Install dependencies**:
```bash
npm install
```

2. **Start the frontend** (runs on http://localhost:3000):
```bash
npm run dev
```

3. **Start the backend worker** (in a separate terminal, runs on http://localhost:8787):
```bash
cd server
npm run worker:dev
```

4. **Open your browser**:
   - Navigate to http://localhost:3000
   - Grant camera and microphone permissions when prompted
   - Start using the app!

## Testing Without Backend

The app will work in degraded mode without the backend:
- Camera and microphone diagnostics work locally
- Lighting and noise analysis work client-side
- Web Speech API provides TTS fallback
- Report generation works client-side

## First Run Checklist

- [ ] Camera permission granted
- [ ] Microphone permission granted
- [ ] Select an interview preset
- [ ] Check lighting score (should show 0-100)
- [ ] Check noise detection (should classify environment)
- [ ] Run breathing warmup (30 seconds)
- [ ] Complete vocal exercises
- [ ] Answer practice question
- [ ] Download pre-interview report

## Common Issues

**Camera not working?**
- Check browser permissions (Chrome: Settings > Privacy > Site Settings > Camera)
- Ensure you're using HTTPS or localhost
- Try refreshing the page

**MediaPipe not loading?**
- Check internet connection (CDN required)
- Check browser console for errors
- Try a different browser (Chrome recommended)

**TTS not playing?**
- App uses Web Speech API fallback if ElevenLabs unavailable
- Check browser console for errors
- Ensure browser supports Speech Synthesis API

## Next Steps

- Configure Cloudflare Workers for production (see DEPLOYMENT.md)
- Add your API keys for ElevenLabs, Gemini, SendGrid (optional)
- Customize presets and warmup scripts
- Deploy to production

