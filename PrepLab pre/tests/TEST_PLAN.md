# Comprehensive Test Plan for Pre-Interview Suite

## Test Environment Setup

### Prerequisites
- Chrome browser (recommended) or Safari
- Camera and microphone access
- Node.js 18+ for running tests
- Test data: sample video files, audio samples

### Test Categories

## 1. Camera System Tests

### 1.1 Face Detection Tests
**Test Case**: `TC-CAM-001` - Face Detection at Multiple Lighting Conditions
- **Setup**: Test in bright, normal, and dim lighting
- **Steps**:
  1. Start app and grant camera permission
  2. Position face in frame
  3. Observe face mesh overlay appears
- **Expected**: Face detected within 2 seconds in all lighting conditions
- **Pass Criteria**: Face mesh visible, landmarks stable

**Test Case**: `TC-CAM-002` - Head Pose Stability
- **Setup**: User moves head slowly
- **Steps**:
  1. Start session
  2. Move head left/right, up/down, tilt
  3. Observe pose angles update smoothly
- **Expected**: 
  - Pitch, yaw, roll update without jitter
  - Values change smoothly (no sudden jumps >10°)
  - FPS remains >25 during movement
- **Pass Criteria**: Smooth updates, no lag

**Test Case**: `TC-CAM-003` - Camera Height Suggestions
- **Setup**: Position camera at different heights
- **Steps**:
  1. Camera too low (looking up)
  2. Camera optimal (eye level)
  3. Camera too high (looking down)
- **Expected**:
  - Recommendations update instantly (<500ms)
  - Suggestions are accurate (±5°)
  - Distance estimation within ±10cm
- **Pass Criteria**: Accurate, instant feedback

### 1.2 Performance Tests
**Test Case**: `TC-CAM-004` - FPS Performance
- **Setup**: Run for 5 minutes continuously
- **Steps**:
  1. Start session
  2. Monitor FPS counter
  3. Check memory usage
- **Expected**:
  - FPS >30 on mid-tier laptop
  - FPS >25 on low-end device
  - Memory stable (no leaks >50MB over 5 min)
- **Pass Criteria**: Meets FPS targets, no memory leaks

**Test Case**: `TC-CAM-005` - WebWorker Overhead
- **Setup**: Compare with/without WebWorker
- **Steps**:
  1. Run with WebWorker enabled
  2. Run without WebWorker
  3. Compare FPS and UI responsiveness
- **Expected**:
  - WebWorker improves FPS by >10%
  - UI remains responsive during processing
- **Pass Criteria**: Performance improvement measurable

## 2. Lighting Panel Tests

### 2.1 Histogram Accuracy
**Test Case**: `TC-LIGHT-001` - Histogram Reflects Environment Changes
- **Setup**: Change room lighting
- **Steps**:
  1. Start with normal lighting
  2. Turn off lights (dim)
  3. Turn on bright lights
  4. Observe histogram updates
- **Expected**:
  - Mean brightness changes within 2 seconds
  - Score updates accurately
  - Recommendations change appropriately
- **Pass Criteria**: Accurate, responsive updates

**Test Case**: `TC-LIGHT-002` - Color Temperature Slider
- **Setup**: Activate fullscreen backlight
- **Steps**:
  1. Click "Use Screen Backlight"
  2. Adjust color temperature slider
  3. Observe screen color changes
- **Expected**:
  - Screen color changes smoothly
  - Warmth slider affects color visibly
  - Brightness slider works independently
- **Pass Criteria**: Smooth, visible changes

**Test Case**: `TC-LIGHT-003` - Low-Light Warnings
- **Setup**: Test in very dim lighting
- **Steps**:
  1. Reduce room lighting to <50 lux
  2. Observe warnings
- **Expected**:
  - Warning appears when score <40
  - Recommendations are actionable
  - Score calculation accurate
- **Pass Criteria**: Warnings appear at correct thresholds

### 2.2 Performance Tests
**Test Case**: `TC-LIGHT-004` - WebGL Acceleration
- **Setup**: Compare CPU vs WebGL histogram
- **Steps**:
  1. Run with WebGL enabled
  2. Run with CPU fallback
  3. Compare processing time
- **Expected**:
  - WebGL faster by >30%
  - No visual differences
- **Pass Criteria**: Performance improvement

## 3. Noise Panel Tests

### 3.1 FFT Detection Tests
**Test Case**: `TC-NOISE-001` - Fan Detection
- **Setup**: Play fan noise or use actual fan
- **Steps**:
  1. Start session
  2. Turn on fan
  3. Observe classification
- **Expected**:
  - Detects "fan" within 3 seconds
  - Confidence >70%
  - Recommendations appropriate
