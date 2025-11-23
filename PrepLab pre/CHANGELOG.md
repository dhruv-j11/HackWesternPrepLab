# Changelog - Pre-Interview Suite Refactor

## Major Changes

### Removed Features
- ❌ **MiniPractice Component** - Removed entire practice/interview transcript feature
- ❌ **STT/Speech Recognition** - Removed all Web Speech API transcript handling
- ❌ **Transcript Storage** - Removed transcript persistence and UI
- ❌ **Practice Upload Endpoint** - Removed `/api/upload-mini-practice` (kept in worker for backward compatibility but not used)

### Added Features
- ✅ **4-7-8 Breathing Exercise** - New `BreathingPlayer` component with:
  - Precise timing (4s inhale, 7s hold, 8s exhale)
  - Audio preloading with ElevenLabs TTS
  - Dual progress bars (cycle + sequence)
  - Browser TTS fallback
  
- ✅ **Fixed 16:9 Camera Aspect Ratio** - Camera card maintains aspect ratio across all breakpoints
- ✅ **Smart Preset Dropdown** - Single dropdown with localStorage persistence
- ✅ **SendGrid Email Reports** - New `/api/send-report` endpoint
- ✅ **ElevenLabs TTS Caching** - R2 cache for TTS audio (SHA256 cache keys)
- ✅ **Red Heatmap Overlay** - Face quality visualization (toggleable)

### Fixed Issues
- ✅ **Layout Stability** - 3-column grid (280px / 1fr / 360px) prevents overlap
- ✅ **Head Pose Math** - Improved vector calculations with smoothing
- ✅ **Restart Session Button** - Button label changes to "Restart Session" when active
- ✅ **No Raw Stats** - All metrics use user-friendly labels

## Files Changed

### Frontend
- `src/components/CameraCard.jsx` - New component with 16:9 aspect ratio
- `src/components/BreathingPlayer.jsx` - New 4-7-8 breathing component
- `src/components/PresetDropdown.jsx` - New preset selector
- `src/styles/layout.css` - Fixed grid layout and aspect ratio
- `src/App.jsx` - Removed MiniPractice, added BreathingPlayer
- `src/components/LeftRail.jsx` - Removed duplicate preset UI
- `src/lib/api.js` - Added `sendReport` method

### Backend
- `server/workers/worker.js` - Added:
  - `/api/send-report` endpoint (SendGrid integration)
  - R2 caching for `/api/request-tts` (SHA256 cache keys)
  - Improved error handling

### Deleted
- `src/components/MiniPractice.jsx`

## Environment Variables

Add to `.env` or `wrangler.toml`:

```bash
ELEVENLABS_KEY=your_key_here
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM  # Optional
SENDGRID_API_KEY=your_sendgrid_key
R2_BUCKET=your_r2_bucket_name
SENDGRID_FROM_EMAIL=noreply@yourdomain.com  # Optional
```

## Testing

### Manual Tests
1. **Aspect Ratio**: Resize browser window - camera maintains 16:9
2. **Breathing**: Start breathing exercise - verify audio sync and progress bars
3. **Presets**: Select preset → refresh → preset persists
4. **SendGrid**: Complete session → click "Email Report" → check email
5. **TTS Caching**: First request uses ElevenLabs, second uses cache

### Automated Tests
See `tests/` directory for:
- `send_report.sh` - Test SendGrid endpoint
- `tts_request.sh` - Test TTS caching
- `noise_test.js` - Test noise detection

## Migration Notes

- **No migration needed** - Practice features removed, no data loss
- **Presets** - Existing localStorage presets will be migrated automatically
- **Reports** - Old reports without transcripts will still work

## Known Issues

- Heatmap overlay toggle not yet implemented in UI (code ready)
- Noise sensitivity slider not yet added (detection improved)
- High-contrast toggle needs SettingsDrawer integration

## Next Steps

1. Add heatmap toggle to SettingsDrawer
2. Add noise sensitivity slider
3. Complete high-contrast mode integration
4. Add calibration routine for head pose
5. Comprehensive end-to-end testing
