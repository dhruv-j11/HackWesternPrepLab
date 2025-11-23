# Manual Testing Guide

## Pre-Testing Setup

1. **Start Frontend**: `npm run dev` (http://localhost:3000)
2. **Start Backend**: `cd server && wrangler dev --port 8787`
3. **Set Environment Variables**:
   ```bash
   export ELEVENLABS_KEY=your_key
   export SENDGRID_API_KEY=your_key
   export R2_BUCKET=your_bucket
   ```

## Test Cases

### 1. Aspect Ratio Test ✅
**Steps:**
1. Open app in Chrome
2. Enable camera
3. Resize browser window to 320px width
4. Verify camera maintains 16:9 aspect ratio (no squishing)
5. Resize to 768px, 1440px
6. Verify aspect ratio maintained at all sizes

**Expected:** Camera card maintains 16:9 ratio, video fills container without distortion

---

### 2. Practice Removal Test ✅
**Steps:**
1. Search codebase for "MiniPractice" - should not exist
2. Search for "transcript" - should only appear in voice analysis context
3. Search for "SpeechRecognition" - should not exist
4. Complete session flow - should go: Consent → Camera → Health Check → Breathing → Ready

**Expected:** No practice/transcript UI or code paths exist

---

### 3. Preset Dropdown Test ✅
**Steps:**
1. Open left rail
2. Select "Behavioral" from dropdown
3. Verify UI updates (if applicable)
4. Refresh page (F5)
5. Verify "Behavioral" is still selected

**Expected:** Preset persists in localStorage after refresh

---

### 4. Breathing 4-7-8 Test ✅
**Steps:**
1. Start session
2. Navigate to warmup step
3. Click "Start breathing (4-7-8)"
4. Observe:
   - Circle expands during inhale (4s)
   - Circle holds size during hold (7s)
   - Circle contracts during exhale (8s)
   - Progress bar fills per cycle
   - Sequence progress bar fills across all cycles
5. Verify audio prompts play at correct times
6. Test with slow network (Chrome DevTools → Network → Throttle to 3G)
7. Verify fallback TTS works if ElevenLabs unavailable

**Expected:** 
- Visual sync within ±200ms of audio
- Progress bars accurate
- Fallback TTS seamless

---

### 5. SendGrid Email Test ✅
**Steps:**
1. Complete session
2. Click "Email Report" button
3. Enter test email address
4. Check email inbox
5. Verify report HTML received

**Or use curl:**
```bash
chmod +x tests/send_report.sh
export TEST_EMAIL=your@email.com
./tests/send_report.sh
```

**Expected:** Email arrives with HTML report attached

---

### 6. Noise Sensitivity Test ✅
**Steps:**
1. Enable microphone
2. Play `fan.mp3` at low volume
3. Observe noise label changes from "Quiet" to "Noticeable"
4. Increase volume - should show "Distracting" or "Very Loud"
5. Stop audio - should return to "Quiet"

**Expected:** Noise detection responds to audio changes, labels update appropriately

---

### 7. Face Heatmap & Head-Pose Test ✅
**Steps:**
1. Enable camera
2. Face camera straight ahead
3. Click "Calibrate Head" (if available)
4. Turn head 30° right
5. Verify label shows "Turned right - Moderate"
6. Return to center
7. Verify label shows "Stable" or "Facing camera"
8. Toggle heatmap overlay (if available)
9. Verify red overlay appears when quality is poor

**Expected:** 
- Head pose labels accurate
- No stuck "turned slightly" messages
- Heatmap overlay visible when enabled

---

### 8. ElevenLabs TTS Caching Test ✅
**Steps:**
1. Open DevTools → Network tab
2. Start breathing exercise
3. Note first TTS request (should call ElevenLabs API)
4. Stop and restart breathing
5. Note second request (should use cached R2 URL)

**Or use curl:**
```bash
chmod +x tests/tts_request.sh
./tests/tts_request.sh
```

**Expected:** 
- First request: `cached: false`
- Second request: `cached: true`
- Invalid key: Fallback to browser TTS, no errors

---

### 9. No Raw Stats Test ✅
**Steps:**
1. Complete session
2. Review all UI panels
3. Search for text containing: "mean", "std", "median", "confidence"
4. Verify no raw statistical values displayed

**Expected:** All metrics use plain language (e.g., "Good lighting" not "Mean: 150")

---

### 10. Restart Session Test ✅
**Steps:**
1. Click "Start Session"
2. Verify button label changes to "Restart Session"
3. Click "Restart Session"
4. Verify:
   - Flow restarts from beginning
   - Ephemeral metrics cleared (rPPG buffer, face smoothing)
   - Preset preserved

**Expected:** Clean restart, preset persists

---

## Accessibility Tests

### High Contrast Mode
1. Open Settings
2. Toggle "High Contrast Mode"
3. Verify:
   - Colors change to high contrast
   - Focus rings visible
   - Text readable (>4.5:1 contrast)

### Keyboard Navigation
1. Press Tab to navigate
2. Verify:
   - Logical tab order
   - Focus visible on all interactive elements
   - Can complete entire flow with keyboard only

---

## Performance Tests

### FPS Test
1. Open DevTools → Performance tab
2. Start recording
3. Use app for 30 seconds
4. Stop recording
5. Check FPS

**Expected:** FPS >30 average, no drops below 25

### Memory Test
1. Open DevTools → Memory tab
2. Take heap snapshot
3. Use app for 5 minutes
4. Take another snapshot
5. Compare

**Expected:** Memory increase <50MB over 5 minutes

---

## Known Issues

- Heatmap toggle not yet in SettingsDrawer (code ready)
- Noise sensitivity slider not yet added (detection improved)
- Calibration routine needs UI integration

---

## Reporting Issues

When reporting issues, include:
1. Browser and version
2. Console errors (F12)
3. Network errors (Network tab)
4. Steps to reproduce
5. Expected vs actual behavior