- **Pass Criteria**: Accurate detection

**Test Case**: `TC-NOISE-002` - Traffic Detection
- **Setup**: Play traffic noise sample
- **Steps**:
  1. Play traffic audio
  2. Observe classification
- **Expected**:
  - Detects "traffic" within 3 seconds
  - Confidence >65%
- **Pass Criteria**: Accurate classification

**Test Case**: `TC-NOISE-003` - Speech Detection
- **Setup**: Play background speech
- **Steps**:
  1. Play speech audio
  2. Observe classification
- **Expected**:
  - Detects "speech" within 3 seconds
  - Confidence >60%
- **Pass Criteria**: Detects speech correctly

**Test Case**: `TC-NOISE-004` - Echo Detection
- **Setup**: Test in echoey room or simulate echo
- **Steps**:
  1. Test in room with echo
  2. Observe classification
- **Expected**:
  - Detects "echo" when present
  - Provides helpful recommendations
- **Pass Criteria**: Echo detected when significant

### 3.2 Worker Integration Tests
**Test Case**: `TC-NOISE-005` - Worker Classification
- **Setup**: Backend worker running
- **Steps**:
  1. Send audio sample to /classify-noise
  2. Verify response
- **Expected**:
  - Returns valid classification
  - Response time <500ms
  - Matches local classification
- **Pass Criteria**: Fast, accurate responses

**Test Case**: `TC-NOISE-006` - Slow/Unstable Mic Handling
- **Setup**: Simulate slow mic (throttle)
- **Steps**:
  1. Throttle microphone access
  2. Observe error handling
- **Expected**:
  - Graceful degradation
  - Error messages clear
  - App continues functioning
- **Pass Criteria**: Handles errors gracefully

## 4. Warmup Player Tests

### 4.1 TTS Tests
**Test Case**: `TC-WARMUP-001` - TTS Loading
- **Setup**: Test with/without ElevenLabs
- **Steps**:
  1. Start warmup
  2. Observe TTS playback
- **Expected**:
  - TTS loads without lag (<2s)
  - Falls back to Web Speech if ElevenLabs fails
  - Audio plays clearly
- **Pass Criteria**: Fast loading, clear audio

**Test Case**: `TC-WARMUP-002` - Breathing Circle Timing
- **Setup**: Start breathing exercise
- **Steps**:
  1. Start breathing warmup
  2. Observe circle animation
  3. Count timing
- **Expected**:
  - Circle syncs with audio
  - 4-second cycles accurate (±0.5s)
  - Progress bar matches audio
- **Pass Criteria**: Synchronized, accurate timing

**Test Case**: `TC-WARMUP-003` - Vocal Warmup Sequence
- **Setup**: Start vocal warmups
- **Steps**:
  1. Complete breathing exercise
  2. Start vocal warmups
  3. Verify sequence
- **Expected**:
  - Exercises play in correct order
  - No skipping or repetition
  - Audio clear throughout
- **Pass Criteria**: Correct sequence, clear audio

## 5. Mini-Practice Tests

### 5.1 Transcription Tests
**Test Case**: `TC-PRACTICE-001` - Web Speech API Transcription
- **Setup**: Record answer to practice question
- **Steps**:
  1. Start recording
  2. Speak answer clearly
  3. Stop recording
  4. Verify transcript
- **Expected**:
  - Transcript appears within 2 seconds
  - Accuracy >85% for clear speech
  - Handles pauses correctly
- **Pass Criteria**: Accurate transcription

**Test Case**: `TC-PRACTICE-002` - Filler Word Detection
- **Setup**: Record answer with filler words
- **Steps**:
  1. Record answer with "um", "uh", "like"
  2. Verify filler count
- **Expected**:
  - Detects common fillers accurately
  - Count matches actual fillers (±1)
- **Pass Criteria**: Accurate detection

**Test Case**: `TC-PRACTICE-003` - WPM Calculation
- **Setup**: Record answer of known length
- **Steps**:
  1. Record 100-word answer
  2. Measure duration
  3. Verify WPM calculation
- **Expected**:
  - WPM = (words / minutes) accurate ±10%
  - Handles pauses correctly
- **Pass Criteria**: Accurate calculation

**Test Case**: `TC-PRACTICE-004` - Slow Response Handling
- **Setup**: Simulate slow transcription
- **Steps**:
  1. Record answer
  2. Simulate slow API response
  3. Observe UI behavior
- **Expected**:
  - Loading indicator shown
  - UI remains responsive
  - No crashes or errors
- **Pass Criteria**: Graceful handling

## 6. Performance Tests

