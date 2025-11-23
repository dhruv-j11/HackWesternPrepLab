# InterviewPrep - Pre-Interview Suite

A polished, production-ready web application that prepares candidates before interviews by analyzing their environment, providing guided warmups, and generating actionable pre-interview reports.

## Features

- **Camera & Microphone Diagnostics**: Real-time analysis of video/audio quality
- **Lighting Calibrator**: Histogram-based lighting analysis with fullscreen backlight option
- **Noise Detection**: Audio analysis to classify background noise (traffic, fan, speech, etc.)
- **Posture & Face Analysis**: MediaPipe-based head pose estimation and eye contact guidance
- **Physiological Proxies**: rPPG heart rate estimation and blink detection
- **Guided Warmups**: Breathing exercises and vocal warmups with TTS audio
- **Mini Practice**: One-question warmup with real-time transcription and metrics
- **Smart Presets**: Tailored warmups for Behavioral, HR, Sales, and Consulting interviews
- **Session-Ready Score**: Comprehensive readiness indicator with downloadable reports

## Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS
- **Backend**: Cloudflare Workers
- **Computer Vision**: MediaPipe FaceMesh
- **Audio**: Web Audio API, Web Speech API
- **TTS**: ElevenLabs API (with Web Speech fallback)
- **Storage**: Cloudflare R2 + KV

## Setup

### Prerequisites

- Node.js 18+ and npm
- Cloudflare account (for Workers deployment)
- API keys (optional):
  - ElevenLabs API key
  - Google Gemini API key (Composer 1)
  - SendGrid API key (for email reports)

### Installation

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Set up environment variables:

Create a `.env` file in the `server` directory:

```env
# Frontend (Vite)
VITE_API_URL=http://localhost:8787
VITE_ENABLE_ELEVENLABS=true
VITE_ENABLE_GEMINI=true

# Backend (set via Wrangler secrets or server/.env)
# ELEVENLABS_KEY=your_elevenlabs_key
# GEMINI_KEY=your_gemini_key
# SENDGRID_KEY=your_sendgrid_key
```

See `env.example` for all available options.

3. Configure Cloudflare Workers:

Update `server/wrangler.toml` with your Cloudflare account details and R2/KV bindings.

### Development

1. Start the frontend dev server:

```bash
npm run dev
```

The app will be available at `http://localhost:3000` (or check terminal output for actual port)

**Note**: If port 3000 is in use, Vite will show the actual port in the terminal (usually 5173). Update `vite.config.js` or use `--port 3000` flag.

2. Start the Cloudflare Worker locally (optional, in a separate terminal):

```bash
npm run worker:dev
```

The worker will run at `http://localhost:8787`

**Note**: The app works in degraded mode without the backend - all core features work client-side only.

### Building

Build the frontend for production:

```bash
npm run build
```

The built files will be in the `dist` directory.

### Deployment

1. Deploy the Cloudflare Worker:

```bash
cd server
npm run worker:deploy
```

2. Deploy the frontend:

You can deploy the `dist` directory to any static hosting service (Vercel, Netlify, Cloudflare Pages, etc.).

## Project Structure

```
.
├── client/
│   └── src/
│       ├── components/      # React components
│       ├── lib/            # Utilities (rPPG, MediaPipe, audio analysis)
│       └── styles/         # CSS files
├── server/
│   └── workers/            # Cloudflare Worker code
├── package.json
├── vite.config.js
└── README.md
```

## API Endpoints

All endpoints are prefixed with `/api`:

- `POST /session/start` - Start a new session
- `POST /classify-noise` - Classify audio noise
- `POST /upload-mini-practice` - Upload practice session data
- `POST /request-tts` - Request TTS audio generation
- `POST /session/finish` - Finish session and generate report

## Usage

1. **Start the Application**: Open the app in Chrome (recommended) or Safari
2. **Grant Permissions**: Allow camera and microphone access when prompted
3. **Select Preset**: Choose an interview type from the left rail
4. **Run Diagnostics**: The app will automatically analyze lighting, noise, and posture
5. **Complete Warmups**: Follow the guided breathing and vocal exercises
6. **Practice**: Answer a sample question and review your metrics
7. **Download Report**: Get your pre-interview checklist and readiness score

## Accessibility

- Keyboard navigation support
- Screen reader friendly (ARIA labels)
- High contrast mode toggle
- Captions for audio playback

## Privacy

- All processing happens locally when possible
- User consent required before camera/mic access
- Optional data storage (7-day TTL, encrypted)
- Ephemeral-only mode available

## Browser Support

- **Chrome** (recommended): Full support
- **Safari**: Supported with some limitations
- **Firefox**: Supported
- **Edge**: Supported

## Demo Script

1. Click "Start Pre-Interview"
2. Grant camera/microphone permissions
3. Select a preset (e.g., "Behavioral")
4. Observe lighting score (should show ~50-80)
5. Click "Use Screen Backlight" to improve lighting
6. Check noise detection (should classify environment)
7. Start breathing warmup (30s guided exercise)
8. Complete vocal warmups
9. Answer mini-practice question
10. Review transcript and metrics
11. Download pre-interview report

## Troubleshooting

### Camera/Microphone Not Working

- Check browser permissions in settings
- Ensure HTTPS (required for getUserMedia)
- Try refreshing the page

### MediaPipe Not Loading

- Check internet connection (CDN required)
- Verify browser supports WebAssembly
- Check browser console for errors

### TTS Not Playing

- Check ElevenLabs API key in environment variables
- App will fallback to Web Speech API if unavailable
- Check browser console for API errors

## License

MIT

## Contributing

Contributions welcome! Please open an issue or submit a pull request.

