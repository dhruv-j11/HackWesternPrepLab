# Complete Testing Guide

## Pre-Testing Setup

1. **Start Frontend**: `npm run dev` (should run on http://localhost:3000)
2. **Start Backend**: `cd server && wrangler dev --port 8787`
3. **Open Browser**: Chrome recommended, go to http://localhost:3000
4. **Enable Permissions**: Allow camera and microphone when prompted

## Test Checklist

### ✅ 1. Noise Detection

**Test Steps:**
1. Grant microphone permission
2. Observe "Noise Detection" panel in right column
3. Look for "Active" indicator (green dot)
4. Speak or make noise
5. Verify classification appears (quiet, fan, traffic, etc.)

**Expected Results:**
- ✅ "Active" indicator appears within 2 seconds
- ✅ Noise classification updates within 3 seconds
- ✅ User-friendly labels (e.g., "Quiet environment" not "quiet")
- ✅ Recommendations appear based on noise type
- ✅ Works even if backend unavailable (local fallback)

**Failure Cases:**
- If mic permission denied: Shows "unavailable" with helpful message
- If no classification: Check browser console for errors

### ✅ 2. UI Positioning & Layout

**Test Steps:**
1. Start session
2. Observe layout stability
3. Check "Start Session" button position (should be at bottom of left rail, not too low)
4. Resize browser window
5. Observe camera feed size (should remain fixed at 640x480)

**Expected Results:**
- ✅ Start Session button properly positioned (not cut off)
- ✅ Camera feed maintains fixed size (no jumping)
- ✅ Layout doesn't shift when camera initializes
- ✅ Proper spacing between elements
- ✅ Clean, readable font (Inter/Montserrat)

**Visual Checks:**
- Left rail: Fixed width, buttons at bottom
- Camera: Fixed 640x480 container, centered
- Right column: Proper spacing, no overlap

### ✅ 3. Facial Recognition / Face Tracking

**Test Steps:**
1. Grant camera permission
2. Position face in frame
3. Observe face mesh overlay
4. Move head slowly (left/right, up/down)
5. Check "Face Detected" indicator

**Expected Results:**
- ✅ Face mesh appears within 2 seconds
- ✅ "Face Detected" badge shows when face visible
- ✅ Tracking remains stable (no flickering)
- ✅ Camera size locked (no UI jumps)
- ✅ Head pose angles update smoothly

**Failure Cases:**
- If no face detected: Shows "Waiting for face..." message
- If tracking lost: Gracefully handles, doesn't crash

### ✅ 4. Guided Warmup Timing

**Test Steps:**
1. Complete health check
2. Start breathing warmup
3. Observe breathing circle animation
4. Listen to audio instructions
5. Verify sync between animation and audio

**Expected Results:**
- ✅ Breathing circle animates smoothly (4-second cycles)
- ✅ Audio plays in sync with animation
- ✅ No drift over 30-second duration
- ✅ Progress bar matches audio timing
- ✅ Transitions to vocal warmups smoothly

**Timing Verification:**
- Inhale phase: ~1.33 seconds
- Hold phase: ~1.33 seconds  
- Exhale phase: ~1.33 seconds
- Total cycle: ~4 seconds
- 30-second exercise: ~7.5 cycles

### ✅ 5. Transcript Issues

**Test Steps:**
1. Start practice question
2. Begin recording
3. Speak for 10 seconds
4. Pause (stop speaking but don't stop recording)
5. Resume speaking
6. Stop recording
7. Check transcript

**Expected Results:**
- ✅ Transcript accumulates (doesn't reset on pause)
- ✅ All speech captured in final transcript
- ✅ No accidental deletion
- ✅ Transcript persists after stopping
- ✅ Full transcript appears in report

**Edge Cases:**
- Long pause: Transcript retained
- Multiple pauses: All speech captured
- Stop/start: Previous text preserved

### ✅ 6. Report Generation

**Test Steps:**
1. Complete full session (check → warmup → practice)
2. Click "Download Pre-Interview Report"
3. Verify PDF and HTML download
4. Open report and check contents

**Expected Results:**
- ✅ Report generates immediately (no delay)
- ✅ Contains full transcript
- ✅ Shows filler word usage (user-friendly)
- ✅ Shows speaking pace (user-friendly)
- ✅ Shows confidence level (user-friendly)
- ✅ Shows noise classification
- ✅ Shows lighting evaluation
- ✅ Shows camera position evaluation
- ✅ All metrics user-friendly (no raw numbers)

**Report Contents Checklist:**
- [ ] Session score
- [ ] Full transcript
- [ ] Filler words (e.g., "Few filler words")
- [ ] Speaking pace (e.g., "Good pace")
- [ ] Confidence level (e.g., "Confident")
- [ ] Noise level (e.g., "Quiet environment")
- [ ] Lighting (e.g., "Good lighting")
- [ ] Camera position (e.g., "Camera at eye level")
- [ ] Recommendations

### ✅ 7. Voice & Pitch Analysis

**Test Steps:**
1. Complete practice question
2. Speak for at least 20 seconds
3. Stop recording
4. Check for "Voice Profile" card
5. Verify metrics displayed

**Expected Results:**
- ✅ Voice Profile card appears after practice
- ✅ Shows voice stability (e.g., "Steady")
- ✅ Shows speaking pace (e.g., "Moderate pace")
- ✅ Shows volume trend (e.g., "Stable")
- ✅ User-friendly summary provided
- ✅ No raw pitch values shown

**Metrics to Verify:**
- Voice Stability: "Very steady", "Steady", "Moderate variation", etc.
- Speaking Pace: "Slow", "Moderate", "Good pace", "Fast"
- Volume Trend: "Increasing", "Decreasing", "Stable"

### ✅ 8. User-Friendly Language

**Test Steps:**
1. Complete session
2. Review all panels and report
3. Check for technical terms

**Expected Results:**
- ✅ No raw percentages (e.g., "Confident" not "75% confidence")
- ✅ No technical terms (e.g., "Good lighting" not "Mean: 150, StdDev: 45")
- ✅ No FFT values shown
- ✅ No raw angles (e.g., "Camera at eye level" not "Pitch: 2.3°")
- ✅ All metrics use natural language

**Examples:**
- ❌ "Mean brightness: 150"
- ✅ "Good lighting"
- ❌ "Noise classification: quiet (confidence: 0.85)"
- ✅ "Quiet environment"
- ❌ "Pitch: 5.2°, Yaw: -3.1°"
- ✅ "Camera at eye level"

### ✅ 9. Smart Preset Feature

**Test Steps:**
1. Open left rail
2. Select a preset (e.g., "Behavioral")
3. Click "Save as My Preset"
4. Refresh page
5. Verify preset saved
6. Click saved preset to start

**Expected Results:**
- ✅ Preset selector shows all options
- ✅ Can save preset to localStorage
- ✅ Saved presets persist after refresh
- ✅ One-click start with saved preset
- ✅ Hackwestern tracks visible (AI Startup, Health, Finance)

**Presets to Test:**
- Behavioral
- HR Screening
- Sales
- Consulting
- AI Startup Track
- Health Track
- Finance Track

### ✅ 10. Header Button

**Test Steps:**
1. On landing page, click "Start Pre-Interview" in header
2. Verify consent modal appears
3. After consent, click header button again
4. Verify session starts

**Expected Results:**
- ✅ Header button triggers consent flow
- ✅ Visual feedback on click (scale animation)
- ✅ Works same as main "Start Session" button
- ✅ No errors in console

### ✅ 11. ElevenLabs Integration

**Test Steps:**
1. Start warmup
2. Listen to breathing instructions
3. Check network tab for TTS requests
4. Verify audio plays smoothly

**Expected Results:**
- ✅ TTS requests sent to `/api/request-tts`
- ✅ Audio loads and plays
- ✅ Falls back to Web Speech API if ElevenLabs unavailable
- ✅ No lag or stuttering

**Backend Test:**
```bash
curl http://localhost:8787/api/request-tts \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"text":"Test audio","voice":"default"}'
```

Should return: `{"url":"..."}` or fallback gracefully

## Performance Tests

### FPS Test
1. Open DevTools Performance tab
2. Start recording
3. Use app for 30 seconds
4. Stop recording
5. Check FPS

**Expected:** FPS >30 average, no drops below 25

### Memory Test
1. Open DevTools Memory tab
2. Take heap snapshot
3. Use app for 5 minutes
4. Take another snapshot
5. Compare memory usage

**Expected:** Memory increase <50MB over 5 minutes

### Camera Stability Test
1. Start session
2. Observe camera feed
3. Verify fixed size (640x480)
4. Check for layout shifts

**Expected:** No layout jumps, fixed container size

## Integration Tests

### End-to-End Flow
1. Landing page → Consent → Permissions → Health Check → Warmup → Practice → Results
2. Verify all steps complete
3. Download report
4. Verify report contains all data

**Expected:** Complete flow works without errors

### Backend Integration
1. Start backend worker
2. Complete session
3. Check backend logs for API calls
4. Verify data stored correctly

**Expected:** All API endpoints called, data stored

## Common Issues & Solutions

### White Screen
- Check browser console for errors
- Verify all imports correct
- Check network tab for failed requests
- Clear cache and hard refresh

### Camera Not Working
- Check browser permissions
- Verify HTTPS or localhost
- Check console for MediaPipe errors
- Try different browser

### Noise Detection Not Working
- Check microphone permission
- Verify audio context initialized
- Check console for errors
- Test with different noise sources

### Transcript Resets
- Verify transcript state management
- Check Web Speech API events
- Ensure final transcript saved
- Test pause/resume scenarios

## Success Criteria

All features must:
- ✅ Work end-to-end
- ✅ Display user-friendly language
- ✅ Handle errors gracefully
- ✅ Maintain performance (FPS >30)
- ✅ Provide visual feedback
- ✅ Work with/without backend

## Reporting Issues

When reporting issues, include:
1. Browser and version
2. Console errors (F12)
3. Network errors (Network tab)
4. Steps to reproduce
5. Expected vs actual behavior