### 6.1 FPS Tests
**Test Case**: `TC-PERF-001` - FPS Above 30
- **Setup**: Run all features simultaneously
- **Steps**:
  1. Start session
  2. Enable all diagnostics
  3. Monitor FPS for 2 minutes
- **Expected**:
  - FPS >30 on mid-tier laptop
  - FPS >25 on low-end device
  - No frame drops >100ms
- **Pass Criteria**: Meets FPS targets

**Test Case**: `TC-PERF-002` - WebWorker Overhead
- **Setup**: Compare performance with/without worker
- **Steps**:
  1. Measure FPS with worker
  2. Measure FPS without worker
  3. Compare
- **Expected**:
  - Worker improves FPS by >10%
  - No increase in latency
- **Pass Criteria**: Performance improvement

**Test Case**: `TC-PERF-003` - Memory Leak Test
- **Setup**: Run for 10 minutes continuously
- **Steps**:
  1. Start session
  2. Run all features
  3. Monitor memory usage
- **Expected**:
  - Memory stable after 2 minutes
  - No leaks >50MB over 10 minutes
  - GC runs normally
- **Pass Criteria**: No memory leaks

**Test Case**: `TC-PERF-004` - Batch Processing Efficiency
- **Setup**: Monitor frame processing
- **Steps**:
  1. Enable all diagnostics
  2. Monitor processing frequency
- **Expected**:
  - Heavy calculations run every 8-12 frames
  - UI updates throttled to 10-15 Hz
  - No performance degradation
- **Pass Criteria**: Efficient batching

## 7. Integration Tests

### 7.1 End-to-End Tests
**Test Case**: `TC-INT-001` - Complete Session Flow
- **Steps**:
  1. Start app
  2. Grant permissions
  3. Complete all steps
  4. Download report
- **Expected**:
  - All steps complete successfully
  - No errors or crashes
  - Report generates correctly
- **Pass Criteria**: Complete flow works

**Test Case**: `TC-INT-002` - Multiple Sessions
- **Steps**:
  1. Complete session 1
  2. Start session 2
  3. Verify no conflicts
- **Expected**:
  - Sessions independent
  - No state leakage
  - History saves correctly
- **Pass Criteria**: Multiple sessions work

## 8. Manual Test Checklist

### Quick Smoke Test (5 minutes)
- [ ] App loads without errors
- [ ] Camera permission prompt appears
- [ ] Face detection works
- [ ] Lighting score appears
- [ ] Noise detection works
- [ ] Posture panel shows angles
- [ ] Breathing warmup plays
- [ ] Practice question records
- [ ] Report downloads

### Full Feature Test (15 minutes)
- [ ] All presets work
- [ ] Fullscreen backlight functions
- [ ] Focus mode toggles
- [ ] Session timer accurate
- [ ] Progress tracker updates
- [ ] Confidence meter calculates
- [ ] Tips panel shows guidance
- [ ] Session history saves
- [ ] Settings panel works
- [ ] Accessibility features work

## 9. Automated Test Scripts

### Running Tests
```bash
# Install test dependencies
npm install --save-dev @testing-library/react @testing-library/jest-dom jest

# Run unit tests
npm test

# Run performance tests
npm run test:perf

# Run integration tests
npm run test:integration
```

### Test Coverage Goals
- Unit tests: >80% coverage
- Integration tests: All critical paths
- Performance tests: All bottlenecks
- E2E tests: Complete user flows

## 10. Test Results Template

### Test Execution Log
```
Test Case ID | Status | Duration | Notes
TC-CAM-001  | PASS   | 2.3s     | Face detected quickly
TC-CAM-002  | PASS   | 5.1s     | Smooth pose updates
TC-CAM-003  | PASS   | 3.2s     | Accurate recommendations
...
```

### Performance Benchmarks
```
Feature          | Target | Actual | Status
FPS              | >30    | 32     | PASS
Memory (5 min)   | <200MB | 185MB  | PASS
Response Time    | <500ms | 320ms  | PASS
...
```

## 11. Known Issues & Limitations

### Current Limitations
1. WebWorker for MediaPipe requires module worker support (Chrome 80+)
2. WebGL histogram fallback to CPU if WebGL unavailable
3. TTS requires ElevenLabs API or Web Speech fallback

### Edge Cases to Test
- Very dark lighting (<20 lux)
- Very bright lighting (>1000 lux)
- Multiple faces in frame
- No face detected
- Microphone disconnected mid-session
- Slow network connection
- Browser tab backgrounded

## 12. Regression Tests

After each refactor, verify:
- [ ] All existing features still work
- [ ] Performance not degraded
- [ ] No new errors in console
- [ ] UI remains responsive
- [ ] Memory usage stable

