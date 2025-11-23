# Implementation Notes - Vector Math & Performance

## Core Mathematical Concepts

### 1. Head Pose Estimation

#### Face Normal Vector
The face normal is computed using the cross product of two vectors in the face plane:
- **Vertical vector**: From forehead to chin
- **Horizontal vector**: From left eye to right eye
- **Normal**: Perpendicular to face plane = `vertical × horizontal`

This gives us the direction the face is pointing in 3D space.

#### Pitch (Vertical Rotation)
Pitch measures how much the head is tilted up or down:
```
pitch = atan2(faceNormal.y, sqrt(faceNormal.x² + faceNormal.z²))
```
- Positive pitch = looking up (camera too low)
- Negative pitch = looking down (camera too high)
- Measured in degrees

#### Yaw (Horizontal Rotation)
Yaw measures how much the head is turned left or right:
```
yaw = atan2(noseToEye.x, noseToEye.z)
```
- Positive yaw = turned right
- Negative yaw = turned left
- Measured in degrees

#### Roll (Head Tilt)
Roll measures how much the head is tilted sideways:
```
roll = atan2(eyeLine.y, eyeLine.x)
```
- Positive roll = tilted right
- Negative roll = tilted left
- Measured in degrees

### 2. Camera Distance Estimation

Uses the **pinhole camera model**:
```
distance = (actualSize × focalLength) / pixelSize
```

For head distance:
- **Actual inter-eye distance**: ~6.3cm (human average)
- **Pixel inter-eye distance**: Measured from landmarks
- **Focal length**: Estimated from image width (typical webcam)

This gives accurate distance estimates within ±10cm.

### 3. Dynamic Thresholds

Instead of hardcoded values like "pitch > 15° = bad", thresholds adjust based on:
- **Distance**: Closer faces need stricter angles
- **FOV**: Wider FOV allows more angle variation
- **Context**: Different thresholds for different use cases

Formula:
```
threshold = baseThreshold / distanceFactor
distanceFactor = normalize(distance, optimalDistance)
```

## Performance Optimizations Explained

### 1. Frame Downscaling

**Why**: Processing 640×480 frames is expensive
**How**: Analyze at 256px width, display at full resolution
**Benefit**: ~4x fewer pixels to process = ~4x faster

### 2. Batch Processing

**Why**: Not every frame needs heavy computation
**How**: Process every 8-12 frames instead of every frame
**Benefit**: 8-12x reduction in computation load

### 3. Throttling

**Why**: UI updates don't need 30+ Hz
**How**: Limit updates to 10-15 Hz
**Benefit**: Smoother UI, less React re-renders

### 4. WebWorker

**Why**: Heavy computation blocks UI thread
**How**: Move MediaPipe processing to separate thread
**Benefit**: UI stays responsive during processing

### 5. requestVideoFrameCallback

**Why**: Better sync with actual video frames
**How**: Use browser API designed for video processing
**Benefit**: More efficient than requestAnimationFrame

## Code Organization

### Vector Math (`vectorMath.js`)
- Pure mathematical functions
- No React dependencies
- Reusable across components
- Well-documented formulas

### Performance Monitor (`performanceMonitor.js`)
- Tracks FPS, frame times, memory
- Provides throttling/debouncing utilities
- Lightweight, no dependencies

### Optimized Processing (`optimizedImageProcessing.js`)
- WebGL acceleration
- Batch processing utilities
- Downscaling functions
- Fallbacks for compatibility

## Testing Strategy

### Unit Tests
- Test individual functions
- Verify mathematical accuracy
- Check edge cases

### Integration Tests
- Test component interactions
- Verify data flow
- Check error handling

### Performance Tests
- Measure FPS
- Check memory usage
- Verify no leaks
- Benchmark operations

### Manual Tests
- User experience verification
- Visual inspection
- Real-world scenarios

## Browser Compatibility

### Required Features
- **WebGL**: For histogram acceleration (fallback to CPU)
- **WebWorker**: For MediaPipe processing (fallback to main thread)
- **requestVideoFrameCallback**: For frame processing (fallback to RAF)
- **MediaDevices API**: For camera/microphone access

### Supported Browsers
- Chrome 80+ (full support)
- Firefox 114+ (full support)
- Safari 14+ (partial - no requestVideoFrameCallback)
- Edge 80+ (full support)

## Performance Targets

### FPS Targets
- **Mid-tier laptop**: >30 FPS
- **Low-end device**: >25 FPS
- **High-end device**: >60 FPS

### Memory Targets
- **Initial load**: <100MB
- **After 5 minutes**: <200MB
- **No leaks**: <50MB increase over 10 minutes

### Response Time Targets
- **Face detection**: <2 seconds
- **Posture update**: <500ms
- **Lighting analysis**: <1 second
- **Noise classification**: <3 seconds

## Debugging Tips

### Check FPS
- Look for FPS counter in CameraPanel
- Use browser DevTools Performance tab
- Monitor frame times

### Check Memory
- Use Chrome DevTools Memory tab
- Look for gradual increases
- Check for detached DOM nodes

### Check Calculations
- Log vector values
- Verify angle calculations
- Check threshold formulas

### Performance Profiling
1. Open DevTools Performance tab
2. Start recording
3. Use app for 30 seconds
4. Stop recording
5. Look for:
   - Long tasks (>50ms)
   - Frame drops
   - Memory spikes
   - Excessive re-renders

## Common Issues & Solutions

### Low FPS
- Check if downscaling is enabled
- Verify batch processing is working
- Check for excessive re-renders
- Disable unnecessary features

### Inaccurate Angles
- Verify landmarks are detected correctly
- Check vector calculations
- Ensure proper coordinate system
- Verify distance estimation

### Memory Leaks
- Check for event listeners not cleaned up
- Verify WebWorker termination
- Check for canvas memory leaks
- Monitor object creation

## Future Improvements

1. **WebAssembly**: For even faster computations
2. **OffscreenCanvas**: For better worker integration
3. **SharedArrayBuffer**: For zero-copy data transfer
4. **Machine Learning**: For better noise classification
5. **Adaptive Quality**: Adjust quality based on device performance

