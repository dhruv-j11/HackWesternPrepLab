# Troubleshooting Guide

## Port Issues

### Problem: App not accessible on localhost:3000

**Solution 1**: The port might be in use. Try:
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use a different port
npm run dev -- --port 3001
```

**Solution 2**: Check if Vite is using the correct port:
```bash
# Check vite.config.js has strictPort: true
# Or explicitly set port in package.json script
```

**Solution 3**: The "#" character in directory name can cause issues. Rename the directory:
```bash
mv "PrepLab pre" "PrepLab-pre"
```

### Problem: Vite shows port 5173 instead of 3000

**Solution**: Update `package.json` script:
```json
"dev": "vite --port 3000 --host"
```

Or check `vite.config.js` has:
```js
server: {
  port: 3000,
  strictPort: true,
  host: true
}
```

## API Connection Issues

### Problem: Cannot connect to backend worker

**Check 1**: Is the worker running?
```bash
cd server
npm run worker:dev
```

**Check 2**: Is the API URL correct in `.env`?
```env
VITE_API_URL=http://localhost:8787
```

**Check 3**: Check browser console for CORS errors. Update CORS headers in `server/workers/worker.js` if needed.

## Camera/Microphone Issues

### Problem: Camera not working

1. **Check browser permissions**:
   - Chrome: Settings → Privacy → Site Settings → Camera
   - Safari: Preferences → Websites → Camera

2. **Check HTTPS**: getUserMedia requires HTTPS or localhost

3. **Check browser console** for errors

4. **Try different browser**: Chrome is recommended

### Problem: MediaPipe not loading

1. **Check internet connection** (CDN required)

2. **Check browser console** for errors

3. **Try clearing cache**:
   ```bash
   # Clear browser cache or use incognito mode
   ```

## Environment Variables

### Problem: API keys not working

1. **Check `.env` file exists** in root directory

2. **Restart dev server** after changing `.env`

3. **For production**: Set via Wrangler:
   ```bash
   cd server
   wrangler secret put ELEVENLABS_KEY
   ```

4. **Check feature flags** in `.env`:
   ```env
   VITE_ENABLE_ELEVENLABS=true
   ```

## Build Issues

### Problem: Build fails

1. **Clear node_modules**:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

2. **Check Node version** (should be 18+):
   ```bash
   node --version
   ```

3. **Update dependencies**:
   ```bash
   npm update
   ```

## Runtime Errors

### Problem: "Cannot read property of undefined"

- Check browser console for full error
- Ensure all components are properly imported
- Check that sessionData is initialized before use

### Problem: TTS not playing

1. **Check ElevenLabs API key** in `.env`

2. **Check feature flag**:
   ```env
   VITE_ENABLE_ELEVENLABS=true
   ```

3. **Fallback**: App uses Web Speech API if ElevenLabs unavailable

### Problem: Session history not saving

- Check browser localStorage is enabled
- Check browser console for errors
- Try clearing localStorage and starting fresh

## Common Fixes

### Quick Reset
```bash
# Stop all processes
# Clear cache
rm -rf node_modules .vite dist
npm install
npm run dev
```

### Check All Services
```bash
# Terminal 1: Frontend
npm run dev

# Terminal 2: Backend
cd server && npm run worker:dev

# Terminal 3: Check ports
lsof -i :3000
lsof -i :8787
```

### Verify Configuration
```bash
# Check .env file
cat .env

# Check vite config
cat vite.config.js

# Check package.json scripts
cat package.json | grep scripts
```

## Getting Help

1. Check browser console for errors
2. Check terminal output for warnings
3. Review FEATURES.md for new features
4. Check README.md for setup instructions
5. Review DEPLOYMENT.md for deployment issues

